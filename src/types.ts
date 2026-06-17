export type ContentBlock =
  | { type: 'text'; value: string }
  | { type: 'image'; dataUrl: string; alt?: string }

export interface CellData {
  question: ContentBlock[]
  answer: ContentBlock[]
}

export interface ColumnData {
  category: string
  cells: CellData[]
}

export interface GameData {
  id: string
  title: string
  columns: ColumnData[]
  rowCount: number
  createdAt: number
}

export interface Player {
  id: string
  name: string
  score: number
}
