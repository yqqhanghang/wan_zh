(() => {
  if (document.getElementById("wan-zh")) return;
  const dict = new Map(Object.entries(/*DICTIONARY*/));
  const storage = "wangp.ui.zh";
  let zh = localStorage.getItem(storage) !== "en";
  const button = document.createElement("button");
  button.id = "wan-zh";
  button.type = "button";
  button.style.cssText = "position:fixed;right:12px;top:8px;z-index:9999;background:#173c64;color:white;border:1px solid #79a6cc;border-radius:16px;padding:5px 12px;font:600 13px/1.4 system-ui;cursor:pointer;box-shadow:0 1px 5px #0003";
  document.body.append(button);
  const originals = new WeakMap();
  const skip = "script,style,textarea,pre,code,[contenteditable],#wan-zh,[translate=no],.chatbot,.message,.gallery-item,svg";
  function translate(node, attr) {
    const raw = attr ? node.getAttribute(attr) : node.data;
    const saved = originals.get(node)?.[attr];
    if (saved && raw === saved.result) {
      if (!zh) {
        if (attr) node.setAttribute(attr, saved.original);
        else node.data = saved.original;
        delete originals.get(node)[attr];
      }
      return;
    }
    if (saved) delete originals.get(node)[attr];
    if (!zh || !raw || raw.length > 1500) return;
    const key = raw.trim().replace(/\s+/g, " ");
    const value = dict.get(key);
    if (!value) return;
    const result = raw.replace(raw.trim(), () => value);
    if (!originals.has(node)) originals.set(node, {});
    originals.get(node)[attr] = {original:raw,result};
    if (attr) node.setAttribute(attr,result);
    else node.data = result;
  }
  function visit(node) {
    if (node.nodeType === 3) {
      if (node.parentElement && !node.parentElement.closest(skip)) translate(node,"");
    } else if (node.nodeType === 1 && !node.closest(skip)) {
      for (const key of ["placeholder","title","aria-label"]) {
        if (node.hasAttribute(key)) translate(node,key);
      }
      for (const child of node.childNodes) visit(child);
    }
  }
  const observer = new MutationObserver(records => {
    for (const r of records) {
      if (r.type === "childList") r.addedNodes.forEach(visit);
      else if (r.type === "attributes") {
        if (!r.target.closest(skip)) translate(r.target,r.attributeName);
      } else visit(r.target);
    }
  });
  function apply() {
    observer.disconnect();
    button.textContent = zh ? "English" : "简体中文";
    button.title = zh ? "切换到英文" : "Switch to Simplified Chinese";
    visit(document.body);
    // Gradio can derive aria-label from already translated label text.
    if (!zh) {
      for (const input of document.querySelectorAll('label input[aria-label]')) {
        const label = input.closest("label"); const text = (label.querySelector(".wangp-mode-full") || label).textContent.trim();
        if (dict.get(text) === input.getAttribute("aria-label")) input.setAttribute("aria-label", text);
      }
    }
    if (zh) observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:["placeholder","title","aria-label"]});
  }
  button.onclick = () => {
    zh = !zh;
    localStorage.setItem(storage,zh ? "zh" : "en");
    apply();
  };
  apply();
})();


