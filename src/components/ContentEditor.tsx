import type { ContentBlock } from '../types'

interface Props {
  label: string
  value: ContentBlock[]
  onChange: (blocks: ContentBlock[]) => void
}

export default function ContentEditor({ label, value, onChange }: Props) {
  function addText() {
    onChange([...value, { type: 'text', value: '' }])
  }

  function handleImageFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      onChange([...value, { type: 'image', dataUrl: reader.result as string }])
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  function updateBlock(idx: number, block: ContentBlock) {
    const updated = [...value]
    updated[idx] = block
    onChange(updated)
  }

  function removeBlock(idx: number) {
    onChange(value.filter((_, i) => i !== idx))
  }

  function moveBlock(idx: number, dir: -1 | 1) {
    const updated = [...value]
    const target = idx + dir
    if (target < 0 || target >= updated.length) return
    ;[updated[idx], updated[target]] = [updated[target], updated[idx]]
    onChange(updated)
  }

  return (
    <div className="content-editor">
      <h3 className="content-editor-label">{label}</h3>
      <div className="content-blocks">
        {value.map((block, idx) => (
          <div key={idx} className="content-block-row">
            <div className="block-controls">
              <button
                className="btn-icon"
                onClick={() => moveBlock(idx, -1)}
                disabled={idx === 0}
                title="Subir"
              >
                ↑
              </button>
              <button
                className="btn-icon"
                onClick={() => moveBlock(idx, 1)}
                disabled={idx === value.length - 1}
                title="Bajar"
              >
                ↓
              </button>
              <button
                className="btn-icon danger"
                onClick={() => removeBlock(idx)}
                title="Eliminar"
              >
                ✕
              </button>
            </div>
            <div className="block-content">
              {block.type === 'text' ? (
                <textarea
                  className="text-block-input"
                  value={block.value}
                  placeholder="Escribe aquí..."
                  onChange={e =>
                    updateBlock(idx, { type: 'text', value: e.target.value })
                  }
                />
              ) : (
                <div className="image-block-preview">
                  <img src={block.dataUrl} alt="preview" />
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
      <div className="content-editor-actions">
        <button className="btn-secondary" onClick={addText}>
          + Texto
        </button>
        <label className="btn-secondary btn-file">
          + Imagen
          <input
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleImageFile}
          />
        </label>
      </div>
    </div>
  )
}
