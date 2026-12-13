# 原创树叶信件 Demo 实现规格

> 本文件只定义产品流程、交互目标与验收口径；不包含目标站点的代码、文案、图片、音频或受版权保护素材。

## 目标

做一个可直接 `npm install && npm run dev`、可 `npm run build` 的纯前端原创作品。用户从一片飘落的叶子进入，选择叶形/信纸，填写收信人、寄信人和正文，预览并生成可分享链接；他人打开链接后看到树叶展开、信件显现。

## 必须覆盖的流程

1. 首屏：柔和秋意背景、持续飘落的原创 SVG 叶片、标题与主行动按钮；移动端和桌面端均可用。
2. 选叶：至少 5 种原创叶形/配色，可切换；选择后中央卡片有轻微 3D 倾斜、翻页或展开反馈。
3. 写信：支持收信人、寄信人、正文；正文有字数限制和剩余字数提示；可选择本地照片作为附件预览（不上传、不持久化到服务器）。
4. 预览/寄出：卡片正面到背面的翻转动效；校验必填内容；生成 URL hash 分享链接，支持复制和原生分享。
5. 收信：打开分享链接时播放叶片聚拢/展开动画，随后显示信件；链接损坏或数据缺失时显示可恢复的空状态。
6. 本地演示额度：用 `localStorage` 记录“已寄出次数”，仅作为前端演示，不冒充真实服务端限制。
7. 示例信件：内置 3 封可替换的信件数据，支持从数据文件或 URL hash 读取。
8. 可访问性：按钮有可识别名称、键盘可操作、焦点可见；尊重 `prefers-reduced-motion`。
9. 响应式：360px 宽度不溢出，桌面端卡片与工具区布局合理；使用安全区变量。

## 技术约束

- Vite + React，优先使用原生 CSS/CSS 变量与内联 SVG；不引入 Three.js 等重型 3D 依赖，除非实现者确认收益并完成构建验证。
- 不复制目标站的中文文案、字体文件、PNG/JPG、音频、接口实现或混淆代码。
- 分享数据使用 URL-safe Base64 编码到 hash；明确标注这是“可编码/可篡改的前端演示”，不是加密通信。
- 不部署到任何外部域名，不调用真实后端、Cloudflare Turnstile、支付或用户上传服务。
- 所有视觉素材由 CSS、SVG 或运行时 Canvas 生成；如使用外部字体，必须是开源可分发字体并在 README 说明。

## 建议文件结构

```text
tree-letters-folio/
  index.html
  package.json
  vite.config.js
  README.md
  docs/
    IMPLEMENTATION_SPEC.md
    FLOW-BREAKDOWN.md
  src/
    main.jsx
    App.jsx
    styles.css
    data/letters.js
    lib/share.js
    components/LeafField.jsx
    components/LetterCard.jsx
    components/Composer.jsx
    components/SharedLetter.jsx
```

## 验收

- `npm install` 与 `npm run build` 成功。
- 本地预览可打开，首屏、选叶、填写、预览、复制链接、打开链接、损坏链接状态均可走通。
- 浏览器控制台无未捕获错误；网络面板不应出现目标站域名请求。
- 移动端 360px 宽度无横向滚动。
- README 写明运行、构建、预览、替换信件数据、部署到静态托管的方法和限制。
