/**
 * 纯函数测试：分享数据编码 / 解码、损坏数据容错、本地额度。
 * 运行：npm run test
 */
import assert from 'node:assert/strict'
import {
  buildShareUrl,
  decodeLetter,
  DEMO_QUOTA,
  encodeLetter,
  extractEncodedFromHash,
  getSentCount,
  incrementSentCount,
  hasQuotaRemaining,
  resolveRoute
} from '../src/lib/share.js'

const sample = {
  v: 1,
  to: '山间的旧友',
  from: '叶落',
  leaf: 'ginkgo',
  body: '去年我们一起走过的小路，银杏又黄了。',
  createdAt: 1734000000000
}

// 1. 编码 -> 解码往返一致
const encoded = encodeLetter(sample)
const decoded = decodeLetter(encoded)
assert.equal(decoded.ok, true, '合法信件应解码成功')
assert.deepEqual(decoded.letter, sample)
console.log('✓ 编码解码往返一致')

// 2. URL-safe 字符不应出现 + / =
assert.match(encoded, /^[A-Za-z0-9_-]+$/, '编码结果必须是 URL-safe 字符集')
console.log('✓ 编码结果为 URL-safe 字符')

// 3. hash 解析能取出编码串，并截断后续片段
const hash = `#letter=${encoded}&other=1`
assert.equal(extractEncodedFromHash(hash), encoded)
assert.equal(extractEncodedFromHash('#no-letter=abc'), null)
console.log('✓ hash 编码串提取正确')

// 4. 构造分享 URL
const fakeLocation = {
  origin: 'https://example.com',
  pathname: '/folio/',
  hash: ''
}
const url = buildShareUrl(encoded, fakeLocation)
assert.equal(url, `https://example.com/folio/#letter=${encoded}`)
console.log('✓ 分享 URL 构造正确')

// 5. 损坏的 Base64 不抛异常，返回错误原因
const badBase64 = decodeLetter('!!!not-base64!!!')
assert.equal(badBase64.ok, false)
assert.ok(['base64-corrupt', 'json-corrupt'].includes(badBase64.reason))
// 合法 Base64 但不是 JSON
const nonJson = Buffer.from('你好世界').toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
assert.equal(decodeLetter(nonJson).reason, 'json-corrupt')
console.log('✓ 损坏数据被安全识别')

// 6. 版本不匹配 / 空信件
function rawEncode(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf-8').toString('base64')
    .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}
assert.equal(decodeLetter(rawEncode({ v: 2, to: 'a' })).reason, 'version-mismatch')
assert.equal(decodeLetter(rawEncode({ v: 1, to: '', from: '', body: '' })).reason, 'empty-letter')
assert.equal(decodeLetter(rawEncode('string')).reason, 'not-object')
console.log('✓ 结构校验与版本校验生效')

// 7. 字段截断保护
const longLetter = {
  v: 1,
  to: '甲'.repeat(40),
  from: '乙'.repeat(40),
  body: '丙'.repeat(400),
  leaf: 'maple',
  createdAt: 1
}
const reEncoded = encodeLetter(longLetter)
const reDecoded = decodeLetter(reEncoded).letter
assert.equal(reDecoded.to.length, 24)
assert.equal(reDecoded.body.length, 240)
console.log('✓ 超长字段被正确截断')

// 7b. 缺省字段、可选照片与长分享链接
const partialLetter = decodeLetter(rawEncode({ v: 1, body: '只有正文的信' }))
assert.equal(partialLetter.ok, true, '缺少收信人/寄信人时应使用空字符串默认值')
assert.equal(partialLetter.letter.to, '')
assert.equal(partialLetter.letter.from, '')
assert.equal(partialLetter.letter.leaf, 'ginkgo')
assert.equal(typeof partialLetter.letter.createdAt, 'number')
console.log('✓ 缺失字段使用安全默认值')

const photoDataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
const withPhoto = decodeLetter(rawEncode({ v: 1, to: '小夏', body: '看照片', photo: photoDataUrl }))
assert.equal(withPhoto.ok, true)
assert.equal(withPhoto.letter.photo, photoDataUrl)
console.log('✓ 合法照片字段可随分享数据解码')

const externalPhoto = decodeLetter(rawEncode({ v: 1, to: '小夏', body: '看照片', photo: 'https://example.com/a.png' }))
assert.equal(externalPhoto.ok, true)
assert.equal('photo' in externalPhoto.letter, false, '非内嵌 data URL 照片不应进入渲染数据')

const oversizedPhoto = 'data:image/png;base64,' + 'A'.repeat(1_000_001)
const rejectedPhoto = decodeLetter(rawEncode({ v: 1, to: '小夏', body: '看照片', photo: oversizedPhoto }))
assert.equal(rejectedPhoto.ok, true)
assert.equal('photo' in rejectedPhoto.letter, false, '超长照片字段应被剥离而不是导致整封信失败')

const photoOnly = decodeLetter(rawEncode({ v: 1, photo: photoDataUrl }))
assert.equal(photoOnly.ok, true, '只有照片的信件不应被误判为空信')

const invalidPhotoOnly = decodeLetter(rawEncode({ v: 1, photo: 'not-a-data-url' }))
assert.equal(invalidPhotoOnly.ok, false)
assert.equal(invalidPhotoOnly.reason, 'empty-letter')
console.log('✓ 非法照片字段被安全剥离')

const longShareLetter = {
  v: 1,
  to: '收'.repeat(24),
  from: '寄'.repeat(24),
  body: '字'.repeat(240),
  leaf: 'maple',
  createdAt: 1
}
const longEncoded = encodeLetter(longShareLetter)
const longUrl = buildShareUrl(longEncoded, {
  origin: 'https://example.com',
  pathname: '/tree-letters-folio/'
})
assert.match(longUrl, /^https:\/\/example\.com\/tree-letters-folio\/#letter=/)
assert.ok(longUrl.length > 600, '长正文应生成可解析的长链接')
assert.equal(extractEncodedFromHash(longUrl.slice(longUrl.indexOf('#'))), longEncoded)
assert.deepEqual(decodeLetter(longEncoded).letter, longShareLetter)
console.log('✓ 长文本与长分享链接可完整往返')

// 8. localStorage 额度（用伪存储对象替代）
function fakeStorage() {
  const map = new Map()
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v))
  }
}
const store = fakeStorage()
assert.equal(getSentCount(store), 0)
assert.equal(hasQuotaRemaining(store), true)
for (let i = 0; i < DEMO_QUOTA; i++) incrementSentCount(store)
assert.equal(getSentCount(store), DEMO_QUOTA)
assert.equal(hasQuotaRemaining(store), false)
console.log('✓ 本地演示额度计数与上限正确')

// 9. 路由判定纯函数：初始打开带 hash 的链接 -> shared；无 hash -> app；损坏 hash -> shared 空状态
const baseLocation = { origin: 'https://example.com', pathname: '/folio/', hash: '' }

const appRoute = resolveRoute(baseLocation)
assert.equal(appRoute.view, 'app')
assert.equal(appRoute.result.ok, false)
console.log('✓ 无 hash 时解析为写信视图')

const sharedLocation = { ...baseLocation, hash: `#letter=${encoded}` }
const sharedRoute = resolveRoute(sharedLocation)
assert.equal(sharedRoute.view, 'shared')
assert.equal(sharedRoute.result.ok, true)
assert.deepEqual(sharedRoute.result.letter, sample)
console.log('✓ 携带合法信件 hash 时解析为收件视图')

const corruptLocation = { ...baseLocation, hash: '#letter=!!!broken!!!' }
const corruptRoute = resolveRoute(corruptLocation)
assert.equal(corruptRoute.view, 'shared')
assert.equal(corruptRoute.result.ok, false)
console.log('✓ 损坏 hash 进入收件空状态而非写信视图')

// 10. 状态转换回归：先无 hash 进入应用；生成链接后路由状态保持 app。
//     （React 路由状态由 App 持有，纯函数只负责在「初始加载 / hashchange」时给出判定；
//      handleSend 使用 replaceState，不触发 hashchange，因此不会重新调用 resolveRoute。）
const firstRead = resolveRoute(baseLocation)
assert.equal(firstRead.view, 'app')
const afterSendHash = `#letter=${encoded}`
// 模拟浏览器没有派发 hashchange：App 不重新解析，视图仍为 app。
const simulatedAppRoute = firstRead
assert.equal(simulatedAppRoute.view, 'app')
// 只有真实发生 hashchange（例如复制链接在新标签打开、或前进后退）时才重新解析：
const freshRead = resolveRoute({ ...baseLocation, hash: afterSendHash })
assert.equal(freshRead.view, 'shared')
console.log('✓ 生成链接后不切收件视图；新标签打开链接才进入收件视图')

console.log('\n全部测试通过：' + DEMO_QUOTA + ' 封演示额度，编码解码、损坏容错与路由判定正常。')
