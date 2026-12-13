# 树叶藏信（tree-letters-folio）

原创纯前端「落叶信件」Demo：从飘落的叶片进入，选择叶形、填写收信人 / 寄信人 / 正文，预览翻面后生成 URL hash 分享链接；他人打开链接时卡片自动展开显示信件。全部视觉素材由内联 SVG 与 CSS 生成，不加载外部图片、音频或字体，不调用任何后端服务。

## 技术栈

- Vite 5 + React 18（函数组件 + Hooks）
- 原生 CSS / CSS 变量，内联 SVG 绘制五种叶片
- URL-safe Base64 + JSON 编码信件到 `location.hash`
- `localStorage` 仅记录前端演示寄出次数

## 目录结构

```text
tree-letters-folio/
  index.html                  # 入口 HTML
  package.json
  vite.config.js
  README.md
  docs/
    IMPLEMENTATION_SPEC.md    # 实现规格（本任务依据）
    FLOW-BREAKDOWN.md         # 流程拆解
    DEPLOYMENT.md             # 静态部署与后续服务端化说明
  scripts/
    test-share.mjs             # 编码 / 解码 / 损坏容错 / 额度纯函数测试
  src/
    main.jsx                   # React 挂载入口
    App.jsx                    # 视图状态机：首屏 / 写信 / 预览 / 收信
    styles.css                 # 全局样式、响应式、reduced-motion
    data/letters.js            # 叶片定义与内置示例信件（可替换）
    lib/share.js               # 编码解码、校验、hash 解析、额度
    components/
      LeafField.jsx            # 飘落叶片背景
      LeafSvg.jsx              # 内联 SVG 叶片形状
      LetterCard.jsx           # 3D 倾斜 + 正反面翻转卡片
      Composer.jsx             # 选叶、表单、字数限制、本地照片预览
      SharedLetter.jsx         # 收信视图 / 损坏链接空状态
```

## 本地运行

要求 Node.js 18+（开发环境实测 Node 22 / npm 10）。

```bash
npm install
npm run dev
```

浏览器打开终端提示的地址（默认 `http://127.0.0.1:5173/`）。

## 构建与本地预览

```bash
npm run build      # 输出到 dist/
npm run preview    # 在 http://127.0.0.1:4173/ 预览生产构建
```

## 运行测试

```bash
npm run test
```

覆盖：编码 / 解码往返一致、URL-safe 字符集、hash 片段提取、损坏 Base64 / JSON 容错、版本与空信件校验、超长字段截断、localStorage 额度上限，以及初始路由、hashchange 和寄出后停留写信视图的路由判定。

## 替换内置示例信件

编辑 `src/data/letters.js` 中的 `SAMPLE_LETTERS`，字段结构：

```js
{
  v: 1,                 // 数据版本，固定为 1
  to: '收信人',
  from: '寄信人署名',
  leaf: 'ginkgo',       // 对应 LEAF_TYPES 中的 id
  body: '正文，上限 240 字',
  createdAt: 1734000000000
}
```

可选叶片 id：`maple`（丹枫）、`oak`（橡叶）、`birch`（桦叶）、`willow`（柳叶）、`ginkgo`（银杏）。新增叶片时在同一文件的 `LEAF_TYPES` 中补充定义，并在 `src/components/LeafSvg.jsx` 的 `SHAPE_PATHS` 中添加 SVG 路径即可。

## 静态部署

本项目为纯静态站点，构建产物全部位于 `dist/`，可上传到任意静态托管（对象存储、GitHub Pages、Nginx 静态目录等）。分享路由依赖 URL hash（`#letter=...`），服务器无需配置历史路由重写。注意 `vite.config.js` 使用 `base: './'`，产物可放在子目录访问。

仓库已包含 GitHub Actions 工作流 `.github/workflows/deploy.yml`。首次使用时，在 GitHub 仓库 **Settings → Pages → Source** 选择 **GitHub Actions**；推送到 `main` 后会自动构建并部署。

## 限制与说明（务必阅读）

- **分享编码不是加密**：链接中的信件使用 URL-safe Base64 编码 + JSON，任何人拿到链接都可以解码、修改文字后重新编码；本项目不提供隐私保护、鉴权或服务端存储。
- **无后端、无上传**：代码中没有 `fetch` / XHR / WebSocket 等网络请求；选择的本地照片仅在当前页面用 `FileReader` 预览，不会上传，也不进入分享链接。
- **演示额度仅存在浏览器本地**：`localStorage` 记录已寄出次数（默认上限 5 封），清除站点数据即重置，不代表真实服务配额。
- 链接过长时，浏览器对 hash / URL 长度有限制；正文已限制 240 字，不向链接内嵌入图片。
- 内置中文文案与叶片造型均为本 Demo 原创，未复制任何第三方站点的代码、文案、图片、音频或字体。
- 可访问性：按钮具备可识别名称、支持键盘操作、焦点可见；全局响应式（含 360px 窄屏）；遵循 `prefers-reduced-motion`，减弱动效时关闭落叶与翻转动画。
