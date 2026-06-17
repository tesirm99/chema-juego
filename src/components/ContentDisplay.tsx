import type { ContentBlock } from '../types'

interface Props {
  blocks: ContentBlock[]
}

export default function ContentDisplay({ blocks }: Props) {
  if (blocks.length === 0)
    return <span className="empty-content">Sin contenido</span>

  return (
    <div className="content-display">
      {blocks.map((block, idx) => (
        <div key={idx} className="content-display-block">
          {block.type === 'text' ? (
            <p className="content-text">{block.value}</p>
          ) : (
            <img
              className="content-image"
              src={block.dataUrl}
              alt={block.alt ?? ''}
            />
          )}
        </div>
      ))}
    </div>
  )
}
