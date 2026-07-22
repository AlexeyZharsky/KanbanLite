import {baseApi} from "../../../shared/api/baseApi";

export type Task = {
  id: string
  title: string
  status: 'todo' | 'in_progress' | 'done'
  projectId: string
  userId: string
  dueDate?: string | null
}

export const taskApi = {
  getTasks: async () => {
    const { data } = await baseApi.get<Task[]>('/tasks')
    return data
  },

  createTask: async (task: Omit<Task, 'id'>) => {
    const { data } = await baseApi.post<Task>('/tasks', task)
    return data
  },

  updateTask: async (id: string, data: Partial<Task>) => {
    const res = await baseApi.patch(`/tasks/${id}`, data)
    return res.data
  },

  deleteTask: async (id: string) => {
    await baseApi.delete(`/tasks/${id}`)
  }
}
