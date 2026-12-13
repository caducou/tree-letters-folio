import { LEAF_TYPES, getLeafById } from '../data/letters.js'
import { MAX_BODY_LENGTH, MAX_NAME_LENGTH, DEMO_QUOTA } from '../lib/share.js'
import LeafSvg from './LeafSvg.jsx'

/** 写信面板：选叶、填写收信人 / 寄信人 / 正文、本地照片预览（不上传）。 */
export default function Composer({
  letter,
  onChange,
  photo,
  onPhotoChange,
  error,
  onPreview,
  onBack,
  sentCount
}) {
  const remaining = MAX_BODY_LENGTH - letter.body.length
  const leaf = getLeafById(letter.leaf)

  const handleFile = (event) => {
    const file = event.target.files && event.target.files[0]
    if (!file) return
    if (!file.type.startsWith('image/')) return
    const reader = new FileReader()
    reader.onload = () => onPhotoChange(reader.result)
    reader.readAsDataURL(file)
  }

  return (
    <section className="panel" aria-label="写信表单">
      <h2 className="panel__title">挑选一片叶子</h2>

      <div className="leaf-picker" role="group" aria-label="叶片形状与配色选择">
        {LEAF_TYPES.map((item) => (
          <button
            key={item.id}
            type="button"
            className="leaf-option"
            aria-pressed={letter.leaf === item.id}
            onClick={() => onChange({ leaf: item.id })}
          >
            <LeafSvg leaf={item} size={34} />
            <span className="leaf-option__name">{item.name}</span>
          </button>
        ))}
      </div>

      {error ? (
        <p className="form-error" role="alert">
          {error}
        </p>
      ) : null}

      <div className="field">
        <label className="field__label" htmlFor="letter-to">
          收信人
        </label>
        <input
          id="letter-to"
          className="field__input"
          type="text"
          maxLength={MAX_NAME_LENGTH}
          placeholder="写给谁"
          value={letter.to}
          onChange={(event) => onChange({ to: event.target.value })}
        />
      </div>

      <div className="field">
        <label className="field__label" htmlFor="letter-from">
          寄信人
        </label>
        <input
          id="letter-from"
          className="field__input"
          type="text"
          maxLength={MAX_NAME_LENGTH}
          placeholder="你的署名"
          value={letter.from}
          onChange={(event) => onChange({ from: event.target.value })}
        />
      </div>

      <div className="field">
        <label className="field__label" htmlFor="letter-body">
          想说的话
        </label>
        <textarea
          id="letter-body"
          className="field__textarea"
          maxLength={MAX_BODY_LENGTH}
          placeholder="把心意写在叶片之间…"
          value={letter.body}
          onChange={(event) => onChange({ body: event.target.value })}
          aria-describedby="body-counter"
        />
        <div
          className={`field__meta${remaining <= 20 ? ' field__meta--warn' : ''}`}
          id="body-counter"
        >
          <span>当前叶片：{leaf.name}</span>
          <span>剩余 {remaining} 字 / 上限 {MAX_BODY_LENGTH} 字</span>
        </div>
      </div>

      <div className="field">
        <span className="field__label" id="photo-label">
          附上一张本地照片（仅本机预览，不会上传）
        </span>
        <div className="photo-box">
          {photo ? (
            <div className="photo-box__preview">
              <img src={photo} alt="本地照片预览" />
              <button
                type="button"
                className="photo-box__remove"
                aria-label="移除照片"
                onClick={() => onPhotoChange(null)}
              >
                ×
              </button>
            </div>
          ) : null}
          <input
            type="file"
            accept="image/*"
            aria-labelledby="photo-label"
            onChange={handleFile}
          />
          <p className="photo-box__note">照片只保存在当前浏览器页面中，生成的分享链接不携带图片。</p>
        </div>
      </div>

      <div className="form-actions">
        {onBack ? (
          <button type="button" className="btn btn--ghost" onClick={onBack}>
            返回首屏
          </button>
        ) : null}
        <button type="button" className="btn btn--primary" onClick={onPreview}>
          预览信件
        </button>
      </div>

      <p className="quota-note">
        本地演示额度：已寄出 {sentCount} / {DEMO_QUOTA} 封（仅记录在浏览器 localStorage，不代表真实服务配额）。
      </p>
    </section>
  )
}
