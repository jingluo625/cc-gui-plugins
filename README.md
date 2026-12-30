# CC GUI 插件合集

[CC GUI](https://github.com/zhukunpenglinyutong/desktop-cc-gui) 的插件合集。每个插件是一个独立子目录，可直接从本地安装。

## 插件列表

| 插件 | 版本 | 说明 |
|---|---|---|
| [token-usage-bar](./token-usage-bar/) | 1.4.0 | **macOS / Windows 通用**。底栏显示 5h / 本周 / 本月**剩余**限额百分比（优先读 CC Switch 的 OpenCode Go 配额，否则回退 Claude / Codex 官方限额）；点击查看今日 / 本周 token 用量、近 7 天明细和全部限额卡片。 |
| [session-workspace-mover](./session-workspace-mover/) | 0.1.1 | 侧栏对话右键「移动到工作区…」：把对话完整迁移到其他已登记工作区（同步搬 Claude Code / DeepSeek Harness 原生会话文件并更新宿主索引，移动后可继续对话）；其他引擎会提示暂不支持。需要 Node.js ≥ 22.5。 |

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
- `session-workspace-mover` 通过 `node:sqlite` 更新宿主 `~/.ccgui-next/app.db` 并迁移 `~/.claude` / `~/.dsh` 下的会话文件，需要本机 Node.js ≥ 22.5（DSH 的 zstd 处理建议 ≥ 22.15）；会在移动前准备回滚路径，不联网。
