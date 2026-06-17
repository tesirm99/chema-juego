import { useState, useEffect } from 'react'
import type { GameData, Player } from '../types'
import { getGame } from '../storage'
import ContentDisplay from '../components/ContentDisplay'
import PlayerSetup from '../components/PlayerSetup'

interface Props {
  gameId: string
  onBack: () => void
  onEdit: (id: string) => void
}

type GamePhase = 'setup' | 'playing'
type CellState = 'hidden' | 'used'
type ModalPhase = 'question' | 'answer'
type ModalState = { colIdx: number; rowIdx: number; phase: ModalPhase } | null

export default function GamePage({ gameId, onBack, onEdit }: Props) {
  const [game, setGame] = useState<GameData | null>(null)
  const [phase, setPhase] = useState<GamePhase>('setup')
  const [players, setPlayers] = useState<Player[]>([])
  const [cellStates, setCellStates] = useState<CellState[][]>([])
  const [modal, setModal] = useState<ModalState>(null)

  useEffect(() => {
    const g = getGame(gameId)
    if (g) {
      setGame(g)
      setCellStates(g.columns.map(col => col.cells.map(() => 'hidden')))
    }
  }, [gameId])

  if (!game) return <div className="loading">Cargando...</div>

  if (phase === 'setup') {
    return (
      <PlayerSetup
        gameTitle={game.title}
        onBack={onBack}
        onStart={startedPlayers => {
          setPlayers(startedPlayers)
          setPhase('playing')
        }}
      />
    )
  }

  function openCell(colIdx: number, rowIdx: number) {
    if (cellStates[colIdx]?.[rowIdx] === 'used') return
    setModal({ colIdx, rowIdx, phase: 'question' })
  }

  function revealAnswer() {
    if (!modal) return
    setModal({ ...modal, phase: 'answer' })
  }

  function closeModal() {
    if (!modal) return
    setCellStates(prev => {
      const updated = prev.map(row => [...row])
      updated[modal.colIdx][modal.rowIdx] = 'used'
      return updated
    })
    setModal(null)
  }

  function adjustScore(playerId: string, delta: number) {
    setPlayers(prev =>
      prev.map(p => (p.id === playerId ? { ...p, score: p.score + delta } : p)),
    )
  }

  const allUsed =
    cellStates.length > 0 && cellStates.every(col => col.every(s => s === 'used'))
  const modalCell =
    modal != null ? game.columns[modal.colIdx]?.cells[modal.rowIdx] : null
  const cellPoints = modal != null ? (modal.rowIdx + 1) * 100 : 0
  const sortedPlayers = [...players].sort((a, b) => b.score - a.score)

  return (
    <div className="game-page">
      <header className="game-header">
        <button className="btn-back" onClick={onBack}>
          ← Inicio
        </button>
        <h1 className="game-title">{game.title}</h1>
        <button className="btn-secondary" onClick={() => onEdit(gameId)}>
          ✎ Editar
        </button>
      </header>

      {/* Players bar */}
      {players.length > 0 && (
        <div className="players-bar">
          {players.map((p, idx) => (
            <div
              key={p.id}
              className={`player-card${p.score > 0 ? ' positive' : p.score < 0 ? ' negative' : ''}`}
            >
              <span className="player-card-index">J{idx + 1}</span>
              <span className="player-card-name">{p.name}</span>
              <span
                className={`player-card-score${p.score > 0 ? ' positive' : p.score < 0 ? ' negative' : ''}`}
              >
                {p.score > 0 ? '+' : ''}
                {p.score}
              </span>
            </div>
          ))}
        </div>
      )}

      <div className="game-board-wrapper">
        <div
          className="game-board"
          style={{
            gridTemplateColumns: `repeat(${game.columns.length}, minmax(120px, 1fr))`,
          }}
        >
          {game.columns.map((col, ci) => (
            <div key={ci} className="game-category">
              {col.category}
            </div>
          ))}

          {Array.from({ length: game.rowCount }, (_, ri) =>
            game.columns.map((_, ci) => {
              const state = cellStates[ci]?.[ri] ?? 'hidden'
              return (
                <button
                  key={`${ci}-${ri}`}
                  className={`game-cell ${state}`}
                  onClick={() => openCell(ci, ri)}
                  disabled={state === 'used'}
                >
                  {state !== 'used' && (
                    <span className="game-cell-points">{(ri + 1) * 100}</span>
                  )}
                </button>
              )
            }),
          ).flat()}
        </div>

        {allUsed && (
          <div className="game-over">
            <p className="game-over-title">¡Tablero completado!</p>
            {sortedPlayers.length > 0 && (
              <div className="game-over-scoreboard">
                {sortedPlayers.map((p, idx) => (
                  <div key={p.id} className="scoreboard-row">
                    <span className="scoreboard-rank">#{idx + 1}</span>
                    <span className="scoreboard-name">{p.name}</span>
                    <span
                      className={`scoreboard-score${p.score > 0 ? ' positive' : p.score < 0 ? ' negative' : ''}`}
                    >
                      {p.score > 0 ? '+' : ''}
                      {p.score}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Play modal */}
      {modal != null && modalCell != null && (
        <div className="modal-overlay" onClick={closeModal}>
          <div
            className="modal-content game-modal"
            onClick={e => e.stopPropagation()}
          >
            <div className="modal-header">
              <span className="modal-category">
                {game.columns[modal.colIdx].category}
              </span>
              <span className="modal-points">{cellPoints}</span>
              <button className="btn-close" onClick={closeModal}>
                ✕
              </button>
            </div>

            <div className="modal-body">
              <div className="game-clue-section">
                <ContentDisplay blocks={modalCell.question} />
              </div>

              {modal.phase === 'answer' && (
                <>
                  <div className="game-answer-section">
                    <div className="answer-label">Respuesta</div>
                    <ContentDisplay blocks={modalCell.answer} />
                  </div>

                  {players.length > 0 && (
                    <div className="scoring-section">
                      <div className="scoring-title">
                        Puntuar — {cellPoints} pts
                      </div>
                      <div className="scoring-rows">
                        {players.map(p => (
                          <div key={p.id} className="scoring-row">
                            <span className="scoring-player-name">
                              {p.name}
                            </span>
                            <span
                              className={`scoring-player-score${p.score > 0 ? ' positive' : p.score < 0 ? ' negative' : ''}`}
                            >
                              {p.score > 0 ? '+' : ''}
                              {p.score}
                            </span>
                            <button
                              className="score-btn sub"
                              onClick={() => adjustScore(p.id, -cellPoints)}
                            >
                              −{cellPoints}
                            </button>
                            <button
                              className="score-btn add"
                              onClick={() => adjustScore(p.id, +cellPoints)}
                            >
                              +{cellPoints}
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>

            <div className="modal-footer">
              {modal.phase === 'question' ? (
                <button className="btn-primary" onClick={revealAnswer}>
                  Revelar respuesta
                </button>
              ) : (
                <button className="btn-primary" onClick={closeModal}>
                  Cerrar
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
