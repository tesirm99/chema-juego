import { useState } from 'react'
import type { Player } from '../types'

interface Props {
  gameTitle: string
  onBack: () => void
  onStart: (players: Player[]) => void
}

let _idCounter = 0
function newId() {
  return `player-${++_idCounter}`
}

export default function PlayerSetup({ gameTitle, onBack, onStart }: Props) {
  const [players, setPlayers] = useState<Player[]>([])
  const [inputName, setInputName] = useState('')

  function addPlayer() {
    const name = inputName.trim()
    if (!name || players.length >= 6) return
    setPlayers(prev => [...prev, { id: newId(), name, score: 0 }])
    setInputName('')
  }

  function removePlayer(id: string) {
    setPlayers(prev => prev.filter(p => p.id !== id))
  }

  function handleKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') addPlayer()
  }

  return (
    <div className="player-setup">
      <div className="player-setup-card">
        <button className="btn-back" onClick={onBack}>
          ← Inicio
        </button>

        <h1 className="logo setup-logo">{gameTitle}</h1>
        <h2 className="setup-subtitle">Jugadores</h2>

        {players.length < 6 && (
          <div className="player-input-row">
            <input
              className="player-name-input"
              value={inputName}
              onChange={e => setInputName(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Nombre del jugador"
              maxLength={20}
              autoFocus
            />
            <button className="btn-primary" onClick={addPlayer}>
              Añadir
            </button>
          </div>
        )}

        {players.length === 6 && (
          <p className="setup-max-note">Máximo 6 jugadores alcanzado.</p>
        )}

        <ul className="player-list">
          {players.length === 0 ? (
            <li className="player-list-empty">Todavía no hay jugadores</li>
          ) : (
            players.map((p, idx) => (
              <li key={p.id} className="player-list-item">
                <span className="player-index">{idx + 1}</span>
                <span className="player-setup-name">{p.name}</span>
                <button
                  className="btn-delete"
                  onClick={() => removePlayer(p.id)}
                  title="Eliminar jugador"
                >
                  ✕
                </button>
              </li>
            ))
          )}
        </ul>

        <div className="setup-actions">
          <button className="btn-secondary" onClick={() => onStart([])}>
            Sin jugadores
          </button>
          <button
            className="btn-primary"
            onClick={() => onStart(players)}
            disabled={players.length === 0}
          >
            ▶ Empezar
          </button>
        </div>
      </div>
    </div>
  )
}
