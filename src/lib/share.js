/**
 * 分享数据编码 / 解码（纯函数，浏览器与 Node 测试环境通用）。
 *
 * 重要说明：这里使用的是 URL-safe Base64 + JSON，只是「便于在链接里携带」的编码，
 * 不是加密。任何人拿到链接都可以解码、修改其中的文字后重新编码。本项目是纯前端演示，
 * 不接入后端、不做鉴权、不保证隐私。
 */

export const SCHEMA_VERSION = 1
export const MAX_BODY_LENGTH = 240
export const MAX_NAME_LENGTH = 24
export const MAX_PHOTO_LENGTH = 1_000_000
export const SHARE_PREFIX = 'letter='
const PHOTO_DATA_URL_PATTERN = /^data:image\/(?:png|jpe?g|gif|webp);base64,[A-Za-z0-9+/=]+$/i

/** 合法字段与基础类型校验，防止脏数据渲染出未预期结构。 */
export function validateLetter(input) {
  if (!input || typeof input !== 'object') {
    return { ok: false, reason: 'not-object' }
  }
  if (input.v !== SCHEMA_VERSION) {
    return { ok: false, reason: 'version-mismatch' }
  }
  const to = typeof input.to === 'string' ? input.to : ''
  const from = typeof input.from === 'string' ? input.from : ''
  const body = typeof input.body === 'string' ? input.body : ''
  const leaf = typeof input.leaf === 'string' ? input.leaf : 'ginkgo'
  const createdAt = Number.isFinite(input.createdAt) ? input.createdAt : Date.now()
  const photo =
    typeof input.photo === 'string' &&
    input.photo.length <= MAX_PHOTO_LENGTH &&
    PHOTO_DATA_URL_PATTERN.test(input.photo)
      ? input.photo
      : undefined

  if (!to.trim() && !from.trim() && !body.trim() && !photo) {
    return { ok: false, reason: 'empty-letter' }
  }

  const letter = {
    v: SCHEMA_VERSION,
    to: to.slice(0, MAX_NAME_LENGTH),
    from: from.slice(0, MAX_NAME_LENGTH),
    body: body.slice(0, MAX_BODY_LENGTH),
    leaf,
    createdAt
  }
  if (photo) letter.photo = photo
  return { ok: true, letter }
}

/* ---------- 跨环境 Base64（UTF-8 安全） ---------- */

function utf8ToBytes(text) {
  if (typeof TextEncoder !== 'undefined') {
    return new Uint8Array(new TextEncoder().encode(text))
  }
  // Node 测试兜底
  return Uint8Array.from(Buffer.from(text, 'utf-8'))
}

function bytesToBase64(bytes) {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64')
  }
  let binary = ''
  bytes.forEach((b) => {
    binary += String.fromCharCode(b)
  })
  return window.btoa(binary)
}

function base64ToBytes(b64) {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(b64, 'base64'))
  }
  const binary = window.atob(b64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
  return bytes
}

function bytesToUtf8(bytes) {
  if (typeof TextDecoder !== 'undefined') {
    return new TextDecoder('utf-8').decode(bytes)
  }
  return Buffer.from(bytes).toString('utf-8')
}

/** 标准 Base64 -> URL-safe，并去掉尾部填充 `=`。 */
function toUrlSafe(base64) {
  return base64.replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

/** URL-safe -> 标准 Base64，补回填充。 */
function fromUrlSafe(safe) {
  let b64 = safe.replace(/-/g, '+').replace(/_/g, '/')
  const pad = b64.length % 4
  if (pad) b64 += '='.repeat(4 - pad)
  return b64
}

/** 将信件对象编码为 URL-safe Base64 字符串。 */
export function encodeLetter(letter) {
  const check = validateLetter(letter)
  if (!check.ok) {
    throw new Error(`无法编码信件：${check.reason}`)
  }
  const json = JSON.stringify(check.letter)
  return toUrlSafe(bytesToBase64(utf8ToBytes(json)))
}

/** 将 URL-safe Base64 字符串解码为信件；失败时返回 `{ ok:false, reason }`，不抛异常。 */
export function decodeLetter(encoded) {
  if (typeof encoded !== 'string' || encoded.length === 0) {
    return { ok: false, reason: 'empty-input' }
  }
  let raw
  try {
    raw = bytesToUtf8(base64ToBytes(fromUrlSafe(encoded.trim())))
  } catch {
    return { ok: false, reason: 'base64-corrupt' }
  }
  let parsed
  try {
    parsed = JSON.parse(raw)
  } catch {
    return { ok: false, reason: 'json-corrupt' }
  }
  return validateLetter(parsed)
}

/** 从完整 URL / hash 文本中取出编码串；不存在时返回 null。 */
export function extractEncodedFromHash(hash) {
  if (typeof hash !== 'string') return null
  const segments = hash.replace(/^#/, '').split('&')
  for (const segment of segments) {
    if (segment.startsWith(SHARE_PREFIX)) {
      const tail = segment.slice(SHARE_PREFIX.length)
      return tail.length ? tail : null
    }
  }
  return null
}

/** 根据编码串拼出可分享的绝对 URL（浏览器环境使用）。 */
export function buildShareUrl(encoded, location) {
  const loc = location || (typeof window !== 'undefined' ? window.location : null)
  const base = `${loc.origin}${loc.pathname}`
  return `${base}#${SHARE_PREFIX}${encoded}`
}

/** 解析当前浏览器 location，返回解码结果或损坏原因。 */
export function readLetterFromLocation(location) {
  const loc = location || (typeof window !== 'undefined' ? window.location : null)
  if (!loc) return { ok: false, reason: 'no-location' }
  const encoded = extractEncodedFromHash(loc.hash)
  if (!encoded) return { ok: false, reason: 'no-share-data' }
  return decodeLetter(encoded)
}

/**
 * 路由判定纯函数：根据 location.hash 决定视图。
 * - hash 中携带合法/损坏的信件编码 -> `{ view: 'shared', result }`
 * - 无编码片段 -> `{ view: 'app', result }`（result 仅用于空状态展示）
 * 注意：本函数只在「初始打开」或「hashchange 事件触发」时被读取；
 * 页面内用 replaceState 更新链接不会重复调用，避免把刚生成的自己的链接当成收件视图。
 */
export function resolveRoute(location) {
  const loc = location || (typeof window !== 'undefined' ? window.location : null)
  if (!loc) {
    return { view: 'app', result: { ok: false, reason: 'no-location' } }
  }
  const encoded = extractEncodedFromHash(loc.hash)
  if (!encoded) {
    return { view: 'app', result: { ok: false, reason: 'no-share-data' } }
  }
  return { view: 'shared', result: decodeLetter(encoded) }
}

/* ---------- 本地演示额度（localStorage，仅前端演示，不代表真实配额） ---------- */

const QUOTA_KEY = 'tree-letters-folio:sent-count'
export const DEMO_QUOTA = 5

export function getSentCount(storage) {
  const store = storage || (typeof window !== 'undefined' ? window.localStorage : null)
  if (!store) return 0
  const raw = store.getItem(QUOTA_KEY)
  const n = Number.parseInt(raw, 10)
  return Number.isFinite(n) && n >= 0 ? n : 0
}

export function incrementSentCount(storage) {
  const store = storage || (typeof window !== 'undefined' ? window.localStorage : null)
  if (!store) return getSentCount(store)
  const next = getSentCount(store) + 1
  store.setItem(QUOTA_KEY, String(next))
  return next
}

export function hasQuotaRemaining(storage) {
  return getSentCount(storage) < DEMO_QUOTA
}
