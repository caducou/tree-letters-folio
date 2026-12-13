/**
 * 内联 SVG 叶片：五种原创形状，全部由路径生成，不引用外部图片。
 */
const SHAPE_PATHS = {
  maple:
    'M50 8 L57 26 L76 18 L67 35 L86 38 L70 49 L80 66 L61 61 L56 80 L50 66 L44 80 L39 61 L20 66 L30 49 L14 38 L33 35 L24 18 L43 26 Z',
  oak: 'M50 10 C62 18 68 28 66 38 C78 40 80 52 70 58 C74 68 62 74 54 70 C52 80 48 80 46 70 C38 74 26 68 30 58 C20 52 22 40 34 38 C32 28 38 18 50 10 Z',
  birch: 'M50 10 C68 22 72 44 50 78 C28 44 32 22 50 10 Z',
  willow: 'M50 8 C64 30 62 58 50 82 C38 58 36 30 50 8 Z',
  ginkgo: 'M50 82 C28 68 16 46 22 28 C30 14 44 16 50 30 C56 16 70 14 78 28 C84 46 72 68 50 82 Z'
}

export default function LeafSvg({ leaf, size = 40, className = '', title }) {
  if (!leaf) return null
  const path = SHAPE_PATHS[leaf.shape] || SHAPE_PATHS.ginkgo
  return (
    <svg
      viewBox="0 0 100 100"
      width={size}
      height={size}
      className={className}
      role="img"
      aria-label={title || leaf.name}
      aria-hidden={title ? undefined : true}
    >
      <path d={path} fill={leaf.fill} stroke={leaf.vein} strokeWidth={2} strokeLinejoin="round" />
      <path
        d={
          leaf.shape === 'willow'
            ? 'M50 12 L50 78'
            : leaf.shape === 'ginkgo'
              ? 'M50 78 L50 32'
              : 'M50 14 L50 74'
        }
        fill="none"
        stroke={leaf.vein}
        strokeWidth={1.6}
        strokeLinecap="round"
        opacity={0.65}
      />
    </svg>
  )
}
