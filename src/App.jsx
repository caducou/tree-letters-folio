import { useEffect, useState } from 'react'
import LeafField from './components/LeafField.jsx'
import LetterCard from './components/LetterCard.jsx'
import Composer from './components/Composer.jsx'
import SharedLetter from './components/SharedLetter.jsx'
import LeafSvg from './components/LeafSvg.jsx'
import { SAMPLE_LETTERS, getLeafById } from './data/letters.js'
import {
  buildShareUrl,
  DEMO_QUOTA,
  encodeLetter,
  getSentCount,
  hasQuotaRemaining,
  incrementSentCount,
  resolveRoute
} from './lib/share.js'

function useReducedMotion() {
  const [reduced, setReduced] = useState(false)
  useEffect(() => {
    const media = window.matchMedia('(prefers-reduced-motion: reduce)')
    setReduced(media.matches)
    const onChange = () => setReduced(media.matches)
    media.addEventListener('change', onChange)
    return () => media.removeEventListener('change', onChange)
  }, [])
  return reduced
}

function validateLetter(letter) {
  if (!letter.to.trim()) return '请填写收信人。'
  if (!letter.from.trim()) return '请填写寄信人署名。'
  if (!letter.body.trim()) return '正文还没有内容。'
  return ''
}

const EMPTY_LETTER = {
  v: 1,
  to: '',
  from: '',
  body: '',
  leaf: 'ginkgo',
  createdAt: Date.now()
}

export default function App() {
  const reducedMotion = useReducedMotion()

  // 路由只在初始加载与 hashchange 事件时解析；send 阶段使用 replaceState，
  // 不会触发 hashchange，因此当前页面始终停留在写信 / 预览视图。
  const [route, setRoute] = useState(() => resolveRoute())

  useEffect(() => {
    const onHashChange = () => setRoute(resolveRoute())
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  const [stage, setStage] = useState('landing')
  const [letter, setLetter] = useState(EMPTY_LETTER)
  const [photo, setPhoto] = useState(null)
  const [flipped, setFlipped] = useState(false)
  const [error, setError] = useState('')
  const [shareUrl, setShareUrl] = useState('')
  const [copied, setCopied] = useState(false)
  const [sentCount, setSentCount] = useState(() => getSentCount())

  if (route.view === 'shared') {
    return (
      <>
        <LeafField reducedMotion={reducedMotion} />
        <SharedLetter result={route.result} reducedMotion={reducedMotion} />
      </>
    )
  }

  const patchLetter = (patch) => setLetter((prev) => ({ ...prev, ...patch }))

  const goLanding = () => {
    setStage('landing')
    setError('')
    setShareUrl('')
    setFlipped(false)
  }

  const openCompose = () => {
    setStage('compose')
    setError('')
    setShareUrl('')
    setFlipped(false)
  }

  const loadSample = (sample) => {
    setLetter({ ...sample, createdAt: Date.now() })
    setPhoto(null)
    setError('')
    setShareUrl('')
    setFlipped(false)
    setStage('compose')
  }

  const handlePreview = () => {
    const message = validateLetter(letter)
    if (message) {
      setError(message)
      return
    }
    setError('')
    setFlipped(false)
    setStage('preview')
  }

  const handleSend = () => {
    const message = validateLetter(letter)
    if (message) {
      setError(message)
      return
    }
    if (!hasQuotaRemaining()) {
      setError(`演示额度已用完：本浏览器内最多寄出 ${DEMO_QUOTA} 封；你仍可以查看当前卡片内容。`)
      return
    }
    const encoded = encodeLetter({ ...letter, v: 1, createdAt: Date.now() })
    const url = buildShareUrl(encoded)
    // replaceState 更新地址栏 hash，避免触发 hashchange 跳到收信视图。
    window.history.replaceState(null, '', url.slice(window.location.origin.length))
    setShareUrl(url)
    incrementSentCount()
    setSentCount(getSentCount())
    setFlipped(true)
  }

  const handleCopy = async () => {
    if (!shareUrl) return
    try {
      await navigator.clipboard.writeText(shareUrl)
    } catch {
      const fallback = document.createElement('input')
      fallback.value = shareUrl
      document.body.appendChild(fallback)
      fallback.select()
      document.execCommand('copy')
      fallback.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2000)
  }

  const handleNativeShare = async () => {
    if (!shareUrl) return
    if (navigator.share) {
      try {
        await navigator.share({
          title: '一封落叶信',
          url: shareUrl,
          text: letter.body.slice(0, 60)
        })
      } catch {
        /* 用户取消分享，不处理 */
      }
    } else {
      handleCopy()
    }
  }

  const leaf = getLeafById(letter.leaf)

  return (
    <>
      <LeafField reducedMotion={reducedMotion} />
      <div className="app">
        <header className="topbar">
          <span className="topbar__brand">树叶藏信</span>
          <span className="topbar__hint">纯前端演示 · 数据不经过服务器</span>
        </header>

        {stage === 'landing' ? (
          <main className="hero">
            <p className="hero__eyebrow">LEAF MAIL</p>
            <h1 className="hero__title">把心意写进一片叶子</h1>
            <p className="hero__lead">
              选一片落叶，写下收信人与想说的话，翻面生成一段分享链接。打开链接的人会看到叶片缓缓展开，信件随之显现。
            </p>
            <div className="hero__actions">
              <button type="button" className="btn btn--primary" onClick={openCompose}>
                写一封落叶信
              </button>
            </div>
            <div className="sample-row">
              <span className="sample-row__label">先看看内置示例（均可在 src/data/letters.js 替换）</span>
              {SAMPLE_LETTERS.map((sample, index) => {
                const sampleLeaf = getLeafById(sample.leaf)
                return (
                  <button
                    key={sample.to}
                    type="button"
                    className="sample-chip"
                    onClick={() => loadSample(sample)}
                  >
                    <LeafTag leaf={sampleLeaf} />
                    示例 {index + 1} · {sample.to}
                  </button>
                )
              })}
            </div>
          </main>
        ) : (
          <div className="stage">
            {stage === 'compose' ? (
              <Composer
                letter={letter}
                onChange={patchLetter}
                photo={photo}
                onPhotoChange={setPhoto}
                error={error}
                onPreview={handlePreview}
                onBack={goLanding}
                sentCount={sentCount}
              />
            ) : (
              <section className="panel" aria-label="预览与寄出">
                <h2 className="panel__title">预览与寄出</h2>
                <p className="quota-note">
                  当前叶片：{leaf.name}；收信人：{letter.to}；寄信人：{letter.from}。
                </p>

                <div className="form-actions">
                  <button
                    type="button"
                    className="btn btn--ghost"
                    onClick={() => setStage('compose')}
                  >
                    返回修改
                  </button>
                  <button type="button" className="btn btn--primary" onClick={handleSend}>
                    寄出并生成链接
                  </button>
                </div>

                {shareUrl ? (
                  <div className="share-panel">
                    <h2 className="panel__title" style={{ fontSize: 15 }}>
                      分享链接
                    </h2>
                    <div className="share-panel__url">
                      <input
                        readOnly
                        value={shareUrl}
                        title={shareUrl}
                        aria-label="分享链接"
                        autoComplete="off"
                        spellCheck={false}
                        onFocus={(e) => e.target.select()}
                      />
                      <button type="button" className="btn btn--ghost" onClick={handleCopy}>
                        {copied ? '已复制' : '复制链接'}
                      </button>
                      <button type="button" className="btn btn--ghost" onClick={handleNativeShare}>
                        系统分享
                      </button>
                    </div>
                    <p className="quota-note">
                      链接内容使用 URL-safe Base64 编码，并非加密：任何人都可以解码、修改文字后重新编码。照片只在本机预览，不进入链接。
                    </p>
                  </div>
                ) : null}

                {error ? (
                  <p className="form-error" role="alert">
                    {error}
                  </p>
                ) : null}
              </section>
            )}

            <LetterCard
              letter={letter}
              photo={photo}
              flipped={flipped}
              onFlip={stage === 'preview' ? () => setFlipped((f) => !f) : undefined}
              reducedMotion={reducedMotion}
              ariaLabel="信件预览卡片"
            />
          </div>
        )}
      </div>
    </>
  )
}

function LeafTag({ leaf }) {
  return <LeafSvg leaf={leaf} size={20} />
}
