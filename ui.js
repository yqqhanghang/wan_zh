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
  const skip = "script,style,pre,code,[contenteditable],#wan-zh,[translate=no],.chatbot,.message,.gallery-item,svg";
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
      if (node.parentElement && !node.parentElement.closest(skip + ",textarea")) translate(node,"");
    } else if (node.nodeType === 1 && !node.closest(skip)) {
      for (const key of ["placeholder","title","aria-label"]) {
        if (node.hasAttribute(key)) translate(node,key);
      }
      if (!node.matches("textarea")) {
        for (const child of node.childNodes) visit(child);
      }
    }
  }
  // Selected labels live in input.value. Keep Gradio's value and search intact.
  const style = document.createElement("style");
  style.textContent = `
    .wangp-lora-download-row > button::after { content: "下载" !important; }
    .secondary-wrap[data-wan-zh] > input[role=listbox] {
      -webkit-text-fill-color: transparent;
      caret-color: transparent;
    }
    .secondary-wrap[data-wan-zh]::after {
      content: attr(data-wan-zh);
      position: absolute;
      inset-inline: var(--wan-zh-pad, 12px) 2.5em;
      top: 50%;
      transform: translateY(-50%);
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
      color: var(--body-text-color, inherit);
      pointer-events: none;
    }`;
  document.head.append(style);
  function syncLabels() {
    for (const input of document.querySelectorAll('.secondary-wrap > input[role="listbox"]')) {
      const wrap = input.parentElement;
      const label = zh && dict.get(input.value.trim());
      if (!label) {
        if (wrap.hasAttribute("data-wan-zh")) {
          wrap.removeAttribute("data-wan-zh");
          wrap.style.removeProperty("--wan-zh-pad");
        }
      } else if (wrap.getAttribute("data-wan-zh") !== label) {
        wrap.style.setProperty("--wan-zh-pad", getComputedStyle(input).paddingLeft);
        wrap.setAttribute("data-wan-zh", label);
      }
    }
  }
  let pending = false;
  function scheduleLabels() {
    if (!zh || pending) return;
    pending = true;
    requestAnimationFrame(() => { pending = false; syncLabels(); });
  }
  // Typing replaces the hidden English selection rather than editing it in place.
  document.addEventListener("beforeinput", ({target}) => {
    if (target.matches('.secondary-wrap[data-wan-zh] > input[role="listbox"]')) target.select();
  });
  document.addEventListener("input", ({target}) => {
    if (target.matches('.secondary-wrap > input[role="listbox"]')) scheduleLabels();
  });
  document.addEventListener("focusout", scheduleLabels);
  document.addEventListener("change", scheduleLabels);
  const observer = new MutationObserver(records => {
    scheduleLabels();
    for (const r of records) {
      if (r.type === "childList") r.addedNodes.forEach(visit);
      else if (r.type === "attributes") {
        if (r.attributeName !== "aria-expanded" && !r.target.closest(skip)) translate(r.target,r.attributeName);
      } else visit(r.target);
    }
  });
  function apply() {
    observer.disconnect();
    style.disabled = !zh;
    button.textContent = zh ? "English" : "简体中文";
    button.title = zh ? "切换到英文" : "Switch to Simplified Chinese";
    visit(document.body);
    syncLabels();
    // Gradio can derive aria-label from already translated label text.
    if (!zh) {
      for (const input of document.querySelectorAll('label input[aria-label]')) {
        const label = input.closest("label"); const text = (label.querySelector(".wangp-mode-full") || label).textContent.trim();
        if (dict.get(text) === input.getAttribute("aria-label")) input.setAttribute("aria-label", text);
      }
    }
    if (zh) observer.observe(document.body,{subtree:true,childList:true,characterData:true,attributeFilter:["placeholder","title","aria-label","aria-expanded"]});
  }
  button.onclick = () => {
    zh = !zh;
    localStorage.setItem(storage,zh ? "zh" : "en");
    apply();
  };
  apply();
})();
