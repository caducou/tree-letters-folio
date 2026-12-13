/**
 * 移动端布局回归：静态检查关键 CSS 约束。
 * 真实视口表现由浏览器人工/自动化验证；这里防止卡片宽度循环解析、
 * 分享输入框被按钮挤压等问题再次回退。
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

const cssPath = fileURLToPath(new URL('../src/styles.css', import.meta.url))
const css = readFileSync(cssPath, 'utf8').replace(/\s+/g, ' ')

assert.match(
  css,
  /\.card-stage \{ width: 100%; max-width: 380px; margin: 0 auto;/,
  '卡片舞台必须有确定宽度，避免 flex 收缩为 0'
)
assert.match(
  css,
  /\.card-tilt \{ width: 100%; max-width: 380px;/,
  '3D 倾斜包裹层也必须有确定宽度，否则内层百分比宽度会塌缩'
)
assert.match(
  css,
  /\.received \{ width: 100%; min-height: 100dvh;/,
  '收信页必须占满宽度并允许内容滚动'
)
assert.match(
  css,
  /\.share-panel__url input \{ flex: 1 1 0; width: 100%; min-width: 0;[\s\S]*?white-space: nowrap; overflow-x: auto;/,
  '分享输入框必须可收缩并横向滚动长链接'
)

const mobileBlock = css.slice(css.indexOf('@media (max-width: 560px)'))
assert.ok(mobileBlock.includes('@media (max-width: 560px)'), '应存在手机宽度媒体查询')
assert.match(
  mobileBlock,
  /\.share-panel__url \{ display: grid; grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);/,
  '手机端分享操作应使用两列网格'
)
assert.match(
  mobileBlock,
  /\.share-panel__url input \{ grid-column: 1 \/ -1; width: 100%;/,
  '手机端链接输入框应独占整行'
)
assert.match(
  mobileBlock,
  /\.share-panel__url \.btn \{ width: 100%; min-width: 0;[\s\S]*?white-space: nowrap;/,
  '手机端按钮不应被长链接挤压或换行溢出'
)

console.log('✓ 分享卡片与移动端链接面板的关键布局约束存在')
console.log('\n布局回归测试全部通过。')
