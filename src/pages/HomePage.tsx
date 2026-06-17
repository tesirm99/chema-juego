import { useState, useEffect } from 'react'
import type { GameData } from '../types'
import { getAllGames, deleteGame } from '../storage'

interface Props {
  onCreateNew: () => void
  onOpenGame: (id: string) => void
  onEditGame: (id: string) => void
}

export default function HomePage({ onCreateNew, onOpenGame, onEditGame }: Props) {
  const [games, setGames] = useState<GameData[]>([])

  useEffect(() => {
    setGames(getAllGames().sort((a, b) => b.createdAt - a.createdAt))
  }, [])

  function handleDelete(id: string) {
    if (!confirm('¿Eliminar esta partida?')) return
    deleteGame(id)
    setGames(prev => prev.filter(g => g.id !== id))
  }

  return (
    <div className="home-page">
      <header className="home-header">
        <h1 className="logo">JEOPARDY!</h1>
        <button className="btn-primary" onClick={onCreateNew}>
          + Nueva partida
        </button>
      </header>

      <main className="home-main">
        {games.length === 0 ? (
          <div className="empty-state">
            <p>No hay partidas guardadas.</p>
            <button className="btn-primary" onClick={onCreateNew}>
              Crear primera partida
            </button>
          </div>
        ) : (
          <div className="game-list">
            {games.map(game => (
              <div key={game.id} className="game-card">
                <div className="game-card-info">
                  <h2>{game.title}</h2>
                  <span className="game-meta">
                    {game.columns.length} columnas · {game.rowCount} filas
                  </span>
                </div>
                <div className="game-card-actions">
                  <button
                    className="btn-play"
                    onClick={() => onOpenGame(game.id)}
                  >
                    ▶ Jugar
                  </button>
                  <button
                    className="btn-edit"
                    onClick={() => onEditGame(game.id)}
                  >
                    ✎ Editar
                  </button>
                  <button
                    className="btn-delete"
                    onClick={() => handleDelete(game.id)}
                    title="Eliminar"
                  >
                    ✕
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
