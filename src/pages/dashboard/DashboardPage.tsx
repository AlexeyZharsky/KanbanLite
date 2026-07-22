import { useMemo, useState } from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { projectApi, type Project } from '../../entities/project/api/projectApi'
import { useProjectStore } from '../../entities/project/model/useProjectStore'
import { taskApi, type Task } from '../../entities/task/api/taskApi'
import { useAuthStore } from '../../entities/user/model/useAuthStore'
import { CreateTaskForm } from '../../features/create-task/ui/CreateTaskForm'
import { KanbanBoard } from '../../widgets/kanban/KanbanBoard'
import './DashboardPage.css'

export const DashboardPage = () => {
  const user = useAuthStore((state) => state.user)
  const queryClient = useQueryClient()
  const [editingProjectId, setEditingProjectId] = useState<string | null>(null)
  const [editingProjectName, setEditingProjectName] = useState('')

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ['projects'],
    queryFn: projectApi.getProjects,
  })

  const selectedProjectId = useProjectStore((s) => s.selectedProjectId)

  const { data: tasks = [], isLoading } = useQuery<Task[]>({
    queryKey: ['tasks'],
    queryFn: taskApi.getTasks,
  })

  const renameProjectMutation = useMutation({
    mutationFn: ({ id, name }: { id: string; name: string }) => projectApi.updateProject(id, name),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['projects'] })
      setEditingProjectId(null)
      setEditingProjectName('')
    },
  })

  const filteredTasks = useMemo(() => {
    if (!selectedProjectId) return []
    return tasks.filter((task) => task.projectId === selectedProjectId && task.userId === user?.id)
  }, [selectedProjectId, tasks, user?.id])

  const selectedProject = projects.find((project) => project.id === selectedProjectId)

  if (isLoading) {
    return <div className="container dashboard-container">Загрузка...</div>
  }

  return (
    <div className="container dashboard-container">
      <div className="dashboard-header">
        <div>
          {selectedProject ? (
            editingProjectId === selectedProject.id ? (
              <input
                value={editingProjectName}
                onChange={(e) => setEditingProjectName(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault()
                    if (editingProjectName.trim()) {
                      renameProjectMutation.mutate({ id: selectedProject.id, name: editingProjectName.trim() })
                    }
                  }
                  if (e.key === 'Escape') {
                    setEditingProjectId(null)
                    setEditingProjectName('')
                  }
                }}
                className="dashboard-title-input"
                autoFocus
              />
            ) : (
              <h1
                className="dashboard-title"
                onClick={() => {
                  setEditingProjectId(selectedProject.id)
                  setEditingProjectName(selectedProject.name)
                }}
                title='Нажмите для переименования проекта'
              >
                {selectedProject.name}
              </h1>
            )
          ) : (
            <h1 className="dashboard-title">Выберите проект</h1>
          )}
        </div>
        <div />
      </div>

      {selectedProjectId ? (
        <div className="dashboard-content">
          <CreateTaskForm />
          {filteredTasks.length === 0 ? (
            <div className="empty-state">
              В этом проекте пока нет задач. Добавьте первую задачу.
            </div>
          ) : (
            <KanbanBoard tasks={filteredTasks} />
          )}
        </div>
      ) : (
        <div className="dashboard-content empty-state">
          Выберите проект, чтобы видеть задачи и работать с канбаном.
        </div>
      )}
    </div>
  )
}
