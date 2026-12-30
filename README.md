# CC GUI 插件合集

[CC GUI](https://github.com/zhukunpenglinyutong/desktop-cc-gui) 的插件合集。每个插件是一个独立子目录，可直接从本地安装。

## 插件列表

| 插件 | 版本 | 说明 |
|---|---|---|
| [token-usage-bar](./token-usage-bar/) | 1.6.4 | **macOS / Windows 通用**。底栏显示**今日消耗 token** 与 5h / 本周 / 本月**剩余**限额百分比（优先读 CC Switch 的 OpenCode Go 配额，否则回退 Claude / Codex 官方限额）；点击查看今日 / 本周 token 用量、近 7 天明细和限额卡片（供应商可在详情里勾选显示，选择会记住）；液态玻璃主题，程度可选清透 / 标准。 |
| [zhihu-moyu](./zhihu-moyu/) | 1.0.8 | 右下角可拖动的「工作笔记」悬浮球，一键刷知乎推荐：全文阅读、评论 / 回复、表情与图片预览；登录后为账号推荐，Cookie 仅保存在内存。（非官方插件） |
| [jiucai-hezi](./jiucai-hezi/) | 0.2.0 | 状态栏实时大盘 + 自选弹窗：A 股 / 港股 / 美股 / 场内基金 / 场外基金 / 外盘，分时与 K 线、持仓盈亏与基金估值。（非官方，数据仅供参考） |

## 安装

1. 打开 CC GUI → 侧边栏「插件」→「从本地目录安装」。
2. 选择对应插件的子目录（里面直接有 `manifest.json`），例如 `token-usage-bar/`。
3. 安装后按各插件自己的 `README.md` 使用；修改代码后对同一目录重新安装即可热重载。

也可以先克隆本仓库再安装：

```bash
git clone https://github.com/jingluo625/cc-gui-plugins.git
```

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
