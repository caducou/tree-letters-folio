import { useEffect, useState } from 'react'
import LetterCard from './LetterCard.jsx'
import LeafSvg from './LeafSvg.jsx'
import { getLeafById } from '../data/letters.js'

const REASON_TEXT = {
  'no-share-data': '链接里没有找到信件数据，可能是链接被截断或尚未填写信件。',
  'version-mismatch': '这封信件的版本当前页面无法识别。',
  'empty-letter': '信件内容为空，没有可以展示的文字。',
  'base64-corrupt': '链接已损坏：信件编码无法被解析。',
  'json-corrupt': '链接已损坏：信件内容不是合法的数据结构。',
  'not-object': '信件格式不正确，无法还原。',
  'no-location': '当前环境无法读取页面地址。'
}

/** 收信视图：打开分享链接后展开卡片；数据损坏时显示可恢复的空状态。 */
export default function SharedLetter({ result, reducedMotion = false }) {
  const [revealed, setRevealed] = useState(false)

  useEffect(() => {
    if (!result.ok) return
    const timer = setTimeout(() => setRevealed(true), reducedMotion ? 120 : 850)
    return () => clearTimeout(timer)
  }, [result.ok, reducedMotion])

  const pathname = typeof window !== 'undefined' ? window.location.pathname : '/'

  const handleGoHome = (event) => {
    event.preventDefault()
    window.history.replaceState(null, '', pathname)
    window.location.reload()
  }

  if (!result.ok) {
    const leaf = getLeafById('ginkgo')
    return (
      <main className="received">
        <div className="empty-state">
          <span className="empty-state__icon">
            <LeafSvg leaf={leaf} size={64} />
          </span>
          <h2>这封信没能展开</h2>
          <p>{REASON_TEXT[result.reason] || '未知原因：信件无法还原。'}</p>
          <a className="btn btn--primary" href={pathname} onClick={handleGoHome}>
            回去写一封新信
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="received">
      <p className="topbar__hint">有人把一片落叶寄给了你</p>
      <LetterCard
        letter={result.letter}
        flipped={revealed}
        tilt={false}
        reducedMotion={reducedMotion}
        ariaLabel="收到的信件"
      />
      <p className="quota-note">信件由浏览器直接解码展示，未经过任何服务器；链接中的文字可被任何人查看或修改。</p>
    </main>
  )
}
