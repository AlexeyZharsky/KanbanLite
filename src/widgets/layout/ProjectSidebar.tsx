import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { projectApi, type Project } from '../../entities/project/api/projectApi'
import { useProjectStore } from '../../entities/project/model/useProjectStore'
import { useAuthStore } from '../../entities/user/model/useAuthStore'
import './ProjectSidebar.css'

type ProjectSidebarProps = {
  theme: 'light' | 'dark'
  toggleTheme: () => void
}

export const ProjectSidebar = ({ theme, toggleTheme }: ProjectSidebarProps) => {
  const queryClient = useQueryClient()
  const selectedProjectId = useProjectStore((state) => state.selectedProjectId)
  const setProject = useProjectStore((state) => state.setProject)

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: projectApi.getProjects,
  })

  const deleteProjectMutation = useMutation({
    mutationFn: projectApi.deleteProject,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      setProject(null)
    },
  })

  const createProjectMutation = useMutation({
    mutationFn: () => projectApi.createProject('Новый проект'),
    onSuccess: (project) => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      setProject(project.id)
    },
  })

  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)

  const handleDelete = (projectId: string) => {
    const confirmed = window.confirm('Удалить проект и все задачи внутри?')
    if (confirmed) deleteProjectMutation.mutate(projectId)
  }

  return (
    <aside className="project-sidebar">
      <div className="ps-header">
        <h2 className="ps-title">KanbanLite</h2>
        <div className="ps-projects-header">
          <h3 className="ps-projects-label">Проекты</h3>
          <button type="button" className="ps-circle-btn" onClick={() => createProjectMutation.mutate()} disabled={createProjectMutation.isPending} title='Создать проект'>+</button>
        </div>
      </div>

      <div className="ps-projects">
        {projects.length === 0 ? (
          <div className="ps-empty">Пока нет проектов</div>
        ) : (
          projects.map((project) => {
            const isActive = project.id === selectedProjectId
            return (
              <div key={project.id} className="ps-project-row">
                <button type="button" className={`ps-project-btn ${isActive ? 'active' : ''}`} onClick={() => setProject(project.id)}>
                  <span className="ps-project-name">{project.name}</span>
                </button>
                <button type="button" className="ps-delete-btn" onClick={() => handleDelete(project.id)} disabled={deleteProjectMutation.isPending} title='Удалить проект'>×</button>
              </div>
            )
          })
        )}
      </div>

      <div className="ps-footer">
        <button type="button" className="ps-theme-btn" onClick={toggleTheme}>
          {theme === 'dark' ? 'Светлая тема' : 'Темная тема'}
          <span className="ps-theme-state">{theme === 'dark' ? 'Dark' : 'Light'}</span>
        </button>

        <div className="ps-account">
          <div className="ps-account-left">
            <div className="ps-avatar">{user?.email?.charAt(0).toUpperCase() ?? 'U'}</div>
            <div className="ps-account-info">
              <div className="ps-email">{user?.email ?? '—'}</div>
              <div className="ps-account-sub">Аккаунт</div>
            </div>
          </div>

          <button type="button" className="ps-logout-btn" onClick={logout} title='Выйти'>Выйти</button>
        </div>
      </div>
    </aside>
  )
}
