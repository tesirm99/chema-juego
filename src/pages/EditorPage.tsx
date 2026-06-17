import { useState } from 'react'
import type { GameData, CellData, ContentBlock } from '../types'
import { getGame, saveGame } from '../storage'
import ContentEditor from '../components/ContentEditor'

interface Props {
  gameId?: string
  onBack: () => void
  onPlay: (id: string) => void
}

function emptyCell(): CellData {
  return { question: [], answer: [] }
}

function createNewGame(): GameData {
  return {
    id: Date.now().toString(),
    title: 'Nuevo Jeopardy',
    rowCount: 5,
    columns: Array.from({ length: 5 }, (_, i) => ({
      category: `Categoría ${i + 1}`,
      cells: Array.from({ length: 5 }, () => emptyCell()),
    })),
    createdAt: Date.now(),
  }
}

type EditingCell = { colIdx: number; rowIdx: number } | null

export default function EditorPage({ gameId, onBack, onPlay }: Props) {
  const [game, setGame] = useState<GameData>(() => {
    if (gameId) {
      const existing = getGame(gameId)
      if (existing) return existing
    }
    return createNewGame()
  })
  const [editingCell, setEditingCell] = useState<EditingCell>(null)
  const [savedMsg, setSavedMsg] = useState(false)

  function setTitle(title: string) {
    setGame(prev => ({ ...prev, title }))
  }

  function setCategory(colIdx: number, value: string) {
    setGame(prev => {
      const columns = [...prev.columns]
      columns[colIdx] = { ...columns[colIdx], category: value }
      return { ...prev, columns }
    })
  }

  function addColumn() {
    setGame(prev => ({
      ...prev,
      columns: [
        ...prev.columns,
        {
          category: `Categoría ${prev.columns.length + 1}`,
          cells: Array.from({ length: prev.rowCount }, () => emptyCell()),
        },
      ],
    }))
  }

  function removeColumn(idx: number) {
    if (game.columns.length <= 5) return
    setGame(prev => ({
      ...prev,
      columns: prev.columns.filter((_, i) => i !== idx),
    }))
  }

  function addRow() {
    setGame(prev => ({
      ...prev,
      rowCount: prev.rowCount + 1,
      columns: prev.columns.map(col => ({
        ...col,
        cells: [...col.cells, emptyCell()],
      })),
    }))
  }

  function removeRow() {
    if (game.rowCount <= 5) return
    setGame(prev => ({
      ...prev,
      rowCount: prev.rowCount - 1,
      columns: prev.columns.map(col => ({
        ...col,
        cells: col.cells.slice(0, -1),
      })),
    }))
  }

  function updateCellContent(
    colIdx: number,
    rowIdx: number,
    field: 'question' | 'answer',
    blocks: ContentBlock[],
  ) {
    setGame(prev => {
      const columns = [...prev.columns]
      const cells = [...columns[colIdx].cells]
      cells[rowIdx] = { ...cells[rowIdx], [field]: blocks }
      columns[colIdx] = { ...columns[colIdx], cells }
      return { ...prev, columns }
    })
  }

  function handleSave() {
    saveGame(game)
    setSavedMsg(true)
    setTimeout(() => setSavedMsg(false), 2000)
  }

  function handlePlay() {
    saveGame(game)
    onPlay(game.id)
  }

  function hasCellContent(cell: CellData) {
    return cell.question.length > 0 || cell.answer.length > 0
  }

  const editingCellData =
    editingCell != null
      ? game.columns[editingCell.colIdx]?.cells[editingCell.rowIdx]
      : null

  return (
    <div className="editor-page">
      <header className="editor-header">
        <button className="btn-back" onClick={onBack}>
          ← Inicio
        </button>
        <input
          className="title-input"
          value={game.title}
          onChange={e => setTitle(e.target.value)}
          placeholder="Nombre de la partida"
        />
        <div className="editor-actions">
          <button className="btn-secondary" onClick={handleSave}>
            {savedMsg ? '✓ Guardado' : 'Guardar'}
          </button>
          <button className="btn-primary" onClick={handlePlay}>
            ▶ Jugar
          </button>
        </div>
      </header>

      <div className="editor-body">
        <div className="editor-board-container">
          <div className="board-top-controls">
            <button className="btn-add-col" onClick={addColumn} title="Añadir columna">
              + Columna
            </button>
            {game.columns.length > 5 && (
              <button
                className="btn-remove-last-col"
                onClick={() => removeColumn(game.columns.length - 1)}
                title="Eliminar última columna"
              >
                − Columna
              </button>
            )}
          </div>

          <div
            className="editor-board"
            style={{
              gridTemplateColumns: `repeat(${game.columns.length}, minmax(150px, 1fr))`,
            }}
          >
            {/* Category headers */}
            {game.columns.map((col, ci) => (
              <div key={ci} className="editor-category-cell">
                <input
                  className="category-input"
                  value={col.category}
                  onChange={e => setCategory(ci, e.target.value)}
                  placeholder={`Categoría ${ci + 1}`}
                />
              </div>
            ))}

            {/* Cells */}
            {Array.from({ length: game.rowCount }, (_, ri) =>
              game.columns.map((col, ci) => {
                const cell = col.cells[ri]
                const filled = hasCellContent(cell)
                return (
                  <button
                    key={`${ci}-${ri}`}
                    className={`editor-cell${filled ? ' has-content' : ''}`}
                    onClick={() => setEditingCell({ colIdx: ci, rowIdx: ri })}
                  >
                    <span className="cell-points">{(ri + 1) * 100}</span>
                    {filled && <span className="cell-filled-dot" />}
                  </button>
                )
              }),
            ).flat()}
          </div>

          <div className="row-controls">
            <button className="btn-secondary" onClick={addRow}>
              + Fila
            </button>
            {game.rowCount > 5 && (
              <button className="btn-danger" onClick={removeRow}>
                − Fila
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Cell editor modal */}
      {editingCell != null && editingCellData != null && (
        <div className="modal-overlay" onClick={() => setEditingCell(null)}>
          <div
            className="modal-content"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <span>
                {game.columns[editingCell.colIdx].category} —{' '}
                {(editingCell.rowIdx + 1) * 100} pts
              </span>
              <button
                className="btn-close"
                onClick={() => setEditingCell(null)}
              >
                ✕
              </button>
            </div>
            <div className="modal-body">
              <ContentEditor
                label="Pregunta"
                value={editingCellData.question}
                onChange={blocks =>
                  updateCellContent(
                    editingCell.colIdx,
                    editingCell.rowIdx,
                    'question',
                    blocks,
                  )
                }
              />
              <div className="modal-divider" />
              <ContentEditor
                label="Respuesta"
                value={editingCellData.answer}
                onChange={blocks =>
                  updateCellContent(
                    editingCell.colIdx,
                    editingCell.rowIdx,
                    'answer',
                    blocks,
                  )
                }
              />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
