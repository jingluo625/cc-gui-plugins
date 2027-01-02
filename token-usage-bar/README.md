# Token 用量底栏（token-usage-bar）

CC GUI 底栏插件（**macOS / Windows 通用**）：底栏显示 **今日消耗 token**，以及 **5h**、**本周**、**本月** 三段**剩余**额度百分比；点击弹出详情查看今日 / 本周 token 用量、近 7 天明细与限额卡片（可按供应商勾选显示）；设置页可开关**液态玻璃**主题（底栏与详情可**分别设置**或**同步设置**）、选择程度（**清透 / 标准**）、自定义**纯色 / 渐变**颜色（渐变提供**常用渐变预设**一键套用），以及近 7 天明细排序（默认**逆序**）；底栏各段（今日 / 5h / 本周 / 本月）与详情弹层的模块（今日用量 / 限额 / 近 7 天）均可在设置页自由调整顺序或隐藏。

仓库地址：[https://github.com/jingluo625/cc-gui-plugins](https://github.com/jingluo625/cc-gui-plugins)（插件在 `token-usage-bar/` 目录）。

## 安装

1. 打开 CC GUI → 侧边栏「插件」→「从本地目录安装」。
2. 选择本仓库里的 `token-usage-bar/` 子目录（里面直接有 `manifest.json`）。
3. 安装后底栏左侧应出现紧凑的限额芯片，例如（CC Switch 当前提供方为 OpenCode Go 时）：
   `今日 1.2M · 5h 余 34% · 本周 余 64% · 本月 余 77%`
4. 修改代码后再次「从本地目录安装」同一目录即可热重载；卸载在插件页操作。

### 更新

1. 在仓库目录执行 `git pull` 拉取最新代码（首次可 `git clone https://github.com/jingluo625/cc-gui-plugins.git`）。
2. 回到 CC GUI →「插件」→「从本地目录安装」，重新选择 `token-usage-bar/` 子目录即可。
3. 设置页底部的「GitHub 仓库与更新」卡片也会显示仓库地址，点击可直接打开；`manifest.json` 的版本号可用于确认是否更新成功。

## 显示内容

底栏芯片显示今日 token 与三个**剩余**额度段（点击可在详情里看到全部内容）：

| 段 | 含义 | 数据来源 |
|---|---|---|
| 今日 X | 本地自然日 00:00 至今的总 token（输入 + 输出 + 缓存读 + 缓存写），悬停提示里写明 tokens | `ctx.usage.query` |
| 5h 余 N% | 5 小时窗口剩余百分比（100 − 已用） | CC Switch → OpenCode Go `rolling`；否则官方限额 `five_hour` / `session` |
| 本周 余 N% | 每周窗口剩余百分比 | CC Switch → OpenCode Go `weekly`；否则官方限额 `seven_day` / `weekly` |
| 本月 余 N% | 每月窗口剩余百分比 | CC Switch → OpenCode Go `monthly`；否则官方限额里的 `kind: "other"`（按 28–31 天识别，如 Codex Free 的 `other:2592000`） |

- 该来源没有某个窗口时对应段显示 `—`（加载中显示 `…`），悬停提示会写「暂无此窗口数据」或提供方状态。
- 芯片 `flex: none` 不参与压缩、不会把数字裁掉；`tok` 单位已省略（悬停提示与详情里仍有）。窗口 ≤ 1024px 时隐藏左侧图标并收紧间距，≤ 860px 时再省略「余」字，保证 768px 宽（宿主隐藏状态栏的下限）以上都能完整显示。
- 剩余 ≤ 30%（已用 ≥ 70%）变橙色，剩余 ≤ 10%（已用 ≥ 90%）变红色。
- 底栏限额优先级：**CC Switch 当前启用的 OpenCode Go 配额（5h / 周 / 月）** → 没有时用宿主官方限额里的 Claude，其次 Codex。
- 今日 / 本周 token 用量、近 7 天明细、供应商限额卡片（OpenCode Go、Claude、Codex，含模型级每周窗口、额外用量）都在点击后的详情里，可按供应商勾选显示；悬停也能看到今日 / 本周 token 与重置时间。

### CC Switch / OpenCode Go 配额怎么取

Claude Code 经 CC Switch 代理时，宿主 `ctx.limits` 只能读 Claude / Codex 官方登录，拿不到第三方套餐的额度；插件改为从 CC Switch 取。读库有两个后端，返回同样的数据：

- **macOS / Linux（首选）**：`printenv HOME` 得到主目录；用 `sqlite3` 的 `readfile()` 读 `~/.cc-switch/live-state.json`，得到 Claude 当前代理路由 `apps.claude.proxy_route`（代理接管时 `providers.is_current` 可能不是实际路由）；再用只读 `sqlite3 -readonly -json ~/.cc-switch/cc-switch.db` 只查该路由对应的一行 Claude 提供方。
- **Windows（首选）/ 其他平台回退**：`node -e` 运行内置脚本（需要 Node.js ≥ 22.5 的 `node:sqlite`），用 `os.homedir()` 定位 `~/.cc-switch`，用 `DatabaseSync(..., { readOnly: true })` 只读查询同一路由的提供方行；不需要 `sqlite3.exe` 或 `printenv`，Windows 原生可用。

首选后端失败时自动尝试另一个。若取到的当前提供方不是 OpenCode Go（看 `meta.usage_script.codingPlanProvider` 或 `ANTHROPIC_BASE_URL`），就回退到宿主官方限额。

然后从该行取推理 Key，请求 `GET https://opencode.ai/inference/go/v1/usage`（`Authorization: Bearer …`），解析 `rolling` / `weekly` / `monthly` 三个窗口的 `percent` 和 `resetsAt`。`percent` 为 0 时上游 `resetsAt` 是占位值，按 CC Switch 同款逻辑丢弃。Key 只在内存里用于这一个请求的请求头，不落盘、不渲染、不写日志；`network:opencode.ai` 授权保证它只会发往 opencode.ai。

为什么限额可能是 `—`：

- **Claude 官方**：CC GUI 只读取 Claude Code 的官方 OAuth 登录（macOS 钥匙串 `Claude Code-credentials` 或 `~/.claude/.credentials.json`）。通过第三方中转 / CC Switch 使用时宿主返回 `signedOut`，详解里会给出说明。
- **Codex**：宿主读取 `~/.codex/auth.json` 登录。Free 套餐目前只返回一个月限额窗口（30 天，`kind: "other"`），没有 5 小时 / 每周窗口，所以 `5h`、`本周` 为 `—` 而 `本月` 有数据（或由 OpenCode Go 配额顶替）。

点击芯片弹出的详情：

- **今日用量**：总 token、估算费用（按宿主价格表）、输入 / 输出 / 缓存读 / 缓存写拆分、请求数。
- **限额卡片**：OpenCode Go（标注 CC Switch）与 Claude / Codex 官方限额的**剩余百分比**、进度条（填充剩余量，细刻度表示窗口已流逝时间占比）、重置时间与倒计时；下方小字同时列出已用百分比。附带计划名、数据获取时间、额外用量；只返回月限额的套餐会注明没有 5 小时 / 每周窗口。
- **近 7 天**：每天一行，含 token 数、估算费用和柱状条；排序在设置页切换（**逆序**默认，晚 → 早，今天在最上面；或**正序**，早 → 晚，今天在最下面），选择用 `ctx.storage` 持久化（键 `daysOrder:v1`）。
- **供应商勾选**：详情顶部「显示」一行把 OpenCode Go / Claude / Codex 做成可切换标签，勾选几个就只显示几个限额卡片；选择用 `ctx.storage` 持久化（键 `hiddenProviders:v1`），下次打开或重启后保持。底栏百分比不受勾选影响。
- **迷你环形仪表**：限额卡片每行左侧有一个小环，外圈弧线表示剩余比例（随剩余量变色），环上细刻度表示窗口已流逝时间比例；数据变化时弧线平滑过渡（参考 DawnUI `rings` / `tide-progress`）。
- **近 7 天拖动读数**：鼠标悬停或用方向键（`↑` / `↓` / `←` / `→`）在近 7 天列表移动时，上方摘要行显示当天日期、token、费用与请求数，其余日期淡化；点击某天可固定读数，再点或按 `Esc` 取消（参考 DawnUI `scrub-preview`）。
- **隐私模式**：标题栏眼睛按钮一键把底栏与详情里的 token 数、百分比、费用、请求数替换为 `••`，并隐藏进度条 / 环形仪表 / 7 天柱状图的填充；状态只存在内存中，便于截图分享（参考 DawnUI `private`）。
- **复制摘要**：标题栏复制按钮把当前用量摘要复制到剪贴板（如 `Token 用量摘要：今日 1.2M tokens · ≈ $12.90 · 5h 余 82% · 本周 余 84% · 本月 余 86%`），图标切换为对勾并短暂高亮（参考 DawnUI `copy`）。
- **刷新**：右上角按钮重新读取本地日志、强制刷新官方限额并重查 CC Switch 配额；`Esc`、点击外部或再次点击芯片关闭弹层。

## 液态玻璃主题与设置页

设置入口在 **CC GUI 设置 → 插件 → Token 用量底栏**（由 `ctx.ui.registerSettingsSection` 注册）；详情弹层右上角也有「设置」按钮可直接跳转（`ctx.ui.openSettings("settings")`）。

设置页包含：

| 设置 | 说明 | 存储键 |
|---|---|---|
| **同步底栏与详情** 开关 | 开启（默认）：底栏与详情共用下面一套液态玻璃设置；关闭：可分别设置底栏与详情，各自保存开关、程度与颜色。再次开启时用当前所选对象（底栏 / 详情）的设置覆盖两边 | `glassSync:v1`（默认 true） |
| **分别设置对象**（仅同步关闭时） | 在 **底栏** / **详情** 之间切换，下方各项只作用于所选对象 | — |
| **液态玻璃** 开关 | 开启：所选对象使用半透明玻璃、流动彩色光斑、虹彩描边与悬停流光；关闭：回到经典纯色样式（无模糊/光斑/描边） | 同步时 `glassEnabled:v1`；分别时 `glassBar:v1` / `glassPop:v1` → `enabled` |
| **液态玻璃程度** | 开关开启时可选：**标准**（默认）/ **清透**；关闭时该行置灰禁用 | 同步时 `glassLevel:v1`；分别时 `glassBar:v1` / `glassPop:v1` → `level` |
| **颜色类型** | 开关开启时可选：**渐变**（默认）/ **纯色**；关闭时该行置灰禁用 | 同步时 `glassColor:v1` → `mode`；分别时 `glassBar:v1` / `glassPop:v1` → `color.mode` |
| **颜色 / 渐变颜色** | 用系统取色器自定义：纯色一个色块；渐变有起始色、结束色两个色块；旁边显示十六进制色值；每个字段另有「调色」按钮打开**高级取色器**（色相环 + 饱和度 / 亮度方块 + HEX 输入，参考 DawnUI `colour-wheel`，`Esc` 或点击外部关闭） | 同步时 `glassColor:v1` → `solid` / `from` / `to`；分别时对应 `glassBar:v1` / `glassPop:v1` → `color` |
| **常用渐变**（仅渐变模式） | 10 种常见渐变（蓝粉 / 极光 / 海洋 / 紫霞 / 薰衣草 / 樱花 / 日落 / 暖阳 / 薄荷 / 霓虹）一键套用到起始色 → 结束色；命中预设时高亮，套用后仍可用上方色块继续微调 | 同「渐变颜色」→ `from` / `to` |
| **近 7 天用量排序** | **逆序**（默认，晚 → 早，今天在最上面）/ **正序**（早 → 晚，今天在最下面）；控制详情页近 7 天列表顺序 | `daysOrder:v1` |
| **GitHub 仓库与更新** | 卡片显示仓库地址，点击在浏览器打开，并附 `git pull` 后重新从本地目录安装的更新步骤 | — |

- **标准（Regular）**：底色约 62–68% 不透明，模糊 22 / 30px，饱和 140%，光斑透明度约 0.14–0.24（对齐 Apple Liquid Glass 常规档 20–40px 模糊 / 60–80% 底色 / 约 1.4x 饱和）。
- **清透（Clear）**：底色约 26–32% 不透明，模糊 16 / 22px，饱和 155%，光斑透明度约 0.26–0.42；只建议叠在照片 / 媒体等丰富背景上，详情内文字卡片仍使用不透明标准材质。
- 自定义颜色默认是 `#6cb8ff → #ff86d9` 蓝粉渐变（也是「常用渐变」的第一个预设）；常用渐变为常见的双色渐变，点一下即套用，之后仍可用起始色 / 结束色取色器微调（颜色不再等于预设时显示为自定义渐变）。所选颜色会作用于芯片/弹层的玻璃底色、流动光斑、虹彩描边和外发光，纯色模式下整块玻璃用同一主色，渐变模式下按起始色到结束色斜向过渡。
- 同步关闭时，首次关闭会把当前共用设置复制给底栏与详情，之后两者互不影响；底栏配置只作用于底栏芯片，详情配置只作用于点击后的弹层（可一边玻璃、一边纯色，或不同颜色 / 程度）。
- 开关、程度、颜色与是否同步都通过 `ctx.storage` 持久化，立即生效，重启后保留；旧版本的单套设置（`glassEnabled:v1` / `glassLevel:v1` / `glassColor:v1`）会继续作为同步模式下的设置使用。
- 分层遵循 Liquid Glass 规范：液态玻璃只用于功能层（底栏芯片 + 详情弹层）；详情里的今日用量 / 限额 / 近 7 天卡片属于内容层，改用近乎不透明的标准材质（标准 88% / 清透 92%），不再在卡片上叠加 backdrop-filter；按钮、分段控件等只保留半透明填充，去掉玻璃叠玻璃。
- 色彩克制：自定义颜色只做低强度环境染色（芯片 18%、弹层 12% 的渐变叠加），文字保持单色；状态颜色仅用于限额警示与开启态开关（绿色）。
- 无障碍：支持 `prefers-reduced-transparency`（玻璃变不透明纯色、隐藏光斑/描边）、`prefers-contrast: more`（文字与描边加深、卡片回到纯色）、`prefers-reduced-motion`（停止动画与过渡）；不支持 `backdrop-filter` 时同样降级。
- 桌面控件：按钮 28px、开关 42×24、分段 26px、移动按钮 28×28、取色器 34×28（macOS 默认 28×28 / 最小 20×20 的命中区约定），焦点环 3px 宽 / 2px 外偏，圆角 10 / 14 / 22px 与全圆角。
- 对比度：正文主色 19.8:1、次级文字 5.33:1（浅灰底 4.89:1）、警示红 5.74:1、警示橙 5.02:1（浅灰底 4.61:1）——均 ≥ 4.5:1；原 `--tub-fg-3` 三级文字已全部替换为次级文字色。
- 字体使用系统字体栈（-apple-system / SF Pro Text / Segoe UI / Roboto / PingFang SC），不加载外部字体；弹层打开 300ms `cubic-bezier(0.32, 0.72, 0, 1)`。
- 交互动效参考 [anime.js](https://animejs.com/)（MIT）的 easing / stagger / FLIP 思路，并由插件内轻量工具（`MOTION_EASE` + `motionAnimate`，基于 WAAPI，无外部依赖）与 CSS 实现：
  - **按压 / 悬停回弹**：芯片、按钮、供应商标签、分段按钮、移动按钮、色块在按下时 `scale(0.9–0.97)`，使用 `outBack` 曲线 `cubic-bezier(0.34, 1.56, 0.64, 1)` 回弹；芯片悬停/按下时仪表图标轻微旋转缩放；设置页开关滑块用 spring 曲线滑动并在按住时缩小。
  - **勾选反馈**：供应商标签选中时对勾 `stroke-dashoffset` 描边绘出（240ms），勾选框同步 `0.8 → 1.14 → 1` 弹一下。
  - **进度条**：限额进度条初次渲染从 `scaleX(0)` 生长到目标值（520ms `outExpo`），数值变化时平滑过渡；近 7 天柱状条按索引交错 35ms（stagger）生长；时间刻度淡入。
  - **数值变化**：底栏百分比、今日 token、详情剩余百分比 / 今日总量变化时做 280ms `outBack` 数值弹跳（通过 key 重挂载，不改动真实文本）。
  - **详情内容**：弹层内模块按 45ms 交错上浮（最多 4 项），新显示的供应商卡片 240ms 上浮。
  - **刷新反馈**：刷新中按钮图标 800ms 匀速旋转；刷新结束后底栏芯片用 WAAPI 轻弹（`scale 1 → 1.045 → 1`，360ms `outBack`）。
  - **排序 FLIP**：设置页「底栏显示 / 详情模块」上移下移时，通过 WAAPI FLIP 记录旧位置并让行 300ms `outExpo` 滑到新位置。
  - 所有 WAAPI 动效在不支持 `Element.animate` 的环境自动跳过；`prefers-reduced-motion: reduce` 时 WAAPI 不执行、CSS 动画/过渡/延迟压缩到 0.01ms。
- 交互手感参考 [DawnUI](https://github.com/csuyincs-creator/dawnui)（MIT，交互组件库；只借鉴交互思路，按插件约束用 CSS / WAAPI 重写，不引入其运行时）：
  - **里程表数位滚动**（`unit-toggle`）：底栏百分比 / 今日 token、详情剩余百分比与今日总量的数字变化时，只让变化的数位从下方滚入（260ms `outExpo`，按数位 18ms 交错）；`textContent` 保持原样便于复制与读屏。
  - **刷新圆环 + 完成对勾**（`download-ring`）：刷新中按钮图标变为双色圆环并旋转，完成后短暂显示绿色对勾与「已刷新」（950ms），底栏芯片同步轻弹。
  - **开关拉伸**（`stretch-toggle`）：设置页开关按住时滑块按 `scaleX(1.14)` 拉长（开启向左、关闭向右为原点），松手用 `outBack` 曲线回弹到位。
  - **芯片按压回弹**（`stretch-toggle` / `elastic-switch`）：底栏芯片按下时 `scale(1.02, 0.93)` 纵向压扁，配合仪表图标轻摆，松手回弹。
  - **越线一次性提醒**（`fuel` / `fever` / `revs`）：5h / 本周 / 本月剩余跌破 30% / 10% 时，对应底栏段与详情进度条做一次越线弹跳（520–560ms），只在等级变化时触发，首次加载不播。
  - **供应商卡片 FLIP**（`mode-switch` / `sort`）：勾选 / 取消供应商时，仅变化的卡片入场上浮，其余卡片记录旧位置后 300ms `outExpo` 滑到新位置，不再整块跳动。
  - **可撤销提示**（`optimistic-switch` / `undo`）：在设置页隐藏 / 显示底栏段或详情模块、以及「恢复默认」后，底部出现 4.5s 的胶囊提示（`role="status"`），点「撤销」立即恢复原顺序与显示状态。
  - **迷你环形仪表**（`rings` / `tide-progress`）：剩余量弧线 + 窗口已流逝刻度，随等级变色。
  - **近 7 天拖动读数**（`scrub-preview` / `scrub-wave`）：悬停、点击或方向键查看单日明细，其余日期淡化，支持固定与 `Esc` 取消。
  - **隐私模式**（`private`）：底栏与详情的数值替换为 `••` 并隐藏图形化占比，仅内存状态。
  - **复制摘要**（`copy`）：复制当前用量摘要，按钮切对勾确认（带降级复制实现）。
  - **高级取色器**（`colour-wheel`）：色相环 + 饱和度/亮度方块 + HEX 输入，原生取色器保留作回退。
  - **拖拽排序**（`sort` / `formation-switch`）：设置页排序行支持拖动手柄跨多行重排，保留 ↑↓ 按钮与键盘操作。
- 以上设计依据来自 [dickwu/apple-design-skill](https://github.com/dickwu/apple-design-skill)（MIT）：`liquid-glass.md`、`tokens.md`、`web-build.md`、`popovers.md` 与对应 HIG 页面（materials / color / accessibility / motion）。
- 全部效果为纯 CSS（`styles.css` 末尾「液态玻璃主题」段落），不引入图片或外部资源。

## 底栏段排序与隐藏

设置在 **CC GUI 设置 → 插件 → Token 用量底栏 → 底栏显示**：

- 列出底栏四段：**今日用量**（今日 X）、**5 小时限额**（5h 余 N%）、**本周限额**（本周 余 N%）、**本月限额**（本月 余 N%），按当前生效顺序编号。
- 每行左侧有拖动手柄（`⋮⋮`）可直接拖动排序（松手后行以 FLIP 动画滑到新位置）；右侧 `↑` / `↓` 调整顺序；显示开关关闭后该段从底栏芯片隐藏，重新打开即恢复。
- 隐藏 / 显示或「恢复默认」后底部出现 4.5 秒可撤销提示。
- 右上角「恢复默认」回到默认顺序（今日用量 → 5h → 本周 → 本月）并显示全部段。
- 全部隐藏时底栏只保留左侧图标（仍可点击打开详情，悬停提示仍显示完整信息）。
- 通过 `ctx.storage` 持久化（键 `barSegments:v1`，结构 `{ order: ["today","session","weekly","monthly"], hidden: [] }`），立即生效、重启后保留；非法/缺失数据自动补全归一。

## 详情模块排序与隐藏

设置在 **CC GUI 设置 → 插件 → Token 用量底栏 → 详情模块**：

- 列出三个模块：**今日用量**、**限额**、**近 7 天**，按当前生效顺序编号显示。
- 每行左侧有拖动手柄（`⋮⋮`）可直接拖动排序（FLIP 滑到新位置）；右侧：
  - `↑` / `↓`：上移 / 下移调整顺序（已在最前/最后时对应按钮禁用）；
  - 显示开关：关闭后该模块在详情弹层中隐藏，重新打开即恢复。
- 隐藏 / 显示或「恢复默认」后底部出现 4.5 秒可撤销提示。
- 右上角「恢复默认」一键回到默认顺序（今日用量 → 限额 → 近 7 天）并显示全部模块。
- 详情弹层按设置后的顺序 / 显示状态渲染；若三个模块全部隐藏，弹层会提示去设置里重新显示。
- 顺序与隐藏状态通过 `ctx.storage` 持久化（键 `detailModules:v1`，结构 `{ order: ["today","limits","days"], hidden: [] }`），立即生效、重启后保留。

## 自动刷新

- 用量：每分钟重新查询；宿主扫描完成、轮次结束（`usage://done`，延迟 2s）会立即刷新；每 2 分钟调用一次 `usage.prices()` 保持宿主日志扫描器运行。
- 限额（官方 + CC Switch）：每 5 分钟刷新一次（仅窗口可见时）；有轮次进展时至少间隔 1 分钟补刷；打开弹层时若超过 1 分钟未刷新也会补刷。
- 窗口隐藏期间暂停轮询，回到前台时立即恢复并补一次刷新。

## 平台兼容

- 底栏、悬停提示、点击详情、token 用量统计（`ctx.usage`）与官方限额（`ctx.limits`）都是纯 JS + 宿主 API，macOS 与 Windows 行为一致。
- CC Switch 的 OpenCode Go 配额读取：macOS / Linux 走 `sqlite3` + `printenv`；Windows 走 `node -e`（Node.js ≥ 22.5 自带 `node:sqlite`），不依赖 `sqlite3.exe`。
- Windows 上若 Node.js < 22.5 或没装 Node，会自动回退到宿主官方限额（Claude / Codex），详情里提示「当前 Node.js … 不支持 node:sqlite（需要 Node ≥ 22.5）」；底栏仍正常工作，不会报错崩溃。
- `~/.cc-switch` 由 `os.homedir()` / `printenv HOME` 动态取得，没有写死平台路径；样式只用标准 CSS（`color-mix` 需较新的 WebView2）。

## 权限

| 权限 | 用途 |
|---|---|
| `ui:status-bar` | 在底栏注册芯片 |
| `usage.read` | 读取宿主从本机 CLI 日志算出的 token 统计 |
| `limits.read` | 读取 Claude / Codex 官方订阅限额（宿主向官方接口查询；插件拿不到凭据） |
| `events` | 订阅 `usage://updated` / `usage://done`，轮次结束尽快更新 |
| `ui:settings-section` | 注册设置页「Token 用量底栏」，并从详情右上角「设置」按钮跳转 |
| `storage` | 记住详情里勾选了哪些供应商（`hiddenProviders:v1`）、液态玻璃开关 / 程度 / 颜色（共用的 `glassEnabled:v1` / `glassLevel:v1` / `glassColor:v1`，同步开关 `glassSync:v1`，分别设置时的 `glassBar:v1` / `glassPop:v1`）、近 7 天排序（`daysOrder:v1`）、详情模块顺序 / 隐藏（`detailModules:v1`）与底栏段顺序 / 隐藏（`barSegments:v1`） |
| `exec:sqlite3` | macOS / Linux：只读查询 `~/.cc-switch/cc-switch.db`，并用 `readfile()` 读 `~/.cc-switch/live-state.json` 以确定当前路由 |
| `exec:printenv` | macOS / Linux：读取 `HOME` 以定位 `~/.cc-switch` |
| `exec:node` | Windows：用 `node -e` + 内置 `node:sqlite`（Node.js ≥ 22.5）只读 CC Switch 数据库；macOS / Linux 仅在 sqlite3 路径失败时回退 |
| `network:opencode.ai` | 用当前提供方 Key 请求 OpenCode Go 用量接口（仅此主机） |

未授权读取本机 CLI 登录信息时，用量与 CC Switch 配额仍会显示，官方限额部分给出授权说明与重试按钮；不会反复弹授权框。若 CC Switch 未安装或当前提供方不是 OpenCode Go，会在详情里说明并回退到官方限额。

## 文件

- `manifest.json`：插件清单
- `main.js`：单文件 ESM，无 import / JSX，组件用 `ctx.react.createElement` 构建
- `styles.css`：宿主按安装审查后自动挂载，使用宿主语义 token（自动适配深浅色）
