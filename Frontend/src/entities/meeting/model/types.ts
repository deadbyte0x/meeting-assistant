export interface Task {
  id: string
  title: string
  assignee?: string
  dueDate?: string
}

export interface AnalysisResult {
  summary: string
  tasks: Task[]
}

export interface Meeting {
  id: string
  title: string
  createdAt: string
  transcript: string
  analysis: AnalysisResult
}

export type AnalysisStatus = 'idle' | 'loading' | 'success' | 'error'
