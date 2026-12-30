const ke = {
  // 插件/命令/设置页标题
  带薪知乎: "Paid Zhihu",
  摸鱼知乎: "Slack Zhihu",
  工作笔记: "Work Notes",
  "工作笔记：显示/隐藏": "Work Notes: Show/Hide",
  "工作笔记：刷新推荐": "Work Notes: Refresh recommendations",
  "知乎登录（账号推荐）": "Zhihu sign-in (account recommendations)",
  悬浮球外观: "Floating ball appearance",
  正文字号: "Text size",
  阅读: "Reading",
  通用: "General",
  悬浮窗标题: "Floating window title",
  保存: "Save",
  保存并测试: "Save & Test",
  退出登录: "Sign out",
  清空缓存: "Clear cache",
  设置: "Settings",
  过滤广告推文: "Filter ads",
  关闭后刷新推荐可看到推广卡片: "Turn off to see promoted cards after refreshing",
  恢复默认外观: "Reset appearance",
  "测试中…": "Testing…",
  // 登录与设置页
  "插件没有内置浏览器，登录需要在浏览器里完成：先在浏览器登录 zhihu.com，按 F12 打开开发者工具 → Network（网络）→ 点任意一条 zhihu.com 请求 → 复制请求头里 Cookie 的整串内容，粘到下面。登录后推荐会按你的账号兴趣生成；不填或失效时自动使用匿名推荐。": "Plugins cannot embed a browser, so sign in from your own browser: open zhihu.com, press F12 → Network, click any zhihu.com request, copy the whole Cookie request header, and paste it below. Signed-in recommendations follow your account interests; leave it empty or let it expire to fall back to anonymous recommendations.",
  "Cookie 等同账号凭据，仅保存在本次运行的内存中（不写入插件存储，退出插件或重启后自动失效），且只发送给 api.zhihu.com；公用电脑请用完点「退出登录」清除。": 'A Cookie is an account credential. It is kept only in memory for this session (never written to plugin storage; cleared when the app exits or restarts) and sent only to api.zhihu.com. On a shared computer, click "Sign out" when done to clear it.',
  已登录: "Signed in",
  "粘贴 Cookie（至少包含 z_c0）": "Paste Cookie (must include z_c0)",
  "未登录 · 当前为匿名推荐": "Not signed in · using anonymous recommendations",
  "已登录：{name}": "Signed in: {name}",
  "已保存 Cookie，尚未验证": "Cookie saved, not verified yet",
  "请先粘贴浏览器里的 Cookie": "Paste the Cookie from your browser first",
  "Cookie 无效或已过期，请重新登录知乎后再复制": "Invalid or expired Cookie. Sign in to Zhihu again and copy a new one.",
  "登录有效：{name}，已切换为账号推荐": "Signed in: {name}. Switched to account recommendations.",
  测试登录失败: "Login test failed",
  "已退出登录，当前为匿名推荐": "Signed out, using anonymous recommendations",
  退出登录失败: "Sign out failed",
  已登录用户: "Signed-in user",
  已保存: "Saved",
  已清空推荐缓存和已读记录: "Feed cache and read history cleared",
  已恢复默认外观: "Default appearance restored",
  "改完立即生效并自动保存；强调色用于边缘流光、外发光和球体淡光。": "Changes apply and save immediately. The accent color drives the edge glow animation, outer glow and soft orb light.",
  // 外观配置项
  强调色: "Accent color",
  自定义强调色: "Custom accent color",
  浅蓝: "Light Blue",
  蓝: "Blue",
  紫: "Purple",
  粉: "Pink",
  青: "Teal",
  琥珀: "Amber",
  灰: "Gray",
  边缘流光: "Edge glow animation",
  关闭: "Off",
  慢速: "Slow",
  中速: "Medium",
  快速: "Fast",
  外发光: "Outer glow",
  弱: "Low",
  中: "Medium",
  强: "High",
  阴影: "Shadow",
  无: "None",
  轻: "Light",
  重: "Heavy",
  尺寸: "Size",
  "小 30px": "Small 30px",
  "标准 34px": "Standard 34px",
  "大 38px": "Large 38px",
  "特大 44px": "XL 44px",
  不透明度: "Opacity",
  靠边收缩: "Edge collapse",
  不收起: "Never collapse",
  半隐: "Half hidden",
  "全收（边缘竖条）": "Fully collapsed (edge bar)",
  "拖到屏幕左/右边缘松手时生效": "Applies when released at the left/right screen edge",
  // 悬浮球/面板
  "{title}（可拖动）": "{title} (draggable)",
  刷新推荐: "Refresh recommendations",
  刷新: "Refresh",
  搜索: "Search",
  搜索知乎: "Search Zhihu",
  搜索知乎回答和文章: "Search Zhihu answers and posts",
  输入关键词搜索知乎回答和文章: "Type keywords to search Zhihu answers and posts",
  "搜索中…": "Searching…",
  没有找到相关内容: "No matching results",
  "搜索需要先登录知乎：请在设置里粘贴 Cookie": "Sign in to search Zhihu: paste your Zhihu Cookie in settings",
  "无法搜索：登录 Cookie 可能已失效，请在设置里更新后重试": "Search failed: your login Cookie may have expired. Update it in settings and retry.",
  返回: "Back",
  "收起（Esc）": "Collapse (Esc)",
  收起: "Collapse",
  拖动调整大小: "Drag to resize",
  "加载推荐中…": "Loading recommendations…",
  还没有推荐内容: "No recommendations yet",
  重试: "Retry",
  "刷新失败：{msg}": "Refresh failed: {msg}",
  "加载中…": "Loading…",
  "加载失败，点击重试": "Load failed, click to retry",
  加载更多: "Load more",
  没有更多了: "No more items",
  "赞同 {n}": "Upvotes {n}",
  "评论 {n}": "Comments {n}",
  "（无标题）": "(Untitled)",
  匿名用户: "Anonymous",
  "（机构号）": " (Organization)",
  "— 完 —": "— End —",
  "← 返回": "← Back",
  这篇文章已不在当前列表中: "This article is no longer in the current list",
  "正文暂时无法解析，请返回列表重试": "Unable to parse article content. Go back and retry.",
  "发布于 {date}": "Published {date}",
  "编辑于 {date}": "Edited {date}",
  // 图片预览
  图片预览: "Image preview",
  图片加载失败: "Failed to load image",
  缩小: "Zoom out",
  放大: "Zoom in",
  还原: "Reset",
  关闭预览: "Close preview",
  "滚轮缩放 · 拖动平移 · 双击放大/还原 · Esc 关闭": "Scroll to zoom · Drag to pan · Double-click to zoom/reset · Esc to close",
  // 评论 / 回复 / 用户资料
  "查看评论（{n}）": "View comments ({n})",
  还没有评论: "No comments yet",
  "评论加载中…": "Loading comments…",
  "评论（已加载 {loaded} / {total}）": "Comments ({loaded} / {total} loaded)",
  "评论（已加载 {loaded}）": "Comments ({loaded} loaded)",
  加载更多评论: "Load more comments",
  没有更多评论了: "No more comments",
  点击重试: "Click to retry",
  去设置登录: "Open settings to sign in",
  去设置: "Open settings",
  知道了: "Got it",
  "无法查看评论：登录 Cookie 可能已失效，请在设置里更新后重试": "Cannot load comments: your login Cookie may have expired. Update it in settings and retry.",
  "查看评论需要先登录知乎：请在设置里粘贴 Cookie": "Sign in to view comments: paste your Zhihu Cookie in settings",
  "无法查看回复：登录 Cookie 可能已失效，请在设置里更新后重试": "Cannot load replies: your login Cookie may have expired. Update it in settings and retry.",
  "查看回复需要先登录知乎：请在设置里粘贴 Cookie": "Sign in to view replies: paste your Zhihu Cookie in settings",
  回复不存在或已删除: "Reply not found or deleted",
  查看回复: "View replies",
  "查看回复（{n}）": "View replies ({n})",
  收起回复: "Hide replies",
  "回复加载中…": "Loading replies…",
  还没有回复: "No replies yet",
  加载更多回复: "Load more replies",
  没有更多回复了: "No more replies",
  "回复 @{name}": "Reply to @{name}",
  "赞 {n}": "Likes {n}",
  评论图片: "Comment image",
  查看图片: "View image",
  查看用户: "View user",
  "查看用户 {name}": "View user {name}",
  用户资料: "User profile",
  关闭资料卡: "Close profile",
  "正在加载用户资料…": "Loading profile…",
  用户资料加载失败: "Failed to load profile",
  "评论里没有该用户的页面标识，仅显示已有资料": "No profile token in this comment; showing available info only",
  "回答 {n}": "Answers {n}",
  "文章 {n}": "Posts {n}",
  "关注者 {n}": "Followers {n}",
  复制主页链接: "Copy profile link",
  已复制主页链接: "Profile link copied",
  "复制失败，请手动复制：{link}": "Copy failed, copy manually: {link}",
  用户: "User",
  // 网络与解析错误
  "网络请求失败：{msg}": "Network request failed: {msg}",
  网络请求没有返回有效响应: "Network request returned no valid response",
  返回的数据无法解析: "Unable to parse response data",
  "请求超时，请检查网络后重试": "Request timed out. Check your network and retry.",
  "请求太频繁，请稍后再试": "Too many requests. Try again later.",
  "请求失败（HTTP {status}）": "Request failed (HTTP {status})",
  "知乎接口暂时拒绝访问，稍后再试": "Zhihu API temporarily refused access. Try again later.",
  "知乎登录已失效，请在设置里更新 Cookie": "Zhihu login expired. Update your Cookie in settings.",
  "知乎登录已失效，已切回匿名推荐；可在设置里更新 Cookie。": "Zhihu login expired. Switched back to anonymous recommendations; update your Cookie in settings.",
  "知乎登录已失效，匿名推荐也加载失败：{msg}": "Zhihu login expired and anonymous recommendations also failed: {msg}",
  "没有拉到推荐内容，稍后再试试": "No recommendations loaded. Try again later.",
  缺少用户标识: "Missing user identifier",
  用户资料格式无法解析: "Unable to parse profile data",
  "该用户资料暂时不可见，稍后再试": "This profile is temporarily unavailable. Try again later.",
  "该用户资料暂时无法查看，稍后再试": "This profile cannot be viewed right now. Try again later."
}, vt = "https://api.zhihu.com/topstory/recommend", fn = vt + "?limit=10", hn = "https://api.zhihu.com/me", pn = "https://api.zhihu.com/answers/", gn = "https://api.zhihu.com/articles/", tt = "https://api.zhihu.com/comments/", kt = "https://api.zhihu.com/search_v3", bn = 20, yn = kt + "?", zn = "https://www.zhihu.com/api/v4/members/", Nn = "include=name,headline,description,avatar_url,avatar_url_template,url_token,answer_count,articles_count,follower_count,voteup_count,is_org", vn = [
  "pic1.zhimg.com",
  "pic2.zhimg.com",
  "pic3.zhimg.com",
  "pic4.zhimg.com",
  "picx.zhimg.com",
  "pica.zhimg.com"
], kn = new Set(vn), Be = 20, nt = "data[*].author,reply_to_author,content,vote_count,likes_count,child_comments_count,reply_count,child_comments", xn = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36", Cn = 2e4, De = 30, rt = 2, Fe = 200, st = 240, xt = [14, 15, 16, 17, 18], te = {
  accent: "#60a5fa",
  ring: "normal",
  // off | slow | normal | fast
  glow: "medium",
  // off | low | medium | high
  shadow: "medium",
  // off | low | medium | high
  size: 34,
  opacity: 72
  // 40–100 (%)
}, Ct = [30, 34, 38, 44], Mn = ["off", "slow", "normal", "fast"], ot = ["off", "low", "medium", "high"], wn = {
  settings: [
    "M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 1 1.72v.51a2 2 0 0 1-1 1.74l-.15.09a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.39a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1-1-1.74v-.5a2 2 0 0 1 1-1.74l.15-.09a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z",
    "M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"
  ],
  refresh: ["M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8", "M21 3v5h-5"],
  collapse: ["M5 12h14"],
  search: ["M19 11a8 8 0 1 1-16 0 8 8 0 0 1 16 0z", "M21 21l-4.35-4.35"]
}, Sn = [
  { label: "浅蓝", hex: "#60a5fa" },
  { label: "蓝", hex: "#3b82f6" },
  { label: "紫", hex: "#a78bfa" },
  { label: "粉", hex: "#f472b6" },
  { label: "青", hex: "#2dd4bf" },
  { label: "琥珀", hex: "#fbbf24" },
  { label: "灰", hex: "#94a3b8" }
], Tn = {
  "[感谢]": "https://pic1.zhimg.com/v2-694cac2ec9f3c63f774e723f77d8c840.png",
  "[哇]": "https://picx.zhimg.com/v2-6a766571a6d6d3a4d8d16f433e5b284c.png",
  "[打招呼]": "https://picx.zhimg.com/v2-95c560d0c9c0491f6ef404cc010878fc.png",
  "[握手]": "https://pic2.zhimg.com/v2-f5aa165e86b5c9ed3b7bee821da59365.png",
  "[放平心态]": "https://picx.zhimg.com/v2-43971c41eb303aae4bf1ea2b42411125.png",
  "[知乎益蜂]": "https://pica.zhimg.com/v2-11d9b8b6edaae71e992f95007c777446.png",
  "[百分百赞]": "https://picx.zhimg.com/v2-27521d5ba23dfc1ea58fd9ebb220e304.png",
  "[为爱发乎]": "https://pic1.zhimg.com/v2-609b1f168acfa22d59fa09d3cb0846ee.png",
  "[脑爆]": "https://pica.zhimg.com/v2-b6f53e9726998343e7713f564a422575.png",
  "[跪了]": "https://picx.zhimg.com/v2-5f98ae37d404af62333f0d94a278903c.png",
  "[暗中学习]": "https://pica.zhimg.com/v2-5dc88b4f8cbc58d7597e2134a384e392.png",
  "[匿了]": "https://pic1.zhimg.com/v2-c1e799b8357888525ec45793e8270306.png",
  "[谢邀]": "https://pic2.zhimg.com/v2-6fe2283baa639ae1d7c024487f1d68c7.png",
  "[赞同]": "https://pic2.zhimg.com/v2-419a1a3ed02b7cfadc20af558aabc897.png",
  "[蹲]": "https://pic4.zhimg.com/v2-66e5de3da039ac969d3b9d4dc5ef3536.png",
  "[爱]": "https://pic1.zhimg.com/v2-0942128ebfe78f000e84339fbb745611.png",
  "[耶]": "https://pic2.zhimg.com/v2-f3b3b8756af8b42bd3cb534cbfdbe741.png",
  "[惊喜]": "https://pic1.zhimg.com/v2-5c9b7521eb16507c9d2f747f3a32a813.png",
  "[思考]": "https://pic4.zhimg.com/v2-bffb2bf11422c5ef7d8949788114c2ab.png",
  "[酷]": "https://pic4.zhimg.com/v2-c96dd18b15beb196b2daba95d26d9b1c.png",
  "[丞相]": "https://picx.zhimg.com/v2-486e80773877135b29a25470a197b55d.png",
  "[大笑]": "https://pic1.zhimg.com/v2-3ac403672728e5e91f5b2d3c095e415a.png",
  "[微笑]": "https://pic1.zhimg.com/v2-3700cc07f14a49c6db94a82e989d4548.png",
  "[捂脸]": "https://pic1.zhimg.com/v2-b62e608e405aeb33cd52830218f561ea.png",
  "[捂嘴]": "https://pic4.zhimg.com/v2-0e26b4bbbd86a0b74543d7898fab9f6a.png",
  "[飙泪笑]": "https://pic4.zhimg.com/v2-3bb879be3497db9051c1953cdf98def6.png",
  "[害羞]": "https://pic4.zhimg.com/v2-52f8c87376792e927b6cf0896b726f06.png",
  "[可怜]": "https://pic1.zhimg.com/v2-aa15ce4a2bfe1ca54c8bb6cc3ea6627b.png",
  "[我吗]": "https://picx.zhimg.com/v2-f1390e8bd832c821e1b88da4d163f7f3.png",
  "[好奇]": "https://pic2.zhimg.com/v2-72b9696632f66e05faaca12f1f1e614b.png",
  "[流泪]": "https://pic4.zhimg.com/v2-dd613c7c81599bcc3085fc855c752950.png",
  "[大哭]": "https://pic1.zhimg.com/v2-41f74f3795489083630fa29fde6c1c4d.png",
  "[生气]": "https://pic4.zhimg.com/v2-6a976b21fd50b9535ab3e5b17c17adc7.png",
  "[惊讶]": "https://pic4.zhimg.com/v2-0d9811a7961c96d84ee6946692a37469.png",
  "[调皮]": "https://pic1.zhimg.com/v2-76c864a7fd5ddc110965657078812811.png",
  "[衰]": "https://pic1.zhimg.com/v2-d6d4d1689c2ce59e710aa40ab81c8f10.png",
  "[发呆]": "https://pic2.zhimg.com/v2-7f09d05d34f03eab99e820014c393070.png",
  "[机智]": "https://pic1.zhimg.com/v2-4e025a75f219cf79f6d1fda7726e297f.png",
  "[嘘]": "https://pic4.zhimg.com/v2-f80e1dc872d68d4f0b9ac76e8525d402.png",
  "[尴尬]": "https://pic3.zhimg.com/v2-b779f7eb3eac05cce39cc33e12774890.png",
  "[鼠了]": "https://pic1.zhimg.com/v2-a33882dedf8a9ce493b9fc430bc011a0.png",
  "[小情绪]": "https://pic1.zhimg.com/v2-c65aaaa25730c59f5097aca04e606d88.png",
  "[为难]": "https://pic1.zhimg.com/v2-132ab52908934f6c3cd9166e51b99f47.png",
  "[吃瓜]": "https://pic4.zhimg.com/v2-74ecc4b114fce67b6b42b7f602c3b1d6.png",
  "[语塞]": "https://pic2.zhimg.com/v2-58e3ec448b58054fde642914ebb850f9.png",
  "[看看你]": "https://pic3.zhimg.com/v2-4e4870fc6e57bb76e7e5924375cb20b6.png",
  "[撇嘴]": "https://pic2.zhimg.com/v2-1043b00a7b5776e2e6e1b0af2ab7445d.png",
  "[魔性笑]": "https://pic2.zhimg.com/v2-e6270881e74c90fc01994e8cd072bd3a.png",
  "[潜水]": "https://pic1.zhimg.com/v2-99bb6a605b136b95e442f5b69efa2ccc.png",
  "[口罩]": "https://pic4.zhimg.com/v2-6551348276afd1eaf836551b93a94636.png",
  "[开心]": "https://pic2.zhimg.com/v2-c99cdc3629ff004f83ff44a952e5b716.png",
  "[滑稽]": "https://pic4.zhimg.com/v2-8a8f1403a93ddd0a458bed730bebe19b.png",
  "[笑哭]": "https://pic4.zhimg.com/v2-ca0015e8ed8462cfce839fba518df585.png",
  "[白眼]": "https://pic2.zhimg.com/v2-d4f78d92922632516769d3f2ce055324.png",
  "[红心]": "https://pic2.zhimg.com/v2-9ab384e3947547851cb45765e6fc1ea8.png",
  "[柠檬]": "https://pic4.zhimg.com/v2-a8f46a21217d58d2b4cdabc4568fde15.png",
  "[拜托]": "https://pic2.zhimg.com/v2-3e36d546a9454c8964fbc218f0db1ff8.png",
  "[赞]": "https://pic1.zhimg.com/v2-c71427010ca7866f9b08c37ec20672e0.png",
  "[发火]": "https://pic1.zhimg.com/v2-d5c0ed511a09bf5ceb633387178e0d30.png",
  "[不抬杠]": "https://pic4.zhimg.com/v2-395d272d5635143119b1dbc0b51e05e4.png",
  "[种草]": "https://pic2.zhimg.com/v2-cb191a92f1296e33308b2aa16f61bfb9.png",
  "[抱抱]": "https://pic2.zhimg.com/v2-b2e3fa9e0b6f431bd18d4a9d5d3c6596.png",
  "[doge]": "https://pic4.zhimg.com/v2-501ff2e1fb7cf3f9326ec5348dc8d84f.png",
  "[666]": "https://pic3.zhimg.com/v2-35808905e85664eda2125a334fc7dff8.png",
  "[闭嘴]": "https://pic1.zhimg.com/v2-1b6c8a81fe19f2ceda77241733aadf8b.png",
  "[吃瓜中]": "https://pic1.zhimg.com/v2-36ee7432e619319d858b202015a80d3f.png",
  "[打脸]": "https://pic4.zhimg.com/v2-bb0c68fefe47605ebc91c55b7f0a167d.png",
  "[哈士奇]": "https://pic1.zhimg.com/v2-ffb16dd9ff04470d4efc37130ec82542.png",
  "[加油]": "https://pic1.zhimg.com/v2-13d3fcb823a2d323704cd74e48260627.png",
  "[纠结]": "https://pic1.zhimg.com/v2-57502a494dceb07009c68de3f98f7c73.png",
  "[哭]": "https://pic2.zhimg.com/v2-5507bf46889ec156eb781f60859ae415.png",
  "[流口水]": "https://pic2.zhimg.com/v2-43496a438dbde374d53c3e09dafde6c8.png",
  "[社会人]": "https://pic2.zhimg.com/v2-43496a438dbde374d53c3e09dafde6c8.png",
  "[生气了]": "https://pic2.zhimg.com/v2-76230e3ed1edcc8d3cb7047a5b78ba0e.png",
  "[思考中]": "https://pic1.zhimg.com/v2-9de57d1821502441814913e963f502c7.png",
  "[酸了]": "https://pic1.zhimg.com/v2-d53a13cbc6dac54eb406b47652fc66b8.png",
  "[偷看]": "https://pic1.zhimg.com/v2-a31cd513ddc2b487587805d17629d570.png",
  "[头秃]": "https://pic2.zhimg.com/v2-0e52bbdc84106d8a64edd043b53e8775.png",
  "[吐血]": "https://pic1.zhimg.com/v2-e9df774ecb65c03f359eadff6872ce02.png",
  "[旺柴]": "https://pic4.zhimg.com/v2-56873671e39c80904f745a895d93d0b8.png",
  "[学到了]": "https://pic4.zhimg.com/v2-0b0cabfad4695a46347ea494034b2c9c.png",
  "[疑问]": "https://pic4.zhimg.com/v2-57d961f9da6b0601c0f48686cbc848aa.png",
  "[晕]": "https://pic4.zhimg.com/v2-34af8e9abc783c171bb47496a7773e89.png",
  "[裂开]": "https://pic1.zhimg.com/v2-5533319c4f5740bd45897429c1ad3553.png"
}, w = 12, Mt = 380, wt = 560, _n = 320, Ln = 720, An = 360, at = 10, it = 4, lt = 14, ct = 8, ut = 6, mt = 30, Q = {
  fontSize: 15,
  stealthTitle: "工作笔记",
  ball: { rx: 1, ry: 1 },
  ballStyle: Object.assign({}, te)
};
function B(e, i, s) {
  return Math.max(i, Math.min(s, e));
}
function be(e) {
  return e === "none" || e === "bar" ? e : "half";
}
function Me(e, i) {
  const s = Number(e);
  return Number.isFinite(s) ? B(s, 0, 1) : i;
}
function In(e) {
  if (!e || typeof e != "object") return null;
  const i = Number(e.x), s = Number(e.y), m = Number(e.w), N = Number(e.h);
  return [i, s, m, N].every(Number.isFinite) ? { x: Math.round(i), y: Math.round(s), w: Math.max(0, Math.round(m)), h: Math.max(0, Math.round(N)) } : null;
}
function St(e) {
  let i = typeof e == "string" ? e.trim().toLowerCase() : "";
  return /^#[0-9a-f]{3}$/.test(i) && (i = "#" + i[1] + i[1] + i[2] + i[2] + i[3] + i[3]), /^#[0-9a-f]{6}$/.test(i) ? i : te.accent;
}
function En(e) {
  const i = St(e).slice(1);
  return parseInt(i.slice(0, 2), 16) + ", " + parseInt(i.slice(2, 4), 16) + ", " + parseInt(i.slice(4, 6), 16);
}
function Pn(e) {
  const i = e && typeof e == "object" ? e : {}, s = Number(i.size), m = Number(i.opacity);
  return {
    accent: St(i.accent),
    ring: Mn.includes(i.ring) ? i.ring : te.ring,
    glow: ot.includes(i.glow) ? i.glow : te.glow,
    shadow: ot.includes(i.shadow) ? i.shadow : te.shadow,
    size: Ct.includes(s) ? s : te.size,
    opacity: Number.isFinite(m) ? Math.max(40, Math.min(100, Math.round(m))) : te.opacity
  };
}
function je(e) {
  const i = e && typeof e == "object" ? e : {}, s = i.ball && typeof i.ball == "object" ? i.ball : {}, m = Number(i.fontSize);
  return {
    fontSize: xt.includes(m) ? m : Q.fontSize,
    stealthTitle: typeof i.stealthTitle == "string" && i.stealthTitle.trim() ? i.stealthTitle.trim() : Q.stealthTitle,
    filterAds: i.filterAds !== !1,
    ball: {
      rx: Me(s.rx, Q.ball.rx),
      ry: Me(s.ry, Q.ball.ry),
      dock: s.dock === "left" || s.dock === "right" ? s.dock : null,
      dockMode: be(s.dockMode)
    },
    panel: In(i.panel),
    ballStyle: Pn(i.ballStyle)
  };
}
function Tt(e) {
  const i = Number(e);
  return Ct.includes(i) ? i : te.size;
}
function _t(e, i, s) {
  const m = Tt(s), N = Me(e && e.rx, Q.ball.rx), k = Me(e && e.ry, Q.ball.ry), d = Math.max(0, i.w - m - 2 * w), T = Math.max(0, i.h - m - 2 * w);
  return {
    x: Math.round(w + N * d),
    y: Math.round(w + k * T)
  };
}
function On(e, i, s) {
  const m = Tt(s), N = Math.max(0, Math.min(Mt, i.w - 2 * w)), k = Math.max(0, Math.min(wt, i.h - 2 * w)), d = _t(e, i, m), T = d.x + m / 2, _ = d.y + m / 2, H = B(
    Math.round(T - N / 2),
    w,
    Math.max(w, i.w - N - w)
  ), q = _ >= i.h / 2 ? d.y - at - k : d.y + m + at, R = B(
    Math.round(q),
    w,
    Math.max(w, i.h - k - w)
  );
  return { left: H, top: R };
}
function Lt(e) {
  const i = Math.max(0, e.w - 2 * w), s = Math.max(0, e.h - 2 * w), m = Math.min(Ln, i);
  return {
    minW: Math.min(_n, m),
    maxW: m,
    minH: Math.min(An, s),
    maxH: s
  };
}
function Rn(e, i, s, m) {
  const N = Lt(s);
  if (e) {
    const d = B(e.w, N.minW, N.maxW), T = B(e.h, N.minH, N.maxH);
    return {
      left: Math.round(B(e.x, w, Math.max(w, s.w - d - w))),
      top: Math.round(B(e.y, w, Math.max(w, s.h - T - w))),
      width: Math.round(d),
      height: Math.round(T)
    };
  }
  const k = On(i, s, m);
  return {
    left: k.left,
    top: k.top,
    width: Math.round(Math.min(Mt, N.maxW)),
    height: Math.round(Math.min(wt, N.maxH))
  };
}
function At(e) {
  return typeof e == "string" && e.indexOf(vt + "?") === 0;
}
function It(e, i) {
  return kt + "?t=general&q=" + encodeURIComponent(e) + "&correction=1&limit=" + bn + "&offset=" + i + "&lc_idx=" + i + "&show_all_topics=0";
}
function Et(e) {
  return typeof e == "string" && e.indexOf(yn) === 0;
}
let Pt = "zh";
function $(e) {
  const i = Number(e) || 0;
  if (Pt === "en")
    return i >= 1e6 ? String(Math.round(i / 1e6 * 10) / 10).replace(/\.0$/, "") + "M" : i >= 1e3 ? String(Math.round(i / 1e3 * 10) / 10).replace(/\.0$/, "") + "K" : String(i);
  if (i >= 1e4) {
    const s = i / 1e4;
    return (s >= 10 ? Math.round(s) : Math.round(s * 10) / 10) + " 万";
  }
  return String(i);
}
function Ot(e) {
  const i = [];
  if (typeof e.thumbnail == "string" && i.push(e.thumbnail), Array.isArray(e.thumbnails))
    for (const s of e.thumbnails)
      typeof s == "string" ? i.push(s) : s && typeof s.url == "string" && i.push(s.url);
  for (const s of i)
    if (Te(s)) return s;
  return "";
}
function we(e, i) {
  if (!e || typeof e != "object") return 0;
  for (const s of i) {
    const m = e[s];
    if (m == null || m === "") continue;
    const N = Number(m);
    if (Number.isFinite(N) && N > 0) return N > 1e12 ? Math.floor(N / 1e3) : Math.floor(N);
  }
  return 0;
}
function Se(e) {
  return String(e).padStart(2, "0");
}
function qe(e) {
  const i = Number(e);
  if (!Number.isFinite(i) || i <= 0) return "";
  const s = new Date(i * 1e3);
  return Number.isNaN(s.getTime()) ? "" : s.getFullYear() + "-" + Se(s.getMonth() + 1) + "-" + Se(s.getDate());
}
function dt(e) {
  const i = Number(e);
  if (!Number.isFinite(i) || i <= 0) return "";
  const s = new Date(i * 1e3);
  return Number.isNaN(s.getTime()) ? "" : qe(i) + " " + Se(s.getHours()) + ":" + Se(s.getMinutes());
}
function Un(e, i) {
  if (!e || e.type !== "feed") return null;
  if (!i || i.filterAds !== !1) {
    const T = e.promotion_extra;
    if (T != null && (typeof T != "string" || T.trim() !== "")) return null;
  }
  const s = e.target;
  if (!s || typeof s != "object" || typeof s.content != "string" || !s.content.trim()) return null;
  const m = s.id != null ? String(s.id) : "";
  if (!m) return null;
  const N = s.question && typeof s.question == "object" ? s.question : {}, k = s.author && typeof s.author == "object" ? s.author : {}, d = String(N.title || s.title || "").trim();
  return {
    id: m,
    kind: s.type === "article" ? "article" : "answer",
    questionTitle: d || "（无标题）",
    author: String(k.name || "").trim() || "匿名用户",
    headline: String(k.headline || "").trim(),
    voteup: Number(s.voteup_count) || 0,
    comment: Number(s.comment_count) || 0,
    excerpt: String(s.excerpt || "").replace(/\s+/g, " ").trim(),
    thumbnail: Ot(s),
    contentHtml: s.content,
    // 回答用 created_time/updated_time，文章/想法用 created/updated
    createdAt: we(s, ["created_time", "created", "create_time", "published_time", "publish_time"]),
    updatedAt: we(s, ["updated_time", "updated", "edit_time", "edited_time"])
  };
}
function ft(e) {
  return typeof e != "string" ? "" : e.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, "'").replace(/\s+/g, " ").trim();
}
function Ge(e) {
  return !e || typeof e != "object" ? [] : Array.isArray(e.data) ? e.data : Array.isArray(e.dataV1) ? e.dataV1 : Array.isArray(e.items) ? e.items : [];
}
function ht(e) {
  if (!e || typeof e != "object") return !1;
  const i = e.promotion_extra;
  return i != null && (typeof i != "string" || i.trim() !== "");
}
function Hn(e, i) {
  if (!e || typeof e != "object" || (!i || i.filterAds !== !1) && ht(e))
    return null;
  const s = String(e.type || "").toLowerCase();
  if (s === "ad" || s === "ads" || s === "advert" || e.is_ad === !0) return null;
  const m = e.object && typeof e.object == "object" ? e.object : e.target && typeof e.target == "object" ? e.target : e.highlight && typeof e.highlight == "object" && e.highlight.object && typeof e.highlight.object == "object" ? e.highlight.object : null;
  if (!m || (!i || i.filterAds !== !1) && ht(m))
    return null;
  const N = String(m.type || "").toLowerCase(), k = N === "article" ? "article" : N === "answer" ? "answer" : "";
  if (!k) return null;
  const d = typeof m.content == "string" ? m.content : "";
  if (!d.trim()) return null;
  const T = m.id != null ? String(m.id) : "";
  if (!T) return null;
  const _ = e.highlight && typeof e.highlight == "object" ? e.highlight : {}, H = m.author && typeof m.author == "object" ? m.author : {}, q = H.member && typeof H.member == "object" ? H.member : H, R = m.question && typeof m.question == "object" ? m.question : {}, V = ft(_.title) || String(R.title || m.title || "").trim() || "（无标题）", t = ft(_.description) || String(m.excerpt || "").replace(/\s+/g, " ").trim();
  return {
    id: T,
    kind: k,
    questionTitle: V,
    author: String(q.name || "").trim() || "匿名用户",
    headline: String(q.headline || "").trim(),
    voteup: Number(m.voteup_count) || 0,
    comment: Number(m.comment_count) || 0,
    excerpt: t,
    thumbnail: Ot(m),
    contentHtml: d,
    createdAt: we(m, ["created_time", "created", "create_time", "published_time", "publish_time"]),
    updatedAt: we(m, ["updated_time", "updated", "edit_time", "edited_time"])
  };
}
function pt(e, i) {
  const s = Ge(e), m = [], N = /* @__PURE__ */ new Set();
  for (const k of s) {
    const d = Hn(k, i);
    d && !N.has(d.id) && (N.add(d.id), m.push(d));
  }
  return m;
}
function gt(e, i, s, m) {
  const N = e && e.paging;
  if (N) {
    if (N.is_end === !0) return null;
    if (typeof N.next == "string" && Et(N.next)) return N.next;
  }
  return !m || m <= 0 ? null : It(i, s + m);
}
function bt(e, i) {
  const s = e && Array.isArray(e.dataV1) ? e.dataV1 : e && Array.isArray(e.data) ? e.data : [], m = [], N = /* @__PURE__ */ new Set();
  for (const k of s) {
    const d = Un(k, i);
    d && !N.has(d.id) && (N.add(d.id), m.push(d));
  }
  return m;
}
function yt(e) {
  const i = e && e.paging;
  return !i || i.is_end === !0 ? null : At(i.next) ? i.next : null;
}
function de(e) {
  return !e || typeof e != "object" ? [] : Array.isArray(e.data) ? e.data : Array.isArray(e.dataV1) ? e.dataV1 : Array.isArray(e.comments) ? e.comments : [];
}
function zt(e) {
  return !e || typeof e != "object" ? {} : e.member && typeof e.member == "object" ? e.member : e;
}
function ce(e) {
  if (typeof e != "string") return "";
  const i = e.trim();
  if (!i) return "";
  let s;
  try {
    s = new URL(i);
  } catch {
    return "";
  }
  return s.protocol !== "https:" || s.username || s.password || s.port || !kn.has(s.hostname.toLowerCase()) ? "" : s.href;
}
function Te(e) {
  return !!ce(e);
}
function Ve(e, i) {
  if (typeof e != "string" || !e.trim()) return "";
  let s = e.trim();
  return s.indexOf("{size}") !== -1 && (s = s.split("{size}").join(i)), s = s.replace(/_(xl|is|l|m|s|xs)\.(jpg|jpeg|png|webp)(\?|$)/i, "_" + i + ".$2$3"), Te(s) ? s : "";
}
function Dn(e) {
  const i = [], s = /* @__PURE__ */ new Set(), m = /* @__PURE__ */ new Set([
    "author",
    "reply_to_author",
    "reply_to_member",
    "user",
    "content",
    "content_text",
    "text",
    "url",
    "attached_info",
    "address_text"
  ]), N = /* @__PURE__ */ new Set([
    "author",
    "reply_to_author",
    "reply_to_member",
    "user",
    "member",
    "avatar_url",
    "avatar_url_template"
  ]), k = (d, T) => {
    if (!(i.length >= 9 || T > 5 || d == null)) {
      if (typeof d == "string") {
        Te(d) && !s.has(d) && (s.add(d), i.push(d));
        return;
      }
      if (Array.isArray(d)) {
        for (const _ of d.slice(0, 9)) k(_, T + 1);
        return;
      }
      if (typeof d == "object")
        for (const _ of Object.keys(d))
          N.has(_) || k(d[_], T + 1);
    }
  };
  for (const d of Object.keys(e))
    m.has(d) || k(e[d], 0);
  return i;
}
function Fn(e, i) {
  if (!e || typeof e != "object") return null;
  const s = e.author && typeof e.author == "object" ? e.author : e.user && typeof e.user == "object" ? e.user : {}, m = zt(s), N = typeof e.content == "string" && e.content.trim() ? e.content : typeof e.content_text == "string" ? e.content_text : typeof e.text == "string" ? e.text : "";
  if (!N.trim()) return null;
  const k = e.reply_to_author && typeof e.reply_to_author == "object" ? e.reply_to_author : e.reply_to_member && typeof e.reply_to_member == "object" ? e.reply_to_member : null, d = k ? zt(k) : null, T = e.likes_count != null ? e.likes_count : e.vote_count != null ? e.vote_count : e.like_count, _ = typeof m.avatar_url == "string" ? m.avatar_url : typeof m.avatar_url_template == "string" ? m.avatar_url_template : typeof s.avatar_url == "string" ? s.avatar_url : typeof s.avatar_url_template == "string" ? s.avatar_url_template : typeof m.avatarUrl == "string" ? m.avatarUrl : "", H = String(m.url_token || s.url_token || m.urlToken || "").trim(), q = String(
    m.headline || m.headline_render || s.headline || s.headline_render || ""
  ).trim();
  let R = 0, V = !1;
  for (const Z of Object.keys(e))
    if (/^(child_?comments?|comments?|repl(y|ies)|sub_?comments?|children)(_?(count|total|num|number|size))$/i.test(
      Z
    )) {
      const P = Number(e[Z]);
      Number.isFinite(P) && (V = !0, R = Math.max(R, P));
    }
  const t = Array.isArray(e.child_comments), c = t ? e.child_comments.length : 0;
  !V && t && (R = c);
  const J = V || t, X = Dn(e);
  return {
    id: e.id != null ? String(e.id) : "raw-" + i,
    author: String(m.name || "").trim() || "匿名用户",
    contentHtml: X.length > 0 ? N.replace(/\[图片\]/g, "") : N,
    images: X,
    likes: Number(T) || 0,
    replyTo: d ? String(d.name || k && k.name || "").trim() : "",
    authorAvatar: Ve(_, "s"),
    authorAvatarLarge: Ve(_, "l"),
    authorHeadline: q,
    authorToken: H,
    replyCount: R,
    replyKnown: J,
    replyExact: V
  };
}
function jn(e) {
  if (!e || typeof e != "object") return null;
  const i = String(e.name || "").trim();
  if (!i) return null;
  const s = typeof e.avatar_url == "string" ? e.avatar_url : typeof e.avatar_url_template == "string" ? e.avatar_url_template : "";
  return {
    name: i,
    headline: String(e.headline || e.headline_render || "").trim(),
    description: String(e.description || "").trim(),
    avatar: Ve(s, "l"),
    urlToken: String(e.url_token || "").trim(),
    isOrg: !!e.is_org,
    voteup: Number(e.voteup_count) || 0,
    answers: Number(e.answer_count) || 0,
    articles: Number(e.articles_count) || 0,
    followers: Number(e.follower_count) || 0
  };
}
function xe(e) {
  const i = [];
  return de(e).forEach((s, m) => {
    const N = Fn(s, m);
    N && i.push(N);
  }), i;
}
function Ce(e) {
  const i = e && e.paging;
  return i && i.is_end === !0 ? !0 : de(e).length < Be;
}
function Bn(e) {
  if (!e || typeof e != "object") return null;
  const i = typeof e.id == "string" ? e.id : "", s = typeof e.contentHtml == "string" ? e.contentHtml : "";
  return !i || !s ? null : {
    id: i,
    kind: e.kind === "article" ? "article" : "answer",
    questionTitle: typeof e.questionTitle == "string" && e.questionTitle ? e.questionTitle : "（无标题）",
    author: typeof e.author == "string" && e.author ? e.author : "匿名用户",
    headline: typeof e.headline == "string" ? e.headline : "",
    voteup: Number(e.voteup) || 0,
    comment: Number(e.comment) || 0,
    excerpt: typeof e.excerpt == "string" ? e.excerpt : "",
    thumbnail: typeof e.thumbnail == "string" && Te(e.thumbnail) ? e.thumbnail : "",
    contentHtml: s,
    createdAt: Number(e.createdAt) > 0 ? Number(e.createdAt) : 0,
    updatedAt: Number(e.updatedAt) > 0 ? Number(e.updatedAt) : 0
  };
}
const qn = /* @__PURE__ */ new Set([
  "P",
  "DIV",
  "SPAN",
  "BR",
  "HR",
  "STRONG",
  "B",
  "EM",
  "I",
  "U",
  "S",
  "DEL",
  "INS",
  "MARK",
  "BLOCKQUOTE",
  "H1",
  "H2",
  "H3",
  "H4",
  "UL",
  "OL",
  "LI",
  "PRE",
  "CODE",
  "KBD",
  "SAMP",
  "FIGURE",
  "FIGCAPTION",
  "IMG",
  "TABLE",
  "THEAD",
  "TBODY",
  "TR",
  "TD",
  "TH",
  "SUP",
  "SUB"
]), Gn = /* @__PURE__ */ new Set([
  "SCRIPT",
  "STYLE",
  "IFRAME",
  "FRAME",
  "FRAMESET",
  "FORM",
  "INPUT",
  "BUTTON",
  "SELECT",
  "TEXTAREA",
  "VIDEO",
  "AUDIO",
  "SVG",
  "MATH",
  "OBJECT",
  "EMBED",
  "LINK",
  "META",
  "BASE",
  "NOSCRIPT",
  "TEMPLATE",
  "CANVAS",
  "DIALOG"
]);
function Nt(e, i) {
  if (typeof e != "string" || !e || typeof DOMParser > "u") return "";
  let s;
  try {
    s = new DOMParser().parseFromString(e, "text/html");
  } catch {
    return "";
  }
  if (!s || !s.body) return "";
  const m = (N) => {
    const k = Array.from(N.childNodes);
    for (const d of k) {
      if (d.nodeType === 3) continue;
      if (d.nodeType !== 1) {
        d.parentNode && d.parentNode.removeChild(d);
        continue;
      }
      const T = String(d.tagName || "").toUpperCase();
      if (Gn.has(T)) {
        d.parentNode && d.parentNode.removeChild(d);
        continue;
      }
      if (T === "A") {
        const _ = (d.getAttribute("href") || "").trim(), H = i && i.imageLinks ? ce(_) : "";
        if (H) {
          const R = typeof i.resolveImage == "function" ? i.resolveImage(H) : "";
          if (R) {
            const V = (d.textContent || "").trim(), t = s.createElement("img");
            t.setAttribute("class", "zm-comment-inline-image"), t.setAttribute("src", R), t.setAttribute("data-zm-src", H), t.setAttribute("alt", V && V !== "查看图片" ? V : i.imageAlt || "评论图片"), t.setAttribute("loading", "lazy"), t.setAttribute("referrerpolicy", "no-referrer"), d.parentNode && d.parentNode.replaceChild(t, d);
            continue;
          }
        }
        const q = s.createElement("span");
        for (; d.firstChild; ) q.appendChild(d.firstChild);
        d.parentNode && d.parentNode.replaceChild(q, d), m(q);
        continue;
      }
      if (T === "IMG") {
        const _ = [
          d.getAttribute("data-original"),
          d.getAttribute("data-actualsrc"),
          d.getAttribute("data-src"),
          d.getAttribute("src")
        ].map((R) => ce(R)).find(Boolean) || "", H = _ && typeof i.resolveImage == "function" ? i.resolveImage(_) : "", q = d.getAttribute("alt") || "";
        for (const R of Array.from(d.attributes)) d.removeAttribute(R.name);
        if (!_ || !H) {
          d.parentNode && d.parentNode.removeChild(d);
          continue;
        }
        d.setAttribute("src", H), d.setAttribute("data-zm-src", _), q && d.setAttribute("alt", q), d.setAttribute("loading", "lazy"), d.setAttribute("referrerpolicy", "no-referrer");
        continue;
      }
      for (const _ of Array.from(d.attributes)) d.removeAttribute(_.name);
      if (!qn.has(T)) {
        m(d);
        const _ = d.parentNode;
        if (_) {
          for (; d.firstChild; ) _.insertBefore(d.firstChild, d);
          _.removeChild(d);
        }
        continue;
      }
      m(d);
    }
  };
  return m(s.body), s.body.innerHTML;
}
function Vn(e, i) {
  if (typeof DOMParser > "u" || typeof e != "string" || !e) return e;
  let s;
  try {
    s = new DOMParser().parseFromString(e, "text/html");
  } catch {
    return e;
  }
  if (!s || !s.body) return e;
  const m = /\[[^\[\]]{1,8}\]/g, N = (k) => {
    const d = Array.from(k.childNodes);
    for (const T of d)
      if (T.nodeType === 3) {
        const _ = T.nodeValue || "";
        if (m.lastIndex = 0, !m.test(_)) continue;
        let H = 0, q = !1, R;
        const V = s.createDocumentFragment();
        for (m.lastIndex = 0; R = m.exec(_); ) {
          const t = R[0], c = Tn[t], J = c ? ce(c) : "", X = J && i && typeof i.resolveImage == "function" ? i.resolveImage(J) : "";
          if (!J || !X) continue;
          q = !0, R.index > H && V.appendChild(s.createTextNode(_.slice(H, R.index)));
          const Z = s.createElement("img");
          Z.setAttribute("class", "zm-comment-emoji"), Z.setAttribute("src", X), Z.setAttribute("data-zm-src", J), Z.setAttribute("alt", t), Z.setAttribute("title", t.slice(1, -1)), Z.setAttribute("referrerpolicy", "no-referrer"), V.appendChild(Z), H = R.index + t.length;
        }
        if (!q) continue;
        H < _.length && V.appendChild(s.createTextNode(_.slice(H))), T.parentNode && T.parentNode.replaceChild(V, T);
      } else T.nodeType === 1 && N(T);
  };
  return N(s.body), s.body.innerHTML;
}
function Xn(e) {
  const i = e.react.createElement, s = e.react.useState, m = e.react.useEffect, N = e.react.useLayoutEffect || e.react.useEffect, k = e.react.useRef, d = e.react.useMemo || ((n) => n()), T = /^en(?:-|$)/i.test(String(e.host && e.host.locale || ""));
  Pt = T ? "en" : "zh";
  const _ = /* @__PURE__ */ new Map(), H = [];
  for (const n of Object.keys(ke)) {
    const r = ke[n];
    if (n.indexOf("{") !== -1 && n.indexOf("}") !== -1) {
      const o = n.split(/\{(\w+)\}/), l = [];
      let a = "^";
      for (let h = 0; h < o.length; h++)
        h % 2 === 0 ? a += o[h].replace(/[.*+?^${}()|[\]\\]/g, "\\$&") : (l.push(o[h]), a += "(.+?)");
      a += "$", H.push({ re: new RegExp(a), names: l, value: r });
    } else n.indexOf("{") === -1 && _.set(n, r);
  }
  function q(n, r) {
    if (!T || typeof n != "string" || !n) return n;
    const o = _.get(n);
    if (o !== void 0) return o;
    if ((r || 0) >= 2) return n;
    for (const l of H) {
      const a = l.re.exec(n);
      if (!a) continue;
      let h = l.value;
      for (let g = 0; g < l.names.length; g++)
        h = h.split("{" + l.names[g] + "}").join(q(a[g + 1], (r || 0) + 1));
      return h;
    }
    return n;
  }
  function R(n, r) {
    let o = n;
    return T && (o = _.has(n) ? _.get(n) : q(n)), o;
  }
  function V(n) {
    return typeof n == "string" ? q(n) : Array.isArray(n) ? n.map(V) : n;
  }
  function t(n, r, ...o) {
    let l = r;
    if (T && r && typeof r == "object") {
      let a = null;
      for (const h of ["title", "aria-label", "placeholder", "alt", "aria-valuetext"]) {
        const g = r[h];
        if (typeof g == "string" && g) {
          const y = q(g);
          y !== g && (a || (a = Object.assign({}, r)), a[h] = y);
        }
      }
      a && (l = a);
    }
    return o.length ? i(n, l, ...o.map(V)) : i(n, l);
  }
  e.i18n.addBundle("en", "zhihu-moyu", ke), e.i18n.addBundle(
    "zh-CN",
    "zhihu-moyu",
    Object.fromEntries(Object.keys(ke).map((n) => [n, n]))
  );
  const c = {
    hydrated: !1,
    open: !1,
    view: "list",
    // "list" | "reader"
    items: [],
    nextUrl: null,
    mode: "anon",
    // "auth" | "anon"
    feedVersion: 0,
    loading: !1,
    loadingMore: !1,
    error: "",
    loadMoreError: "",
    authNotice: "",
    currentId: null,
    scrollTop: 0,
    readIds: /* @__PURE__ */ new Set(),
    settings: je(null),
    auth: null,
    // { cookie, userName, updatedAt }
    lightbox: null,
    // { src, alt } | null
    readerSource: "feed",
    // "feed" | "search"
    searchOpen: !1,
    searchQuery: "",
    searchItems: [],
    searchNextUrl: null,
    searchOffset: 0,
    searchLoading: !1,
    searchLoadingMore: !1,
    searchError: "",
    searchNeedLogin: !1
  }, J = /* @__PURE__ */ new Set();
  let X = 0;
  function Z() {
    for (const n of Array.from(J))
      try {
        n();
      } catch {
      }
  }
  function P(n) {
    Object.assign(c, n), Z();
  }
  function fe() {
    const [, n] = s(0);
    return m(() => {
      let r = !0;
      const o = () => {
        r && n((l) => l + 1);
      };
      return J.add(o), () => {
        r = !1, J.delete(o);
      };
    }, []), c;
  }
  function _e(n) {
    try {
      return Promise.resolve(e.storage.get(n)).catch(() => null);
    } catch {
      return Promise.resolve(null);
    }
  }
  function Le(n, r) {
    try {
      return Promise.resolve(e.storage.set(n, r)).catch(() => {
      });
    } catch {
      return Promise.resolve();
    }
  }
  function ne(n) {
    try {
      return Promise.resolve(e.storage.delete(n)).catch(() => {
      });
    } catch {
      return Promise.resolve();
    }
  }
  function re(n) {
    const r = ce(n);
    if (!r || !e.assets || typeof e.assets.remoteUrl != "function") return "";
    try {
      const o = e.assets.remoteUrl(r);
      return typeof o == "string" && o ? o : "";
    } catch {
      return "";
    }
  }
  async function Rt(n, r) {
    let o;
    try {
      o = await e.bridge.invoke("plugin_http_request", {
        method: "GET",
        url: n,
        headers: r
      });
    } catch (l) {
      return { ok: !1, status: 0, message: "网络请求失败：" + (l && l.message || String(l)) };
    }
    if (!o || typeof o.status != "number")
      return { ok: !1, status: 0, message: "网络请求没有返回有效响应" };
    if (o.status === 200)
      try {
        return { ok: !0, status: 200, json: JSON.parse(o.body) };
      } catch {
        return { ok: !1, status: 200, message: "返回的数据无法解析" };
      }
    if (o.status === 401)
      return { ok: !1, status: 401, needLogin: !0, message: "知乎登录已失效，请在设置里更新 Cookie" };
    if (o.status === 403) {
      let l = !1;
      try {
        const a = JSON.parse(o.body || "{}").error;
        l = !!(a && (a.need_login === !0 || a.code === 40353));
      } catch {
        l = !1;
      }
      return {
        ok: !1,
        status: 403,
        needLogin: l,
        message: "知乎接口暂时拒绝访问，稍后再试"
      };
    }
    return o.status === 429 ? { ok: !1, status: 429, message: "请求太频繁，请稍后再试" } : { ok: !1, status: o.status, message: "请求失败（HTTP " + o.status + "）" };
  }
  async function se(n, r) {
    const o = { "User-Agent": xn, Accept: "application/json" };
    r && (o.Cookie = r);
    let l = null;
    const a = new Promise((h) => {
      l = setTimeout(
        () => h({ ok: !1, status: 0, message: "请求超时，请检查网络后重试" }),
        Cn
      );
    });
    try {
      return await Promise.race([Rt(n, o), a]);
    } finally {
      l !== null && clearTimeout(l);
    }
  }
  async function We(n) {
    const r = c.auth && c.auth.cookie ? c.auth.cookie : "";
    let o = await se(n, r), l = r ? "auth" : "anon", a = "";
    if (!o.ok && o.status === 401)
      if (r) {
        const h = await se(n, "");
        h.ok ? (o = h, l = "anon", a = "知乎登录已失效，已切回匿名推荐；可在设置里更新 Cookie。") : o = {
          ok: !1,
          status: h.status,
          message: "知乎登录已失效，匿名推荐也加载失败：" + h.message
        };
      } else
        o = { ok: !1, status: 401, message: "知乎接口暂时拒绝访问，稍后再试" };
    return { result: o, mode: l, authNotice: a };
  }
  async function Xe(n, r, o) {
    const a = (o === "article" ? gn : pn) + encodeURIComponent(n) + "/comments?limit=" + Be + "&offset=" + r + "&include=" + encodeURIComponent(nt), h = c.auth && c.auth.cookie ? c.auth.cookie : "", g = await se(a, h);
    return g.ok ? g : g.needLogin ? {
      ok: !1,
      needLogin: !0,
      status: g.status,
      message: h ? "无法查看评论：登录 Cookie 可能已失效，请在设置里更新后重试" : "查看评论需要先登录知乎：请在设置里粘贴 Cookie"
    } : g;
  }
  async function Ye(n) {
    const r = c.auth && c.auth.cookie ? c.auth.cookie : "";
    if (!r)
      return {
        ok: !1,
        needLogin: !0,
        status: 0,
        message: "搜索需要先登录知乎：请在设置里粘贴 Cookie"
      };
    const o = await se(n, r);
    return o.ok ? o : o.needLogin || o.status === 401 ? {
      ok: !1,
      needLogin: !0,
      status: o.status,
      message: r ? "无法搜索：登录 Cookie 可能已失效，请在设置里更新后重试" : "搜索需要先登录知乎：请在设置里粘贴 Cookie"
    } : o;
  }
  async function Ut(n) {
    const r = String(n || "").replace(/\s+/g, " ").trim();
    if (!r) return;
    const o = ++X;
    if (!(c.auth && c.auth.cookie ? c.auth.cookie : "")) {
      P({
        searchQuery: r,
        searchItems: [],
        searchNextUrl: null,
        searchOffset: 0,
        searchLoading: !1,
        searchLoadingMore: !1,
        searchError: "搜索需要先登录知乎：请在设置里粘贴 Cookie",
        searchNeedLogin: !0
      });
      return;
    }
    P({
      searchQuery: r,
      searchItems: [],
      searchNextUrl: null,
      searchOffset: 0,
      searchLoading: !0,
      searchLoadingMore: !1,
      searchError: "",
      searchNeedLogin: !1
    });
    const a = await Ye(It(r, 0));
    if (o !== X) return;
    if (!a.ok) {
      P({
        searchLoading: !1,
        searchError: a.message,
        searchNeedLogin: !!a.needLogin
      });
      return;
    }
    const h = Ge(a.json), g = pt(a.json, { filterAds: c.settings.filterAds });
    P({
      searchLoading: !1,
      searchItems: g,
      searchOffset: h.length,
      searchNextUrl: gt(a.json, r, 0, h.length),
      searchError: "",
      searchNeedLogin: !1
    });
  }
  async function Ae() {
    if (c.searchLoading || c.searchLoadingMore || !c.searchNextUrl) return;
    const n = X, r = c.searchNextUrl, o = c.searchOffset, l = c.searchQuery;
    P({ searchLoadingMore: !0, searchError: "", searchNeedLogin: !1 });
    const a = await Ye(r);
    if (n !== X) return;
    if (!a.ok) {
      P({
        searchLoadingMore: !1,
        searchError: a.message,
        searchNeedLogin: !!a.needLogin
      });
      return;
    }
    const h = Ge(a.json), g = pt(a.json, { filterAds: c.settings.filterAds }), y = new Set(c.searchItems.map((U) => U.id)), f = g.filter((U) => !y.has(U.id));
    let M = gt(a.json, l, o, h.length);
    (h.length === 0 || M === r) && (M = null);
    const E = a.json && a.json.paging ? a.json.paging.next : null;
    !(typeof E == "string" && Et(E)) && f.length === 0 && (M = null), P({
      searchLoadingMore: !1,
      searchItems: f.length ? c.searchItems.concat(f) : c.searchItems,
      searchOffset: o + h.length,
      searchNextUrl: M,
      searchError: "",
      searchNeedLogin: !1
    });
  }
  async function Ze(n, r) {
    const o = tt + encodeURIComponent(n) + "/child_comments?limit=" + Be + "&offset=" + r + "&include=" + encodeURIComponent(nt), l = c.auth && c.auth.cookie ? c.auth.cookie : "", a = await se(o, l);
    return a.ok ? a : a.needLogin ? {
      ok: !1,
      needLogin: !0,
      status: a.status,
      message: l ? "无法查看回复：登录 Cookie 可能已失效，请在设置里更新后重试" : "查看回复需要先登录知乎：请在设置里粘贴 Cookie"
    } : a.status === 404 ? { ok: !1, status: 404, message: "回复不存在或已删除" } : a;
  }
  const ue = /* @__PURE__ */ new Map(), pe = /* @__PURE__ */ new Map();
  function Ht(n) {
    const r = String(n);
    if (ue.has(r)) return Promise.resolve(ue.get(r));
    if (pe.has(r)) return pe.get(r);
    const o = c.auth && c.auth.cookie ? c.auth.cookie : "", l = tt + encodeURIComponent(r) + "/child_comments?limit=1&offset=0", a = se(l, o).then((h) => {
      let g;
      if (h.ok)
        if (de(h.json).length > 0) {
          const f = h.json && h.json.paging ? Number(h.json.paging.totals) : 0;
          g = { status: "has", count: Number.isFinite(f) && f > 0 ? f : null };
        } else
          g = { status: "none", count: 0 };
      else h.status === 404 ? g = { status: "none", count: 0 } : g = { status: "error", count: null };
      return g.status !== "error" && ue.set(r, g), g;
    });
    return pe.set(r, a), a.then(
      () => pe.delete(r),
      () => pe.delete(r)
    ), a;
  }
  async function Dt(n) {
    const r = String(n || "").trim();
    if (!r) return { ok: !1, status: 0, message: "缺少用户标识" };
    const o = zn + encodeURIComponent(r) + "?" + Nn, l = await se(o, "");
    if (l.ok) {
      const a = jn(l.json);
      return a ? { ok: !0, profile: a } : { ok: !1, status: l.status, message: "用户资料格式无法解析" };
    }
    return l.status === 403 ? { ok: !1, status: 403, message: "该用户资料暂时不可见，稍后再试" } : l.status === 404 || l.status === 500 ? { ok: !1, status: l.status, message: "该用户资料暂时无法查看，稍后再试" } : { ok: !1, status: l.status, message: l.message };
  }
  async function Ft(n) {
    const r = await se(hn, n);
    if (r.ok) {
      const o = r.json || {};
      return { ok: !0, name: (o.name || o.data && o.data.name || o.member && o.member.name || "").toString().trim() || "已登录用户" };
    }
    return r.status === 401 ? { ok: !1, message: "Cookie 无效或已过期，请重新登录知乎后再复制" } : { ok: !1, message: r.message };
  }
  let oe = 0, ee = null;
  function jt(n) {
    if (n.length <= De) return n;
    const r = n.length - De, o = [];
    let l = 0;
    for (const a of n) {
      if (l < r && c.readIds.has(a.id)) {
        l += 1;
        continue;
      }
      o.push(a);
    }
    for (; o.length > De; ) o.shift();
    return o;
  }
  function he() {
    if (c.hydrated) {
      if (ee !== null && (clearTimeout(ee), ee = null), c.items.length === 0) {
        ne("feed");
        return;
      }
      Le("feed", {
        v: rt,
        items: jt(c.items),
        nextUrl: c.nextUrl,
        mode: c.mode,
        fetchedAt: Date.now(),
        scrollTop: Math.max(0, Math.round(c.scrollTop || 0))
      });
    }
  }
  function Bt() {
    ee !== null && clearTimeout(ee), ee = setTimeout(() => {
      ee = null, he();
    }, 800);
  }
  async function me() {
    if (c.loading) return;
    const n = ++oe;
    X += 1, P({
      loading: !0,
      loadingMore: !1,
      error: "",
      loadMoreError: "",
      authNotice: "",
      lightbox: null,
      searchOpen: !1,
      searchLoading: !1,
      searchLoadingMore: !1,
      searchError: "",
      searchNeedLogin: !1
    });
    const { result: r, mode: o, authNotice: l } = await We(fn);
    if (n !== oe) return;
    if (!r.ok) {
      P({ loading: !1, error: r.message, authNotice: l });
      return;
    }
    const a = bt(r.json, { filterAds: c.settings.filterAds });
    if (a.length === 0) {
      P({ loading: !1, error: "没有拉到推荐内容，稍后再试试", authNotice: l });
      return;
    }
    P({
      loading: !1,
      error: "",
      items: a,
      nextUrl: yt(r.json),
      mode: o,
      authNotice: l,
      view: "list",
      currentId: null,
      scrollTop: 0,
      feedVersion: c.feedVersion + 1
    }), he();
  }
  async function Ie() {
    if (c.loading || c.loadingMore || !c.nextUrl) return;
    const n = oe, r = c.nextUrl;
    P({ loadingMore: !0, loadMoreError: "" });
    const { result: o, mode: l, authNotice: a } = await We(r);
    if (n !== oe) return;
    if (!o.ok) {
      P({ loadingMore: !1, loadMoreError: o.message, authNotice: a || c.authNotice });
      return;
    }
    const h = bt(o.json, { filterAds: c.settings.filterAds }), g = new Set(c.items.map((E) => E.id)), y = h.filter((E) => !g.has(E.id));
    let f = yt(o.json);
    f === r && y.length === 0 && (f = null);
    const M = {
      loadingMore: !1,
      loadMoreError: "",
      items: c.items.concat(y),
      nextUrl: f,
      authNotice: a || c.authNotice
    };
    l === "anon" && c.mode !== "anon" && (M.mode = "anon"), P(M), he();
  }
  function qt(n) {
    if (!n || c.readIds.has(n)) return;
    const r = new Set(c.readIds);
    r.add(n);
    let o = Array.from(r);
    o.length > Fe && (o = o.slice(o.length - Fe)), c.readIds = new Set(o), Le("read", o);
  }
  function Gt(n, r) {
    const o = r === "search" ? "search" : "feed";
    (o === "search" ? c.searchItems : c.items).find((h) => h.id === n) && (qt(n), P({ view: "reader", currentId: n, readerSource: o }), o === "feed" && he());
  }
  function Ke() {
    P({ view: "list", currentId: null });
  }
  function Vt() {
    P({ searchOpen: !0, view: "list", currentId: null, lightbox: null });
  }
  function Wt() {
    X += 1;
    const n = {
      searchOpen: !1,
      searchLoading: !1,
      searchLoadingMore: !1,
      searchError: "",
      searchNeedLogin: !1
    };
    (c.searchLoading || c.searchLoadingMore) && Object.assign(n, {
      searchQuery: "",
      searchItems: [],
      searchNextUrl: null,
      searchOffset: 0
    }), P(n);
  }
  async function Xt() {
    const [n, r, o] = await Promise.all([
      _e("settings"),
      _e("feed"),
      _e("read"),
      ne("auth")
    ]), l = { hydrated: !0 };
    if (n && (l.settings = je(n)), Array.isArray(o) && (l.readIds = new Set(
      o.filter((a) => typeof a == "string" && a).slice(-Fe)
    )), r && typeof r == "object" && r.v === rt && Array.isArray(r.items)) {
      const a = r.items.map(Bn).filter(Boolean);
      a.length > 0 && (l.items = a, l.nextUrl = At(r.nextUrl) ? r.nextUrl : null, l.mode = r.mode === "auth" ? "auth" : "anon", l.scrollTop = Math.max(0, Number(r.scrollTop) || 0));
    }
    P(l);
  }
  let Ee = null;
  function Pe() {
    return Ee || (Ee = Xt()), Ee;
  }
  function Oe() {
    c.open || (P({ open: !0 }), Pe().then(() => {
      c.open && c.items.length === 0 && !c.loading && me();
    }));
  }
  function Re() {
    c.open && (he(), P({ open: !1, view: "list", currentId: null, lightbox: null }));
  }
  function Yt() {
    c.open ? Re() : Oe();
  }
  function ae(n) {
    const r = je(Object.assign({}, c.settings, n));
    c.settings = r, Z(), Le("settings", r);
  }
  async function $e() {
    oe += 1, X += 1, P({
      items: [],
      nextUrl: null,
      mode: "anon",
      view: "list",
      currentId: null,
      scrollTop: 0,
      error: "",
      loadMoreError: "",
      authNotice: "",
      loading: !1,
      loadingMore: !1,
      readIds: /* @__PURE__ */ new Set(),
      lightbox: null,
      searchItems: [],
      searchNextUrl: null,
      searchOffset: 0,
      searchLoading: !1,
      searchLoadingMore: !1,
      searchError: "",
      searchNeedLogin: !1,
      searchQuery: "",
      searchOpen: !1
    }), await Promise.all([ne("feed"), ne("read")]), c.open && me();
  }
  async function Zt(n) {
    const r = String(n || "").replace(/[\r\n]+/g, "").trim();
    if (!r) return { ok: !1, status: 0, message: "请先粘贴浏览器里的 Cookie" };
    const o = await Ft(r);
    return o.ok && (c.auth = {
      cookie: r,
      userName: o.name || "",
      updatedAt: Date.now()
    }, Z(), await $e()), o;
  }
  async function Kt() {
    c.auth = null, Z(), await ne("auth"), await $e();
  }
  async function $t() {
    oe += 1, X += 1, P({
      items: [],
      nextUrl: null,
      mode: "anon",
      view: "list",
      currentId: null,
      scrollTop: 0,
      error: "",
      loadMoreError: "",
      authNotice: "",
      loading: !1,
      loadingMore: !1,
      readIds: /* @__PURE__ */ new Set(),
      lightbox: null,
      searchOpen: !1,
      searchQuery: "",
      searchItems: [],
      searchNextUrl: null,
      searchOffset: 0,
      searchLoading: !1,
      searchLoadingMore: !1,
      searchError: "",
      searchNeedLogin: !1
    }), await Promise.all([ne("feed"), ne("read")]);
  }
  async function Qt() {
    oe += 1, X += 1, P({
      items: [],
      nextUrl: null,
      view: "list",
      currentId: null,
      scrollTop: 0,
      error: "",
      loadMoreError: "",
      authNotice: "",
      loading: !1,
      loadingMore: !1,
      lightbox: null,
      searchOpen: !1,
      searchLoading: !1,
      searchLoadingMore: !1,
      searchError: "",
      searchNeedLogin: !1
    }), await ne("feed"), c.open && me();
  }
  async function Jt(n) {
    try {
      if (typeof navigator < "u" && navigator.clipboard && typeof navigator.clipboard.writeText == "function")
        return await navigator.clipboard.writeText(n), !0;
    } catch {
    }
    let r = null;
    try {
      return r = document.createElement("textarea"), r.value = n, r.setAttribute("readonly", ""), r.style.position = "fixed", r.style.left = "-9999px", r.style.opacity = "0", document.body.appendChild(r), r.select(), !!document.execCommand("copy");
    } catch {
      return !1;
    } finally {
      r && r.parentNode && r.parentNode.removeChild(r);
    }
  }
  function en() {
    const [n, r] = s(() => ({ w: window.innerWidth, h: window.innerHeight }));
    return m(() => {
      const o = () => r({ w: window.innerWidth, h: window.innerHeight });
      return window.addEventListener("resize", o), () => window.removeEventListener("resize", o);
    }, []), n;
  }
  function ye({ name: n }) {
    return t(
      "svg",
      {
        className: "zm-icon-svg",
        viewBox: "0 0 24 24",
        width: 15,
        height: 15,
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.7,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": !0
      },
      wn[n].map((r, o) => t("path", { key: o, d: r }))
    );
  }
  function tn({ vp: n }) {
    const r = fe(), o = r.settings.stealthTitle || Q.stealthTitle, l = r.settings.ballStyle, a = l.size, h = be(r.settings.ball.dockMode), g = r.settings.ball.dock === "left" || r.settings.ball.dock === "right" ? r.settings.ball.dock : null, y = h === "none" ? null : g, f = _t(r.settings.ball, n, a), [M, E] = s(null), [F, U] = s(!1), D = k(null), j = k(null), v = k(!1), z = (u, S) => ({
      x: B(u, w, Math.max(w, n.w - a - w)),
      y: B(S, w, Math.max(w, n.h - a - w))
    }), C = (u) => {
      if (u.button != null && u.button !== 0) return;
      y && U(!0);
      const S = M || f;
      D.current = {
        pointerId: u.pointerId,
        startX: u.clientX,
        startY: u.clientY,
        originX: S.x,
        originY: S.y,
        moved: !1
      }, j.current = null, v.current = !1;
      try {
        u.currentTarget.setPointerCapture(u.pointerId);
      } catch {
      }
    }, A = (u) => {
      const S = D.current;
      if (!S || S.pointerId !== u.pointerId) return;
      const Y = u.clientX - S.startX, G = u.clientY - S.startY;
      if (!S.moved && Math.abs(Y) + Math.abs(G) < it) return;
      S.moved = !0;
      const K = z(S.originX + Y, S.originY + G);
      j.current = K, E(K);
    }, p = (u, S) => {
      const Y = D.current;
      if (!Y || Y.pointerId !== u.pointerId) return;
      D.current = null;
      try {
        u.currentTarget.releasePointerCapture(u.pointerId);
      } catch {
      }
      if (!Y.moved || !S) {
        j.current = null, E(null);
        return;
      }
      v.current = !0;
      const G = j.current;
      if (j.current = null, E(null), !G) return;
      const K = Math.max(0, n.w - a - 2 * w), ie = Math.max(0, n.h - a - 2 * w), le = G.x <= w + ct, ge = G.x >= n.w - a - w - ct, ze = be(c.settings.ball.dockMode), Ne = ze === "none" ? null : le ? "left" : ge ? "right" : null, ve = le ? 0 : ge ? 1 : K > 0 ? Math.round(B((G.x - w) / K, 0, 1) * 1e3) / 1e3 : 0, dn = ie > 0 ? Math.round(B((G.y - w) / ie, 0, 1) * 1e3) / 1e3 : 0;
      Ne && U(!1), ae({ ball: { rx: ve, ry: dn, dock: Ne, dockMode: ze } });
    }, x = !!y && h === "bar" && !M && !F;
    let O = f, b = a, L = a;
    !M && y && !F && (h === "bar" ? (b = ut, L = mt, O = {
      x: y === "left" ? 0 : Math.max(0, n.w - ut),
      y: f.y + a / 2 - mt / 2
    }) : O = {
      x: y === "left" ? lt - a : n.w - lt,
      y: f.y
    });
    const I = M ? M.x : O.x, W = M ? M.y : O.y;
    return t(
      "button",
      {
        type: "button",
        className: "zm-ball zm-size-" + a + " zm-ring-" + l.ring + " zm-glow-" + l.glow + " zm-shadow-" + l.shadow + (M ? " is-dragging" : "") + (y ? " is-docked is-docked-" + y : "") + (x ? " is-docked-bar" : ""),
        title: o,
        "aria-label": o + "（可拖动）",
        style: {
          left: I + "px",
          top: W + "px",
          width: b + "px",
          height: L + "px",
          "--zm-accent-rgb": En(l.accent),
          "--zm-ball-opacity": String(l.opacity / 100)
        },
        onPointerDown: C,
        onPointerMove: A,
        onPointerEnter: () => {
          y && U(!0);
        },
        onPointerLeave: () => {
          U(!1);
        },
        onFocus: () => {
          y && U(!0);
        },
        onBlur: () => {
          U(!1);
        },
        onPointerUp: (u) => p(u, !0),
        onPointerCancel: (u) => p(u, !1),
        onLostPointerCapture: (u) => {
          const S = D.current;
          S && S.pointerId === u.pointerId && p(u, !0);
        },
        onClick: () => {
          if (v.current) {
            v.current = !1;
            return;
          }
          Oe();
        }
      },
      y ? t("span", { className: "zm-dock-bridge", "aria-hidden": !0 }) : null,
      t("span", { className: "zm-ball-core", "aria-hidden": !0 }),
      t(
        "svg",
        {
          className: "zm-ball-icon",
          viewBox: "0 0 16 16",
          width: 15,
          height: 15,
          "aria-hidden": !0,
          fill: "none",
          stroke: "currentColor",
          strokeWidth: 1.5,
          strokeLinecap: "round",
          strokeLinejoin: "round"
        },
        t("path", { d: "M3 4.4h10" }),
        t("path", { d: "M3 8h10" }),
        t("path", { d: "M3 11.6h6.2" })
      )
    );
  }
  function nn(n, r) {
    const o = ce(n);
    if (!o) return;
    const l = re(o);
    l && P({
      lightbox: {
        src: o,
        resolved: l,
        alt: typeof r == "string" ? r : ""
      }
    });
  }
  function Qe() {
    c.lightbox && P({ lightbox: null });
  }
  function Ue(n) {
    const r = n.target;
    if (!r || !r.tagName || String(r.tagName).toUpperCase() !== "IMG") return;
    const o = r.getAttribute("data-zm-src") || "";
    ce(o) && nn(o, r.getAttribute("alt") || "");
  }
  function rn() {
    const n = fe(), r = en();
    return m(() => {
      if (!n.open) return;
      const o = (l) => {
        if (!(l.key !== "Escape" || l.isComposing)) {
          if (c.lightbox) {
            Qe();
            return;
          }
          Re();
        }
      };
      return window.addEventListener("keydown", o), () => window.removeEventListener("keydown", o);
    }, [n.open]), t("div", { className: "zm-root" }, n.open ? t(on, { vp: r }) : t(tn, { vp: r }));
  }
  function sn({ image: n }) {
    const r = k(null), [o, l] = s({ scale: 1, tx: 0, ty: 0 }), a = k(o), h = k(null), [g, y] = s(!1), [f, M] = s(!1), E = n && typeof n.resolved == "string" && n.resolved ? n.resolved : re(n && n.src), F = (p) => {
      a.current = p, l(p);
    }, U = () => {
      const p = r.current, x = p ? p.getBoundingClientRect() : null;
      return {
        x: x ? x.left + x.width / 2 : window.innerWidth / 2,
        y: x ? x.top + x.height / 2 : window.innerHeight / 2
      };
    }, D = (p, x, O) => {
      const b = a.current, L = B(b.scale * p, 0.4, 8);
      if (L === b.scale) return;
      const I = L / b.scale, W = U(), u = x - W.x - b.tx, S = O - W.y - b.ty;
      F({
        scale: L,
        tx: b.tx + u * (1 - I),
        ty: b.ty + S * (1 - I)
      });
    };
    m(() => {
      const p = r.current;
      if (!p) return;
      const x = (O) => {
        O.preventDefault(), D(Math.exp(-O.deltaY * 15e-4), O.clientX, O.clientY);
      };
      return p.addEventListener("wheel", x, { passive: !1 }), () => p.removeEventListener("wheel", x);
    }, []);
    const j = (p) => {
      const x = U();
      D(p, x.x, x.y);
    }, v = (p) => {
      if (!(p.button != null && p.button !== 0)) {
        h.current = {
          pointerId: p.pointerId,
          startX: p.clientX,
          startY: p.clientY,
          originTx: a.current.tx,
          originTy: a.current.ty,
          moved: !1
        }, y(!0);
        try {
          p.currentTarget.setPointerCapture(p.pointerId);
        } catch {
        }
      }
    }, z = (p) => {
      const x = h.current;
      if (!x || x.pointerId !== p.pointerId) return;
      const O = p.clientX - x.startX, b = p.clientY - x.startY;
      if (!x.moved && Math.abs(O) + Math.abs(b) < 3) return;
      x.moved = !0;
      const L = a.current;
      F({ scale: L.scale, tx: x.originTx + O, ty: x.originTy + b });
    }, C = (p) => {
      const x = h.current;
      if (!(!x || x.pointerId !== p.pointerId)) {
        h.current = null, y(!1);
        try {
          p.currentTarget.releasePointerCapture(p.pointerId);
        } catch {
        }
      }
    }, A = (p) => {
      a.current.scale > 1.05 ? F({ scale: 1, tx: 0, ty: 0 }) : D(2, p.clientX, p.clientY);
    };
    return t(
      "div",
      { className: "zm-lightbox", role: "dialog", "aria-modal": "true", "aria-label": "图片预览" },
      t(
        "div",
        {
          className: "zm-lightbox-stage" + (g ? " is-dragging" : ""),
          ref: r,
          onPointerDown: v,
          onPointerMove: z,
          onPointerUp: C,
          onPointerCancel: C,
          onLostPointerCapture: (p) => {
            const x = h.current;
            x && x.pointerId === p.pointerId && C(p);
          },
          onDoubleClick: A
        },
        f || !E ? t("div", { className: "zm-lightbox-error" }, "图片加载失败") : t("img", {
          className: "zm-lightbox-img",
          src: E,
          alt: n.alt || "",
          draggable: !1,
          referrerPolicy: "no-referrer",
          style: {
            transform: "translate3d(" + o.tx + "px, " + o.ty + "px, 0) scale(" + o.scale + ")"
          },
          onError: () => M(!0)
        })
      ),
      t(
        "div",
        { className: "zm-lightbox-bar" },
        t(
          "button",
          {
            type: "button",
            className: "zm-lightbox-btn",
            title: "缩小",
            "aria-label": "缩小",
            onClick: () => j(0.8)
          },
          "−"
        ),
        t("span", { className: "zm-lightbox-scale" }, Math.round(o.scale * 100) + "%"),
        t(
          "button",
          {
            type: "button",
            className: "zm-lightbox-btn",
            title: "放大",
            "aria-label": "放大",
            onClick: () => j(1.25)
          },
          "＋"
        ),
        t(
          "button",
          {
            type: "button",
            className: "zm-lightbox-btn",
            title: "还原",
            onClick: () => F({ scale: 1, tx: 0, ty: 0 })
          },
          "还原"
        ),
        t(
          "button",
          {
            type: "button",
            className: "zm-lightbox-btn",
            title: "关闭（Esc）",
            "aria-label": "关闭预览",
            onClick: Qe
          },
          "✕"
        )
      ),
      t("div", { className: "zm-lightbox-hint" }, "滚轮缩放 · 拖动平移 · 双击放大/还原 · Esc 关闭")
    );
  }
  function on({ vp: n }) {
    const r = fe(), o = r.settings.stealthTitle || Q.stealthTitle, l = r.view === "reader" && (r.readerSource === "search" ? r.searchItems : r.items).find(
      (v) => v.id === r.currentId
    ) || null, a = Rn(r.settings.panel, r.settings.ball, n, r.settings.ballStyle.size), [h, g] = s(null), [y, f] = s(null), M = k(null), E = k(null), F = h || a, U = (v, z, C) => {
      if (!(v.button != null && v.button !== 0)) {
        if (z === "move") {
          const A = v.target;
          if (A && typeof A.closest == "function" && A.closest("button")) return;
        }
        M.current = {
          type: z,
          corner: C || "",
          pointerId: v.pointerId,
          startX: v.clientX,
          startY: v.clientY,
          origin: a,
          captureEl: v.currentTarget,
          moved: !1
        }, E.current = null, f(z);
        try {
          v.currentTarget.setPointerCapture(v.pointerId);
        } catch {
        }
      }
    }, D = (v) => {
      const z = M.current;
      if (!z || z.pointerId !== v.pointerId) return;
      const C = v.clientX - z.startX, A = v.clientY - z.startY;
      if (!z.moved && Math.abs(C) + Math.abs(A) < it) return;
      z.moved = !0;
      const p = z.origin, x = Lt(n);
      if (z.type === "move") {
        const ze = B(
          p.left + C,
          w,
          Math.max(w, n.w - p.width - w)
        ), Ne = B(
          p.top + A,
          w,
          Math.max(w, n.h - p.height - w)
        ), ve = {
          left: Math.round(ze),
          top: Math.round(Ne),
          width: p.width,
          height: p.height
        };
        E.current = ve, g(ve);
        return;
      }
      const O = p.left + p.width, b = p.top + p.height, L = Math.max(w, O - x.maxW), I = O - x.minW, W = Math.max(w, b - x.maxH), u = b - x.minH, S = Math.max(x.minW, Math.min(x.maxW, n.w - w - p.left)), Y = Math.max(x.minH, Math.min(x.maxH, n.h - w - p.top));
      let G = p.left, K = p.top, ie = p.width, le = p.height;
      z.corner === "br" ? (ie = B(p.width + C, x.minW, S), le = B(p.height + A, x.minH, Y)) : z.corner === "bl" ? (G = B(p.left + C, L, I), ie = O - G, le = B(p.height + A, x.minH, Y)) : z.corner === "tr" ? (ie = B(p.width + C, x.minW, S), K = B(p.top + A, W, u), le = b - K) : (G = B(p.left + C, L, I), ie = O - G, K = B(p.top + A, W, u), le = b - K);
      const ge = {
        left: Math.round(G),
        top: Math.round(K),
        width: Math.round(ie),
        height: Math.round(le)
      };
      E.current = ge, g(ge);
    }, j = (v, z) => {
      const C = M.current;
      if (!C || C.pointerId !== v.pointerId) return;
      M.current = null, f(null);
      const A = E.current;
      E.current = null, g(null);
      try {
        C.captureEl.releasePointerCapture(C.pointerId);
      } catch {
      }
      !C.moved || !z || !A || ae({
        panel: { x: A.left, y: A.top, w: A.width, h: A.height }
      });
    };
    return t(
      "div",
      {
        className: "zm-panel" + (y === "resize" ? " is-resizing" : ""),
        role: "dialog",
        "aria-label": o,
        style: {
          left: F.left + "px",
          top: F.top + "px",
          width: F.width + "px",
          height: F.height + "px"
        },
        onPointerMove: D,
        onPointerUp: (v) => j(v, !0),
        onPointerCancel: (v) => j(v, !1),
        onLostPointerCapture: (v) => {
          const z = M.current;
          z && z.pointerId === v.pointerId && j(v, !0);
        }
      },
      t(
        "div",
        {
          className: "zm-header" + (y === "move" ? " is-dragging" : ""),
          onPointerDown: (v) => U(v, "move")
        },
        t("div", { className: "zm-header-title" }, o),
        t(
          "div",
          { className: "zm-header-actions" },
          t(
            "button",
            {
              type: "button",
              className: "zm-icon-btn" + (r.searchOpen && r.view !== "reader" ? " is-active" : ""),
              title: "搜索",
              "aria-label": "搜索",
              onClick: Vt
            },
            t(ye, { name: "search" })
          ),
          t(
            "button",
            {
              type: "button",
              className: "zm-icon-btn",
              title: "设置",
              "aria-label": "设置",
              onClick: () => e.ui.openSettings("settings")
            },
            t(ye, { name: "settings" })
          ),
          t(
            "button",
            {
              type: "button",
              className: "zm-icon-btn",
              title: "刷新推荐",
              "aria-label": "刷新推荐",
              disabled: r.loading,
              onClick: () => {
                me();
              }
            },
            r.loading ? "…" : t(ye, { name: "refresh" })
          ),
          t(
            "button",
            {
              type: "button",
              className: "zm-icon-btn",
              title: "收起（Esc）",
              "aria-label": "收起",
              onClick: Re
            },
            t(ye, { name: "collapse" })
          )
        )
      ),
      r.authNotice ? t(
        "div",
        { className: "zm-notice" },
        t("span", { className: "zm-notice-text" }, r.authNotice),
        t(
          "button",
          {
            type: "button",
            className: "zm-link-btn",
            onClick: () => e.ui.openSettings("settings")
          },
          "去设置"
        ),
        t(
          "button",
          {
            type: "button",
            className: "zm-link-btn",
            onClick: () => P({ authNotice: "" })
          },
          "知道了"
        )
      ) : null,
      r.view === "reader" ? t(un, {
        key: l ? l.id : "missing",
        item: l,
        fontSize: r.settings.fontSize
      }) : r.searchOpen ? t(ln) : t(an),
      t("div", {
        className: "zm-resize zm-resize-tl",
        title: "拖动调整大小",
        onPointerDown: (v) => U(v, "resize", "tl")
      }),
      t("div", {
        className: "zm-resize zm-resize-tr",
        title: "拖动调整大小",
        onPointerDown: (v) => U(v, "resize", "tr")
      }),
      t("div", {
        className: "zm-resize zm-resize-br",
        title: "拖动调整大小",
        onPointerDown: (v) => U(v, "resize", "br")
      }),
      t("div", {
        className: "zm-resize zm-resize-bl",
        title: "拖动调整大小",
        onPointerDown: (v) => U(v, "resize", "bl")
      }),
      r.lightbox ? t(sn, { key: r.lightbox.src, image: r.lightbox }) : null
    );
  }
  function Je({ item: n, read: r, source: o }) {
    const l = re(n.thumbnail);
    return t(
      "button",
      {
        type: "button",
        className: "zm-card" + (r ? " is-read" : ""),
        onClick: () => Gt(n.id, o || "feed")
      },
      t(
        "div",
        { className: "zm-card-main" },
        t("div", { className: "zm-card-title" }, n.questionTitle),
        n.excerpt ? t("div", { className: "zm-card-excerpt" }, n.excerpt) : null,
        t(
          "div",
          { className: "zm-card-meta" },
          t("span", { className: "zm-card-author", title: n.headline || n.author }, n.author),
          t("span", null, "赞同 " + $(n.voteup)),
          t("span", null, "评论 " + $(n.comment))
        )
      ),
      l ? t("img", {
        className: "zm-card-thumb",
        src: l,
        alt: "",
        loading: "lazy",
        referrerPolicy: "no-referrer",
        onError: (a) => {
          a.currentTarget.style.display = "none";
        }
      }) : null
    );
  }
  function an() {
    const n = fe(), r = k(null), o = k(null), l = k(n.feedVersion);
    N(() => {
      const y = r.current;
      if (!y) return;
      const f = c.items[0] ? c.items[0].id : "";
      if (l.current !== n.feedVersion) {
        l.current = n.feedVersion, o.current = f, y.scrollTop = 0, c.scrollTop = 0;
        return;
      }
      o.current === null && (o.current = f, c.scrollTop > 0 && (y.scrollTop = c.scrollTop));
    }, [n.items, n.feedVersion]);
    const a = (y) => {
      const f = y.currentTarget;
      c.scrollTop = f.scrollTop, Bt(), !(!c.nextUrl || c.loading || c.loadingMore || c.loadMoreError) && f.scrollHeight - f.scrollTop - f.clientHeight < st && Ie();
    }, h = n.items.length === 0;
    let g;
    return h && n.loading ? g = t("div", { className: "zm-state" }, "加载推荐中…") : h && n.error ? g = t(
      "div",
      { className: "zm-state" },
      t("div", { className: "zm-state-text" }, n.error),
      t(
        "button",
        {
          type: "button",
          className: "zm-btn zm-btn-primary",
          onClick: () => {
            me();
          }
        },
        "重试"
      )
    ) : h ? g = t("div", { className: "zm-state" }, "还没有推荐内容") : g = t(
      "div",
      { className: "zm-list", ref: r, onScroll: a },
      n.error ? t(
        "div",
        { className: "zm-error-bar" },
        t("span", { className: "zm-error-text" }, "刷新失败：" + n.error),
        t(
          "button",
          {
            type: "button",
            className: "zm-link-btn",
            onClick: () => {
              me();
            }
          },
          "重试"
        )
      ) : null,
      n.items.map(
        (y) => t(Je, { key: y.id, item: y, read: n.readIds.has(y.id) })
      ),
      t(
        "div",
        { className: "zm-list-footer" },
        n.loadingMore ? t("span", { className: "zm-footer-text" }, "加载中…") : n.loadMoreError ? t(
          "button",
          {
            type: "button",
            className: "zm-link-btn",
            onClick: () => {
              Ie();
            }
          },
          "加载失败，点击重试"
        ) : n.nextUrl ? t(
          "button",
          {
            type: "button",
            className: "zm-link-btn",
            onClick: () => {
              Ie();
            }
          },
          "加载更多"
        ) : t("span", { className: "zm-footer-text" }, "没有更多了")
      )
    ), t("div", { className: "zm-content" }, g);
  }
  function ln() {
    const n = fe(), [r, o] = s(n.searchQuery || ""), l = k(null);
    m(() => {
      if (l.current)
        try {
          l.current.focus();
        } catch {
        }
    }, []);
    const a = () => {
      const f = r.trim();
      !f || n.searchLoading || Ut(f);
    }, h = n.searchItems, g = h.length === 0;
    let y;
    return n.searchLoading ? y = t("div", { className: "zm-state" }, "搜索中…") : n.searchQuery ? g && n.searchError ? y = t(
      "div",
      { className: "zm-state" },
      t("div", { className: "zm-state-text" }, n.searchError),
      t(
        "div",
        { className: "zm-state-actions" },
        n.searchNeedLogin ? t(
          "button",
          {
            type: "button",
            className: "zm-btn zm-btn-primary",
            onClick: () => e.ui.openSettings("settings")
          },
          "去设置登录"
        ) : null,
        t(
          "button",
          {
            type: "button",
            className: "zm-btn",
            onClick: a
          },
          "重试"
        )
      )
    ) : g ? y = t("div", { className: "zm-state" }, "没有找到相关内容") : y = t(
      "div",
      {
        className: "zm-list",
        onScroll: (f) => {
          const M = f.currentTarget;
          !n.searchNextUrl || n.searchLoading || n.searchLoadingMore || M.scrollHeight - M.scrollTop - M.clientHeight < st && Ae();
        }
      },
      h.map(
        (f) => t(Je, {
          key: f.id,
          item: f,
          read: n.readIds.has(f.id),
          source: "search"
        })
      ),
      t(
        "div",
        { className: "zm-list-footer" },
        n.searchLoadingMore ? t("span", { className: "zm-footer-text" }, "加载中…") : n.searchError ? [
          t("span", { key: "err", className: "zm-footer-text" }, n.searchError),
          n.searchNeedLogin ? t(
            "button",
            {
              key: "settings",
              type: "button",
              className: "zm-link-btn",
              onClick: () => e.ui.openSettings("settings")
            },
            "去设置登录"
          ) : t(
            "button",
            {
              key: "retry",
              type: "button",
              className: "zm-link-btn",
              onClick: () => {
                Ae();
              }
            },
            "重试"
          )
        ] : n.searchNextUrl ? t(
          "button",
          {
            type: "button",
            className: "zm-link-btn",
            onClick: () => {
              Ae();
            }
          },
          "加载更多"
        ) : t("span", { className: "zm-footer-text" }, "没有更多了")
      )
    ) : y = t("div", { className: "zm-state" }, "输入关键词搜索知乎回答和文章"), t(
      "div",
      { className: "zm-search" },
      t(
        "div",
        { className: "zm-search-bar" },
        t("input", {
          ref: l,
          type: "search",
          className: "zm-input zm-search-input",
          placeholder: "搜索知乎回答和文章",
          "aria-label": "搜索知乎",
          value: r,
          onChange: (f) => o(f.target.value),
          onKeyDown: (f) => {
            if (f.key === "Enter") {
              if (f.isComposing || f.nativeEvent && f.nativeEvent.isComposing || f.keyCode === 229)
                return;
              f.preventDefault(), a();
            }
          }
        }),
        t(
          "button",
          {
            type: "button",
            className: "zm-btn zm-btn-primary zm-search-btn",
            disabled: n.searchLoading || !r.trim(),
            onClick: a
          },
          n.searchLoading ? "搜索中…" : "搜索"
        ),
        t(
          "button",
          {
            type: "button",
            className: "zm-btn zm-search-btn",
            onClick: Wt
          },
          "返回"
        )
      ),
      y
    );
  }
  function He({ src: n, name: r, size: o }) {
    const l = re(n), [a, h] = s(!1), g = "zm-avatar" + (o === "sm" ? " zm-avatar-sm" : o === "lg" ? " zm-avatar-lg" : ""), y = (r || "?").trim().charAt(0) || "?";
    return m(() => {
      h(!1);
    }, [l]), t(
      "span",
      { className: g, "aria-hidden": !0 },
      !l || a ? t("span", { className: "zm-avatar-fallback" }, y) : null,
      l && !a ? t("img", {
        className: "zm-avatar-img",
        src: l,
        alt: "",
        loading: "lazy",
        referrerPolicy: "no-referrer",
        onError: () => h(!0)
      }) : null
    );
  }
  function cn({ card: n, onClose: r, onRetry: o }) {
    const l = n.seed || {}, a = n.profile || null, h = a && a.name || l.name || "用户", g = a && a.headline || l.headline || "", y = a && a.avatar || l.avatar || "", f = a && a.description ? a.description : "", M = a && a.urlToken || l.urlToken || "", [E, F] = s(""), U = async () => {
      const D = "https://www.zhihu.com/people/" + encodeURIComponent(M), j = await Jt(D);
      F(j ? "已复制主页链接" : "复制失败，请手动复制：" + D);
    };
    return t(
      "div",
      {
        className: "zm-user-mask",
        onClick: (D) => {
          D.target === D.currentTarget && r();
        }
      },
      t(
        "div",
        { className: "zm-user-card", role: "dialog", "aria-label": "用户资料" },
        t(
          "button",
          { type: "button", className: "zm-user-close", title: "关闭资料卡", "aria-label": "关闭资料卡", onClick: r },
          "✕"
        ),
        t(
          "div",
          { className: "zm-user-head" },
          t(He, { src: y, name: h, size: "lg" }),
          t(
            "div",
            { className: "zm-user-info" },
            t(
              "div",
              { className: "zm-user-name", title: h },
              h + (a && a.isOrg ? "（机构号）" : "")
            ),
            g ? t("div", { className: "zm-user-headline" }, g) : null
          )
        ),
        n.status === "loading" ? t("div", { className: "zm-user-hint" }, "正在加载用户资料…") : null,
        n.status === "error" ? t(
          "div",
          { className: "zm-user-error" },
          t("span", null, n.error || "用户资料加载失败"),
          t("button", { type: "button", className: "zm-link-btn", onClick: o }, "重试")
        ) : null,
        n.status === "unavailable" ? t("div", { className: "zm-user-hint" }, "评论里没有该用户的页面标识，仅显示已有资料") : null,
        f ? t("div", { className: "zm-user-desc" }, f) : null,
        a ? t(
          "div",
          { className: "zm-user-stats" },
          t("span", null, "赞同 " + $(a.voteup)),
          t("span", null, "回答 " + $(a.answers)),
          t("span", null, "文章 " + $(a.articles)),
          t("span", null, "关注者 " + $(a.followers))
        ) : null,
        M ? t(
          "div",
          { className: "zm-user-actions" },
          t(
            "button",
            {
              type: "button",
              className: "zm-btn",
              onClick: () => {
                U();
              }
            },
            "复制主页链接"
          )
        ) : null,
        E ? t("div", { className: "zm-user-copy" }, E) : null
      )
    );
  }
  function et({ comment: n, onOpenUser: r, depth: o }) {
    const l = k(!0), a = k(!1), h = k(null), [g, y] = s(null), [f, M] = s({
      open: !1,
      status: "idle",
      // idle | loading | ready | error | empty
      items: [],
      hasMore: !1,
      nextOffset: 0,
      loadingMore: !1,
      error: "",
      needLogin: !1
    }), E = d(() => {
      let b = Vn(
        Nt(n.contentHtml, {
          imageLinks: !0,
          imageAlt: R("评论图片"),
          resolveImage: re
        }),
        { resolveImage: re }
      );
      return b.indexOf("zm-comment-inline-image") !== -1 && (b = b.replace(/\[图片\]/g, "")), b;
    }, [n.contentHtml]);
    m(() => (l.current = !0, () => {
      l.current = !1;
    }), []), m(() => {
      if (o || n.replyKnown) return;
      const b = String(n.id), L = ue.get(b);
      if (L) {
        y(L);
        return;
      }
      let I = !1;
      const W = () => {
        Ht(n.id).then((Y) => {
          !I && l.current && y(Y);
        }).catch(() => {
          !I && l.current && y({ status: "error", count: null });
        });
      }, u = h.current;
      if (!u || typeof IntersectionObserver > "u")
        return W(), () => {
          I = !0;
        };
      const S = new IntersectionObserver(
        (Y) => {
          Y.some((G) => G.isIntersecting) && (S.disconnect(), W());
        },
        { root: null, rootMargin: "150px 0px" }
      );
      return S.observe(u), () => {
        I = !0, S.disconnect();
      };
    }, [n.id, n.replyKnown, o]);
    const F = async () => {
      if (!a.current) {
        a.current = !0, M((b) => Object.assign({}, b, { open: !0, status: "loading", error: "", needLogin: !1 }));
        try {
          const b = await Ze(n.id, 0);
          if (!l.current) return;
          if (b.ok) {
            const L = de(b.json).length, I = xe(b.json);
            if (I.length === 0) {
              ue.set(String(n.id), { status: "none", count: 0 }), y({ status: "none", count: 0 }), M({
                open: !1,
                status: "empty",
                items: [],
                hasMore: !1,
                nextOffset: 0,
                loadingMore: !1,
                error: "",
                needLogin: !1
              });
              return;
            }
            const W = ue.get(String(n.id)), S = { status: "has", count: W && W.status === "has" ? W.count : g && g.status === "has" ? g.count : null };
            ue.set(String(n.id), S), y(S), M({
              open: !0,
              status: "ready",
              items: I,
              hasMore: !Ce(b.json) && L > 0,
              nextOffset: L,
              loadingMore: !1,
              error: "",
              needLogin: !1
            });
          } else
            M({
              open: !0,
              status: "error",
              items: [],
              hasMore: !1,
              nextOffset: 0,
              loadingMore: !1,
              error: b.message,
              needLogin: !!b.needLogin
            });
        } finally {
          a.current = !1;
        }
      }
    }, U = async () => {
      if (a.current || f.loadingMore || !f.hasMore) return;
      const b = f.nextOffset;
      a.current = !0, M((L) => Object.assign({}, L, { loadingMore: !0, error: "" }));
      try {
        const L = await Ze(n.id, b);
        if (!l.current) return;
        if (L.ok) {
          const I = de(L.json).length, W = xe(L.json), u = Ce(L.json) || I === 0;
          M((S) => {
            const Y = new Set(S.items.map((K) => K.id)), G = W.filter((K) => !Y.has(K.id));
            return Object.assign({}, S, {
              items: S.items.concat(G),
              hasMore: !u && G.length > 0,
              nextOffset: b + I,
              loadingMore: !1,
              error: "",
              needLogin: !1
            });
          });
        } else
          M(
            (I) => Object.assign({}, I, {
              loadingMore: !1,
              error: L.message,
              needLogin: !!L.needLogin
            })
          );
      } finally {
        a.current = !1;
      }
    }, D = () => {
      if (f.status !== "empty") {
        if (f.open) {
          M((b) => Object.assign({}, b, { open: !1 }));
          return;
        }
        if (f.status === "idle" || f.status === "error") {
          F();
          return;
        }
        M((b) => Object.assign({}, b, { open: !0 }));
      }
    }, j = () => {
      r && r({
        name: n.author,
        headline: n.authorHeadline,
        avatar: n.authorAvatarLarge || n.authorAvatar,
        urlToken: n.authorToken
      });
    };
    let v = null;
    if (f.open) {
      let b;
      if (f.status === "loading")
        b = [t("div", { key: "loading", className: "zm-comments-hint" }, "回复加载中…")];
      else if (f.status === "error")
        b = [
          t("div", { key: "error", className: "zm-comments-error" }, f.error),
          t(
            "div",
            { key: "actions", className: "zm-comments-actions" },
            t(
              "button",
              {
                type: "button",
                className: "zm-btn",
                onClick: () => {
                  F();
                }
              },
              "重试"
            ),
            f.needLogin ? t(
              "button",
              {
                type: "button",
                className: "zm-btn zm-btn-primary",
                onClick: () => e.ui.openSettings("settings")
              },
              "去设置登录"
            ) : null
          )
        ];
      else {
        b = [], f.items.length === 0 && b.push(t("div", { key: "empty", className: "zm-comments-empty" }, "还没有回复"));
        for (const L of f.items)
          b.push(
            t(et, { key: L.id, comment: L, onOpenUser: r, depth: 1 })
          );
        f.error && b.push(t("div", { key: "more-error", className: "zm-comments-error" }, f.error)), (f.items.length > 0 || f.hasMore) && b.push(
          t(
            "div",
            { key: "footer", className: "zm-replies-footer" },
            f.loadingMore ? t("span", { className: "zm-footer-text" }, "加载中…") : f.hasMore ? t(
              "button",
              {
                type: "button",
                className: "zm-link-btn",
                onClick: () => {
                  U();
                }
              },
              f.error ? "点击重试" : "加载更多回复"
            ) : t("span", { className: "zm-footer-text" }, "没有更多回复了")
          )
        );
      }
      v = t("div", { className: "zm-replies" }, b);
    }
    let z = !1, C = 0, A = !0;
    n.replyKnown ? (z = n.replyCount > 0, n.replyExact && n.replyCount > 0 && (C = n.replyCount)) : g ? g.status === "has" ? (z = !0, g.count != null && g.count > 0 && (C = g.count)) : g.status === "error" ? z = !0 : z = !1 : A = !1;
    const p = !o && f.status !== "empty" && A && z, x = f.open ? "收起回复" : C > 0 ? "查看回复（" + $(C) + "）" : "查看回复", O = (Array.isArray(n.images) ? n.images : []).map((b) => ({ original: ce(b), resolved: re(b) })).filter((b) => b.original && b.resolved);
    return t(
      "div",
      { className: "zm-comment" + (o ? " is-reply" : ""), ref: h },
      r ? t(
        "button",
        {
          type: "button",
          className: "zm-comment-avatar-btn",
          title: "查看用户",
          "aria-label": "查看用户 " + n.author,
          onClick: j
        },
        t(He, { src: n.authorAvatar, name: n.author, size: o ? "sm" : "md" })
      ) : t(He, { src: n.authorAvatar, name: n.author, size: o ? "sm" : "md" }),
      t(
        "div",
        { className: "zm-comment-main" },
        t(
          "div",
          { className: "zm-comment-meta" },
          t(
            "button",
            {
              type: "button",
              className: "zm-comment-author",
              title: "查看用户",
              onClick: j
            },
            n.author
          ),
          n.replyTo ? t("span", { className: "zm-comment-replyto" }, "回复 @" + n.replyTo) : null,
          n.likes > 0 ? t("span", { className: "zm-comment-likes" }, "赞 " + $(n.likes)) : null
        ),
        E ? t("div", {
          className: "zm-comment-body",
          onClick: Ue,
          dangerouslySetInnerHTML: { __html: E }
        }) : null,
        O.length > 0 ? t(
          "div",
          { className: "zm-comment-images", onClick: Ue },
          O.map(
            (b) => t("img", {
              key: b.original,
              src: b.resolved,
              "data-zm-src": b.original,
              alt: "评论图片",
              loading: "lazy",
              referrerPolicy: "no-referrer",
              onError: (L) => {
                L.currentTarget.style.display = "none";
              }
            })
          )
        ) : null,
        p ? t(
          "button",
          {
            type: "button",
            className: "zm-reply-toggle",
            onClick: D
          },
          x
        ) : null,
        v
      )
    );
  }
  function un({ item: n, fontSize: r }) {
    const o = k(!0), l = k(!1), [a, h] = s({
      status: "idle",
      // idle | loading | ready | error
      items: [],
      hasMore: !1,
      nextOffset: 0,
      loadingMore: !1,
      error: "",
      needLogin: !1
    }), g = k(0), [y, f] = s(null), M = d(
      () => Nt(n && typeof n.contentHtml == "string" ? n.contentHtml : "", {
        resolveImage: re
      }),
      [n && typeof n.contentHtml == "string" ? n.contentHtml : ""]
    );
    m(() => (o.current = !0, () => {
      o.current = !1;
    }), []);
    const E = async () => {
      if (!(!n || l.current)) {
        l.current = !0, h((z) => Object.assign({}, z, { status: "loading", error: "", needLogin: !1 }));
        try {
          const z = await Xe(n.id, 0, n.kind);
          if (!o.current) return;
          if (z.ok) {
            const C = de(z.json).length, A = xe(z.json);
            h({
              status: "ready",
              items: A,
              hasMore: !Ce(z.json) && C > 0,
              nextOffset: C,
              loadingMore: !1,
              error: "",
              needLogin: !1
            });
          } else
            h({
              status: "error",
              items: [],
              hasMore: !1,
              nextOffset: 0,
              loadingMore: !1,
              error: z.message,
              needLogin: !!z.needLogin
            });
        } finally {
          l.current = !1;
        }
      }
    }, F = async () => {
      if (!n || l.current || a.loadingMore || !a.hasMore) return;
      const z = a.nextOffset;
      l.current = !0, h((C) => Object.assign({}, C, { loadingMore: !0, error: "" }));
      try {
        const C = await Xe(n.id, z, n.kind);
        if (!o.current) return;
        if (C.ok) {
          const A = de(C.json).length, p = xe(C.json), x = Ce(C.json) || A === 0;
          h((O) => {
            const b = new Set(O.items.map((I) => I.id)), L = p.filter((I) => !b.has(I.id));
            return Object.assign({}, O, {
              items: O.items.concat(L),
              hasMore: !x && L.length > 0,
              nextOffset: z + A,
              loadingMore: !1,
              error: "",
              needLogin: !1
            });
          });
        } else
          h(
            (A) => Object.assign({}, A, {
              loadingMore: !1,
              error: C.message,
              needLogin: !!C.needLogin
            })
          );
      } finally {
        l.current = !1;
      }
    }, U = (z) => {
      const C = {
        name: z && z.name || "用户",
        headline: z && z.headline || "",
        avatar: z && z.avatar || "",
        urlToken: z && z.urlToken || ""
      }, A = ++g.current;
      if (!C.urlToken) {
        f({ seed: C, status: "unavailable", profile: null, error: "" });
        return;
      }
      f({ seed: C, status: "loading", profile: null, error: "" }), Dt(C.urlToken).then((p) => {
        !o.current || A !== g.current || (p.ok ? f({ seed: C, status: "ready", profile: p.profile, error: "" }) : f({ seed: C, status: "error", profile: null, error: p.message }));
      });
    }, D = () => {
      g.current += 1, f(null);
    }, j = () => {
      y && y.seed && U(y.seed);
    };
    if (!n)
      return t(
        "div",
        { className: "zm-reader" },
        t(
          "div",
          { className: "zm-reader-bar" },
          t(
            "button",
            { type: "button", className: "zm-back-btn", onClick: Ke },
            "← 返回"
          )
        ),
        t("div", { className: "zm-state" }, "这篇文章已不在当前列表中")
      );
    let v;
    return a.status === "idle" ? v = t(
      "section",
      { className: "zm-comments" },
      n.comment > 0 ? t(
        "button",
        {
          type: "button",
          className: "zm-btn",
          onClick: () => {
            E();
          }
        },
        "查看评论（" + $(n.comment) + "）"
      ) : t("div", { className: "zm-comments-empty" }, "还没有评论")
    ) : a.status === "loading" ? v = t(
      "section",
      { className: "zm-comments" },
      t("div", { className: "zm-comments-hint" }, "评论加载中…")
    ) : a.status === "error" ? v = t(
      "section",
      { className: "zm-comments" },
      t("div", { className: "zm-comments-error" }, a.error),
      t(
        "div",
        { className: "zm-comments-actions" },
        t(
          "button",
          {
            type: "button",
            className: "zm-btn",
            onClick: () => {
              E();
            }
          },
          "重试"
        ),
        a.needLogin ? t(
          "button",
          {
            type: "button",
            className: "zm-btn zm-btn-primary",
            onClick: () => e.ui.openSettings("settings")
          },
          "去设置登录"
        ) : null
      )
    ) : v = t(
      "section",
      { className: "zm-comments" },
      t(
        "div",
        { className: "zm-comments-head" },
        "评论（已加载 " + a.items.length + (n.comment > 0 ? " / " + $(n.comment) : "") + "）"
      ),
      a.items.length === 0 ? t("div", { className: "zm-comments-empty" }, "还没有评论") : a.items.map(
        (z) => t(et, { key: z.id, comment: z, onOpenUser: U })
      ),
      a.error ? t("div", { className: "zm-comments-error" }, a.error) : null,
      a.items.length > 0 || a.hasMore ? t(
        "div",
        { className: "zm-comments-footer" },
        a.loadingMore ? t("span", { className: "zm-footer-text" }, "加载中…") : a.hasMore ? t(
          "button",
          {
            type: "button",
            className: "zm-link-btn",
            onClick: () => {
              F();
            }
          },
          a.error ? "点击重试" : "加载更多评论"
        ) : t("span", { className: "zm-footer-text" }, "没有更多评论了")
      ) : null
    ), t(
      "div",
      { className: "zm-reader" },
      t(
        "div",
        { className: "zm-reader-bar" },
        t(
          "button",
          { type: "button", className: "zm-back-btn", onClick: Ke },
          "← 返回"
        ),
        t("span", { className: "zm-reader-bar-title" }, n.questionTitle)
      ),
      t(
        "div",
        { className: "zm-reader-scroll" },
        t("h1", { className: "zm-reader-title" }, n.questionTitle),
        t(
          "div",
          { className: "zm-reader-meta" },
          t(
            "span",
            { className: "zm-reader-author", title: n.headline || n.author },
            n.author
          ),
          t("span", null, "赞同 " + $(n.voteup)),
          t("span", null, "评论 " + $(n.comment)),
          n.createdAt ? t(
            "span",
            { className: "zm-reader-time", title: dt(n.createdAt) },
            "发布于 " + qe(n.createdAt)
          ) : null,
          n.updatedAt && (!n.createdAt || n.updatedAt - n.createdAt > 60) ? t(
            "span",
            { className: "zm-reader-time", title: dt(n.updatedAt) },
            "编辑于 " + qe(n.updatedAt)
          ) : null
        ),
        M ? t("div", {
          className: "zm-article-body",
          style: { fontSize: String(r || Q.fontSize) + "px" },
          onClick: Ue,
          dangerouslySetInnerHTML: { __html: M }
        }) : t("div", { className: "zm-state" }, "正文暂时无法解析，请返回列表重试"),
        t("div", { className: "zm-reader-end" }, "— 完 —"),
        v
      ),
      y ? t(cn, { card: y, onClose: D, onRetry: j }) : null
    );
  }
  function mn() {
    const n = fe(), [r, o] = s(""), [l, a] = s(!1), [h, g] = s(null), [y, f] = s(Q.stealthTitle), [M, E] = s(""), [F, U] = s(""), [D, j] = s(""), v = k(!1);
    m(() => {
      !n.hydrated || v.current || (v.current = !0, f(c.settings.stealthTitle || Q.stealthTitle));
    }, [n.hydrated]);
    const z = !!(c.auth && c.auth.cookie);
    let C;
    z ? c.auth.userName ? C = "已登录：" + c.auth.userName : C = "已登录" : C = "未登录 · 当前为匿名推荐";
    const A = async () => {
      const u = r.trim();
      if (!u) {
        g({ kind: "error", text: "请先粘贴浏览器里的 Cookie" });
        return;
      }
      if (!l) {
        a(!0), g(null);
        try {
          const S = await Zt(u);
          S.ok ? (o(""), g({ kind: "ok", text: "登录有效：" + S.name + "，已切换为账号推荐" })) : g({ kind: "error", text: S.message });
        } catch (S) {
          g({ kind: "error", text: S && S.message || "测试登录失败" });
        } finally {
          a(!1);
        }
      }
    }, p = async () => {
      if (!l) {
        a(!0), g(null);
        try {
          await Kt(), o(""), g({ kind: "info", text: "已退出登录，当前为匿名推荐" });
        } catch (u) {
          g({ kind: "error", text: u && u.message || "退出登录失败" });
        } finally {
          a(!1);
        }
      }
    }, x = () => {
      ae({ stealthTitle: y }), f(c.settings.stealthTitle), E("已保存");
    }, O = async () => {
      await $t(), U("已清空推荐缓存和已读记录");
    }, b = (u) => {
      ae({ filterAds: u }), Qt();
    }, L = (u) => {
      ae({
        ball: {
          rx: c.settings.ball.rx,
          ry: c.settings.ball.ry,
          dock: c.settings.ball.dock,
          dockMode: be(u)
        }
      });
    }, I = (u) => {
      j(""), ae({ ballStyle: Object.assign({}, c.settings.ballStyle, u) });
    }, W = () => {
      ae({ ballStyle: Object.assign({}, te) }), j("已恢复默认外观");
    };
    return t(
      "div",
      { className: "zm-settings" },
      t(
        "section",
        { className: "zm-set-section" },
        t("h3", { className: "zm-set-title" }, "知乎登录（账号推荐）"),
        t(
          "p",
          { className: "zm-set-desc" },
          "插件没有内置浏览器，登录需要在浏览器里完成：先在浏览器登录 zhihu.com，按 F12 打开开发者工具 → Network（网络）→ 点任意一条 zhihu.com 请求 → 复制请求头里 Cookie 的整串内容，粘到下面。登录后推荐会按你的账号兴趣生成；不填或失效时自动使用匿名推荐。"
        ),
        t(
          "p",
          { className: "zm-set-warn" },
          "Cookie 等同账号凭据，仅保存在本次运行的内存中（不写入插件存储，退出插件或重启后自动失效），且只发送给 api.zhihu.com；公用电脑请用完点「退出登录」清除。"
        ),
        t(
          "div",
          { className: "zm-set-row" },
          t("input", {
            type: "password",
            className: "zm-input",
            value: r,
            placeholder: "粘贴 Cookie（至少包含 z_c0）",
            autoComplete: "off",
            spellCheck: !1,
            onChange: (u) => o(u.target.value)
          })
        ),
        t(
          "div",
          { className: "zm-set-row zm-set-actions" },
          t(
            "button",
            {
              type: "button",
              className: "zm-btn zm-btn-primary",
              disabled: l,
              onClick: () => {
                A();
              }
            },
            l ? "测试中…" : "保存并测试"
          ),
          t(
            "button",
            {
              type: "button",
              className: "zm-btn",
              disabled: l || !z,
              onClick: () => {
                p();
              }
            },
            "退出登录"
          )
        ),
        t(
          "div",
          { className: "zm-set-status" },
          t("span", { className: "zm-set-status-dot" + (z ? " is-on" : "") }),
          t("span", null, C)
        ),
        h ? t(
          "div",
          {
            className: "zm-set-msg" + (h.kind === "error" ? " is-error" : h.kind === "ok" ? " is-ok" : "")
          },
          h.text
        ) : null
      ),
      t(
        "section",
        { className: "zm-set-section" },
        t("h3", { className: "zm-set-title" }, "阅读"),
        t(
          "div",
          { className: "zm-set-row zm-set-inline" },
          t("label", { className: "zm-set-label", htmlFor: "zm-font-size" }, "正文字号"),
          t(
            "select",
            {
              id: "zm-font-size",
              className: "zm-select",
              value: String(c.settings.fontSize),
              onChange: (u) => ae({ fontSize: Number(u.target.value) })
            },
            xt.map((u) => t("option", { key: u, value: String(u) }, u + " px"))
          )
        )
      ),
      t(
        "section",
        { className: "zm-set-section" },
        t("h3", { className: "zm-set-title" }, "悬浮球外观"),
        t(
          "p",
          { className: "zm-set-desc" },
          "改完立即生效并自动保存；强调色用于边缘流光、外发光和球体淡光。"
        ),
        t(
          "div",
          { className: "zm-set-row zm-set-inline" },
          t("span", { className: "zm-set-label" }, "强调色"),
          t("input", {
            type: "color",
            className: "zm-color-input",
            value: c.settings.ballStyle.accent,
            title: "自定义强调色",
            "aria-label": "自定义强调色",
            onChange: (u) => I({ accent: u.target.value })
          }),
          t(
            "div",
            { className: "zm-swatches" },
            Sn.map(
              (u) => t(
                "button",
                {
                  key: u.hex,
                  type: "button",
                  className: "zm-swatch" + (c.settings.ballStyle.accent === u.hex ? " is-active" : ""),
                  style: { background: u.hex },
                  title: R(u.label) + " " + u.hex,
                  "aria-label": R(u.label),
                  "aria-pressed": c.settings.ballStyle.accent === u.hex ? "true" : "false",
                  onClick: () => I({ accent: u.hex })
                }
              )
            )
          )
        ),
        t(
          "div",
          { className: "zm-set-row zm-set-inline" },
          t("label", { className: "zm-set-label", htmlFor: "zm-ball-ring" }, "边缘流光"),
          t(
            "select",
            {
              id: "zm-ball-ring",
              className: "zm-select",
              value: c.settings.ballStyle.ring,
              onChange: (u) => I({ ring: u.target.value })
            },
            [
              ["off", "关闭"],
              ["slow", "慢速"],
              ["normal", "中速"],
              ["fast", "快速"]
            ].map((u) => t("option", { key: u[0], value: u[0] }, u[1]))
          ),
          t("label", { className: "zm-set-label", htmlFor: "zm-ball-glow" }, "外发光"),
          t(
            "select",
            {
              id: "zm-ball-glow",
              className: "zm-select",
              value: c.settings.ballStyle.glow,
              onChange: (u) => I({ glow: u.target.value })
            },
            [
              ["off", "关闭"],
              ["low", "弱"],
              ["medium", "中"],
              ["high", "强"]
            ].map((u) => t("option", { key: u[0], value: u[0] }, u[1]))
          )
        ),
        t(
          "div",
          { className: "zm-set-row zm-set-inline" },
          t("label", { className: "zm-set-label", htmlFor: "zm-ball-shadow" }, "阴影"),
          t(
            "select",
            {
              id: "zm-ball-shadow",
              className: "zm-select",
              value: c.settings.ballStyle.shadow,
              onChange: (u) => I({ shadow: u.target.value })
            },
            [
              ["off", "无"],
              ["low", "轻"],
              ["medium", "中"],
              ["high", "重"]
            ].map((u) => t("option", { key: u[0], value: u[0] }, u[1]))
          ),
          t("label", { className: "zm-set-label", htmlFor: "zm-ball-size" }, "尺寸"),
          t(
            "select",
            {
              id: "zm-ball-size",
              className: "zm-select",
              value: String(c.settings.ballStyle.size),
              onChange: (u) => I({ size: Number(u.target.value) })
            },
            [
              [30, "小 30px"],
              [34, "标准 34px"],
              [38, "大 38px"],
              [44, "特大 44px"]
            ].map((u) => t("option", { key: u[0], value: String(u[0]) }, u[1]))
          )
        ),
        t(
          "div",
          { className: "zm-set-row zm-set-inline" },
          t("label", { className: "zm-set-label", htmlFor: "zm-ball-opacity" }, "不透明度"),
          t("input", {
            id: "zm-ball-opacity",
            type: "range",
            className: "zm-range",
            min: 40,
            max: 100,
            step: 1,
            value: c.settings.ballStyle.opacity,
            "aria-valuetext": c.settings.ballStyle.opacity + "%",
            onChange: (u) => I({ opacity: Number(u.target.value) })
          }),
          t("span", { className: "zm-set-inline-msg" }, c.settings.ballStyle.opacity + "%"),
          t("button", { type: "button", className: "zm-btn", onClick: W }, "恢复默认外观"),
          D ? t("span", { className: "zm-set-inline-msg" }, D) : null
        ),
        t(
          "div",
          { className: "zm-set-row zm-set-inline" },
          t("label", { className: "zm-set-label", htmlFor: "zm-ball-dock" }, "靠边收缩"),
          t(
            "select",
            {
              id: "zm-ball-dock",
              className: "zm-select",
              value: be(c.settings.ball.dockMode),
              onChange: (u) => L(u.target.value)
            },
            [
              ["none", "不收起"],
              ["half", "半隐"],
              ["bar", "全收（边缘竖条）"]
            ].map((u) => t("option", { key: u[0], value: u[0] }, u[1]))
          ),
          t("span", { className: "zm-set-inline-msg" }, "拖到屏幕左/右边缘松手时生效")
        )
      ),
      t(
        "section",
        { className: "zm-set-section" },
        t("h3", { className: "zm-set-title" }, "通用"),
        t(
          "div",
          { className: "zm-set-row zm-set-inline" },
          t(
            "label",
            { className: "zm-set-check", htmlFor: "zm-filter-ads" },
            t("input", {
              id: "zm-filter-ads",
              type: "checkbox",
              checked: c.settings.filterAds !== !1,
              onChange: (u) => b(u.target.checked)
            }),
            t("span", null, "过滤广告推文")
          ),
          t("span", { className: "zm-set-inline-msg" }, "关闭后刷新推荐可看到推广卡片")
        ),
        t(
          "div",
          { className: "zm-set-row zm-set-inline" },
          t("label", { className: "zm-set-label", htmlFor: "zm-stealth-title" }, "悬浮窗标题"),
          t("input", {
            id: "zm-stealth-title",
            type: "text",
            className: "zm-input zm-input-sm",
            value: y,
            maxLength: 20,
            placeholder: Q.stealthTitle,
            onChange: (u) => {
              f(u.target.value), E("");
            }
          }),
          t(
            "button",
            {
              type: "button",
              className: "zm-btn",
              onClick: x
            },
            "保存"
          ),
          M ? t("span", { className: "zm-set-inline-msg" }, M) : null
        ),
        t(
          "div",
          { className: "zm-set-row zm-set-actions" },
          t(
            "button",
            {
              type: "button",
              className: "zm-btn",
              onClick: () => {
                O();
              }
            },
            "清空缓存"
          ),
          F ? t("span", { className: "zm-set-inline-msg" }, F) : null
        )
      )
    );
  }
  return e.ui.registerOverlay({ key: "widget", component: rn }), e.ui.registerSettingsSection({
    key: "settings",
    label: () => R("带薪知乎"),
    component: mn
  }), e.ui.registerCommand({
    key: "toggle",
    title: () => R("工作笔记：显示/隐藏"),
    keywords: () => ["工作笔记", "摸鱼", "知乎", "推荐", "zhihu", "moyu"],
    run: Yt
  }), e.ui.registerCommand({
    key: "refresh",
    title: () => R("工作笔记：刷新推荐"),
    keywords: () => ["工作笔记", "摸鱼", "知乎", "推荐", "刷新", "zhihu", "moyu"],
    run: () => {
      c.open || Oe(), Pe().then(() => {
        me();
      });
    }
  }), Pe(), () => {
    oe += 1, X += 1, c.auth = null, ee !== null && (clearTimeout(ee), ee = null), c.hydrated && c.items.length > 0 && he(), J.clear();
  };
}
export {
  Xn as default
};
