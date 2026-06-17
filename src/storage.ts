import type { GameData } from './types'

const KEY = 'jeopardy_games'

export function getAllGames(): GameData[] {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as GameData[]) : []
  } catch {
    return []
  }
}

export function getGame(id: string): GameData | undefined {
  return getAllGames().find(g => g.id === id)
}

export function saveGame(game: GameData): void {
  const all = getAllGames()
  const idx = all.findIndex(g => g.id === game.id)
  if (idx >= 0) all[idx] = game
  else all.push(game)
  localStorage.setItem(KEY, JSON.stringify(all))
}

export function deleteGame(id: string): void {
  const all = getAllGames().filter(g => g.id !== id)
  localStorage.setItem(KEY, JSON.stringify(all))
}
