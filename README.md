# WanGP 简体中文插件

为 [WanGP](https://github.com/deepbeepmeep/WanGP) 主界面提供简体中文和英文切换。通过内置插件接口加载，翻译在浏览器本地完成，无需翻译 API，也无需改动 wgp.py。已在 Windows 上的 WanGP v22.02 测试。

## 安装

在 WanGP 根目录执行

```sh
git clone https://github.com/yqqhanghang/wan_zh.git plugins/wan_zh
```

也可[下载 ZIP](https://github.com/yqqhanghang/wan_zh/archive/refs/heads/main.zip)，解压后将文件夹改名为 wan_zh，放到 plugins 下，确认存在 `plugins/wan_zh/plugin.py`。

在 **Apps & PlugIn Manager** 找到 **WanGP 简体中文 / English**，点击 **Enable**。等生成队列空闲后点击 **Restart**，刷新网页。右上角的 **English / 简体中文** 按钮可切换语言，浏览器按站点记住选择。

## 更新和补译

用 Git 安装后，可在 WanGP 根目录执行 `git -C plugins/wan_zh pull --ff-only`，随后重启并刷新。若要停用，在插件管理器禁用并重启。

词典按文件名顺序加载，后者优先。补译可添加到本地 `dict/z-local.json`，使用 UTF-8 JSON 对象，例如 `{"Generate": "生成"}`。请勿把本机路径、密钥或个人提示词提交到公共词典。

部分独立应用、动态消息、含路径的说明和模型名称会保留原文。新版 WanGP 的页面结构或接口变化可能需要适配。

## 来源与许可

独立社区项目，与 WanGP 官方无隶属关系。英文界面文案来自 [WanGP 57dacc4](https://github.com/deepbeepmeep/WanGP/tree/57dacc4)，Copyright (c) 2025–2026 DeepBeepMeep。2026-12-24 整理并翻译文案，新增独立切换插件。遵循 [WanGP Community License 2.0](LICENSE.txt)。
