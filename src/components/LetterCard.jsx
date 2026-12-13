import { useRef, useState } from 'react'
import { getLeafById } from '../data/letters.js'
import LeafSvg from './LeafSvg.jsx'

/**
 * 信件卡片：外层做轻微 3D 倾斜，内层做正反面翻转。
 * 不引入 WebGL / Three.js，纯 CSS transform 实现。
 */
export default function LetterCard({
  letter,
  photo,
  flipped,
  onFlip,
  tilt = true,
  reducedMotion = false,
  ariaLabel = '信件卡片'
}) {
  const stageRef = useRef(null)
  const [tiltStyle, setTiltStyle] = useState({})
  const leaf = getLeafById(letter.leaf)
  const photoSrc = photo || letter.photo

  const handlePointerMove = (event) => {
    if (!tilt || reducedMotion || !stageRef.current) return
    const rect = stageRef.current.getBoundingClientRect()
    const px = (event.clientX - rect.left) / rect.width - 0.5
    const py = (event.clientY - rect.top) / rect.height - 0.5
    setTiltStyle({
      transform: `rotateX(${(-py * 8).toFixed(2)}deg) rotateY(${(px * 10).toFixed(2)}deg)`
    })
  }

  const resetTilt = () => setTiltStyle({})

  const handleKeyDown = (event) => {
    if (!onFlip) return
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      onFlip()
    }
  }

  return (
    <div
      className="card-stage"
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={resetTilt}
    >
      <div className="card-tilt" style={tiltStyle}>
        <div
          className={`card-inner${flipped ? ' card-inner--flipped' : ''}`}
          role="button"
          tabIndex={onFlip ? 0 : -1}
          aria-label={ariaLabel}
          aria-pressed={flipped}
          onClick={onFlip || undefined}
          onKeyDown={handleKeyDown}
        >
          <section className="card-face card-face--front">
            <span className="card-front__leaf">
              <LeafSvg leaf={leaf} size={120} />
            </span>
            <h2 className="card-front__title">一封落叶信</h2>
            <p className="card-front__sub">{onFlip ? '点击卡片翻面查看内容' : '信件正在为你展开'}</p>
          </section>

          <section className="card-face card-face--back" aria-label="信件背面">
            <header className="letter-back__head">
              <span className="letter-back__to">致：{letter.to || '未知的收信人'}</span>
            </header>
            {photoSrc ? (
              <img className="letter-back__photo" src={photoSrc} alt="信件附带的照片" />
            ) : null}
            <div className="letter-back__body">{letter.body || '（正文为空）'}</div>
            <footer className="letter-back__from">—— {letter.from || '未署名'}</footer>
          </section>
        </div>
      </div>
    </div>
  )
}
