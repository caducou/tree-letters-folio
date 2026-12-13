import { useMemo } from 'react'
import { LEAF_TYPES } from '../data/letters.js'
import LeafSvg from './LeafSvg.jsx'

/** 首屏飘落叶片背景；尊重 prefers-reduced-motion，弱动效时只展示少量静态叶片。 */
export default function LeafField({ reducedMotion = false, count = 14 }) {
  const leaves = useMemo(() => {
    const total = reducedMotion ? 5 : count
    return Array.from({ length: total }, (_, i) => {
      const leaf = LEAF_TYPES[i % LEAF_TYPES.length]
      const size = 24 + Math.round(Math.random() * 22)
      return {
        id: i,
        leaf,
        size,
        left: Math.round(Math.random() * 92),
        duration: 9 + Math.random() * 8,
        delay: -Math.random() * 12,
        opacity: 0.55 + Math.random() * 0.35
      }
    })
  }, [reducedMotion, count])

  return (
    <div className="leaf-field" aria-hidden="true">
      {leaves.map((item) => (
        <span
          key={item.id}
          className="leaf-field__leaf"
          style={{
            left: `${item.left}%`,
            animationDuration: `${item.duration}s`,
            animationDelay: `${item.delay}s`,
            opacity: item.opacity
          }}
        >
          <LeafSvg leaf={item.leaf} size={item.size} />
        </span>
      ))}
    </div>
  )
}
