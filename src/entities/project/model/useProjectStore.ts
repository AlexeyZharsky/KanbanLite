import { create } from 'zustand'

type ProjectState = {
  selectedProjectId: string | null
  setProject: (id: string | null) => void
}

export const useProjectStore = create<ProjectState>((set) => ({
  selectedProjectId: null,
  setProject: (id) => set({ selectedProjectId: id }),
}))