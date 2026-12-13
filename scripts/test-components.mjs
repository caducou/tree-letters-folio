/**
 * 分享页组件渲染回归：通过 Vite SSR 加载 JSX，在 Node 中静态渲染，
 * 验证收信人、正文、寄信人、可选照片以及损坏链接空状态不会因字段缺失而消失。
 */
import assert from 'node:assert/strict'
import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

const vite = await createServer({
  server: { middlewareMode: true },
  appType: 'custom',
  logLevel: 'error'
})

try {
  const { default: SharedLetter } = await vite.ssrLoadModule('/src/components/SharedLetter.jsx')

  const validResult = {
    ok: true,
    letter: {
      v: 1,
      to: '小夏',
      from: '阿叶',
      body: '愿你在秋天的风里，仍记得我们一起走过的小路。',
      leaf: 'ginkgo',
      createdAt: 1734000000000
    }
  }

  const html = renderToStaticMarkup(
    createElement(SharedLetter, { result: validResult, reducedMotion: true })
  )

  for (const text of ['有人把一片落叶寄给了你', '致：小夏', '愿你在秋天的风里', '—— 阿叶']) {
    assert.ok(html.includes(text), `分享页应显示：${text}`)
  }
  assert.ok(html.includes('letter-back__body'), '正文容器应存在')
  console.log('✓ 合法分享数据完整渲染收信人、正文和寄信人')

  const photoDataUrl =
    'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg=='
  const photoHtml = renderToStaticMarkup(
    createElement(SharedLetter, {
      result: {
        ok: true,
        letter: { ...validResult.letter, photo: photoDataUrl }
      },
      reducedMotion: true
    })
  )
  assert.match(
    photoHtml,
    /<img[^>]*class="letter-back__photo"[^>]*src="data:image\/png;base64,iVBORw0KGgo[^"]*"/
  )
  assert.ok(photoHtml.includes('信件附带的照片'))
  console.log('✓ 分享数据中的照片可正常渲染')

  const missingFieldsHtml = renderToStaticMarkup(
    createElement(SharedLetter, {
      result: {
        ok: true,
        letter: {
          v: 1,
          to: '',
          from: '',
          body: '只有正文',
          leaf: 'ginkgo',
          createdAt: 1
        }
      },
      reducedMotion: true
    })
  )
  assert.ok(missingFieldsHtml.includes('致：未知的收信人'))
  assert.ok(missingFieldsHtml.includes('只有正文'))
  assert.ok(missingFieldsHtml.includes('—— 未署名'))
  console.log('✓ 缺失收信人/寄信人时显示兜底文案')

  const corruptHtml = renderToStaticMarkup(
    createElement(SharedLetter, {
      result: { ok: false, reason: 'base64-corrupt' }
    })
  )
  assert.ok(corruptHtml.includes('这封信没能展开'))
  assert.ok(corruptHtml.includes('链接已损坏'))
  assert.ok(corruptHtml.includes('回去写一封新信'))
  console.log('✓ 损坏链接仍进入现有空状态')

  console.log('\n组件渲染测试全部通过。')
} finally {
  await vite.close()
}
