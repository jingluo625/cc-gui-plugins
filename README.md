# CC GUI 插件合集

[CC GUI](https://github.com/zhukunpenglinyutong/desktop-cc-gui) 的插件合集。每个插件是一个独立子目录，可直接从本地安装。

## 插件列表

| 插件 | 版本 | 说明 |
|---|---|---|
| [token-usage-bar](./token-usage-bar/) | 1.19.0 | **macOS / Windows 通用**。底栏显示**今日消耗 token** 与 5h / 本周 / 本月**剩余**限额百分比（优先读 CC Switch 的 OpenCode Go 配额，否则回退 Claude / Codex 官方限额）；点击查看今日 / 本周 token 用量、近 7 天明细（排序在设置页切换，默认逆序）和限额卡片（供应商可在详情里勾选显示，选择会记住）；液态玻璃主题可在设置页开关、选择清透 / 标准，并自定义纯色或渐变颜色（渐变提供常用渐变预设），**底栏与详情可分别设置或同步设置**；设置页附 GitHub 仓库地址与更新步骤；底栏各段（今日 / 5h / 本周 / 本月）与详情模块（今日用量 / 限额 / 近 7 天）均可在设置页自由调整顺序或隐藏；液态玻璃按 Apple HIG / Liquid Glass 规范打磨（分层、克制用色、无障碍状态、桌面控件尺寸与对比度）；参考 anime.js / DawnUI 优化微交互（里程表数位滚动、刷新圆环与完成对勾、开关拉伸、芯片按压回弹、越线一次性提醒、供应商卡片 FLIP、设置操作可撤销提示）；另含限额迷你环形仪表、近 7 天拖动/键盘读数、隐私模式遮数值、复制用量摘要、高级色相环取色器与设置行拖拽排序。 |

## 安装

1. 打开 CC GUI → 侧边栏「插件」→「从本地目录安装」。
2. 选择对应插件的子目录（里面直接有 `manifest.json`），例如 `token-usage-bar/`。
3. 安装后按各插件自己的 `README.md` 使用；修改代码后对同一目录重新安装即可热重载。

也可以先克隆本仓库再安装：

```bash
git clone https://github.com/jingluo625/cc-gui-plugins.git
```

仓库网页：[https://github.com/jingluo625/cc-gui-plugins](https://github.com/jingluo625/cc-gui-plugins)；更新时在仓库目录执行 `git pull`，再重新「从本地目录安装」对应插件子目录。

## 目录约定

```
<plugin-id>/
  manifest.json   # 插件清单（id / 版本 / 权限）
  main.js         # Tier-1 单文件 ESM 入口
  styles.css      # 随安装审查挂载的样式
  README.md       # 功能、权限与使用说明
```

## 说明

- 插件只通过 CC GUI 插件 SDK 声明的权限工作，每个插件 README 的「权限」一节列出了用途。
- 各插件的第三方访问（如 `token-usage-bar` 读取 CC Switch 配置并请求 OpenCode Go 用量接口）都在对应 README 中说明；不会把凭据写入插件目录或上传到其它主机。
- `token-usage-bar` 在 Windows 上读取 CC Switch 需要 Node.js ≥ 22.5（内置 `node:sqlite`）；没有满足版本的 Node 时会自动回退到宿主官方限额，详见插件 README 的「平台兼容」。
