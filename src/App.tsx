import { useState } from 'react'
import HomePage from './pages/HomePage'
import EditorPage from './pages/EditorPage'
import GamePage from './pages/GamePage'

type View =
  | { name: 'home' }
  | { name: 'editor'; gameId?: string }
  | { name: 'game'; gameId: string }

function App() {
  const [view, setView] = useState<View>({ name: 'home' })

  if (view.name === 'editor')
    return (
      <EditorPage
        gameId={view.gameId}
        onBack={() => setView({ name: 'home' })}
        onPlay={id => setView({ name: 'game', gameId: id })}
      />
    )

  if (view.name === 'game')
    return (
      <GamePage
        gameId={view.gameId}
        onBack={() => setView({ name: 'home' })}
        onEdit={id => setView({ name: 'editor', gameId: id })}
      />
    )

  return (
    <HomePage
      onCreateNew={() => setView({ name: 'editor' })}
      onOpenGame={id => setView({ name: 'game', gameId: id })}
      onEditGame={id => setView({ name: 'editor', gameId: id })}
    />
  )
}

export default App
