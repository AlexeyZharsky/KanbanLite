import { baseApi } from '../../../shared/api/baseApi'

export type Project = {
  id: string,
  name: string,
}

export const projectApi = {
  getProjects: async () => {
    const { data } = await baseApi.get<Project[]>('/projects')
    return data
  },

  createProject: async (name: string) => {
    const { data } = await baseApi.post<Project>('/projects', { name })
    return data
  },

  updateProject: async (id: string, name: string) => {
    const { data } = await baseApi.patch<Project>(`/projects/${id}`, { name })
    return data
  },

  deleteProject: async (id: string) => {
    await baseApi.delete(`/projects/${id}`)
  }
}