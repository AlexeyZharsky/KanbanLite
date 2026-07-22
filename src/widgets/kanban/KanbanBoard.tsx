import { DragDropContext, Droppable, Draggable } from '@hello-pangea/dnd'
import type { DropResult } from '@hello-pangea/dnd'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { taskApi } from '../../entities/task/api/taskApi'
import type { Task } from '../../entities/task/api/taskApi'
import './KanbanBoard.css'

const columnLabels: Record<Task['status'], string> = {
  todo: 'К работе',
  in_progress: 'В процессе',
  done: 'Готово',
}

export const KanbanBoard = ({ tasks }: {tasks: Task[]}) => {
  const queryClient = useQueryClient()
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null)
  const [editingTitle, setEditingTitle] = useState('')

  const mutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: Task['status'] }) =>
      taskApi.updateTask(id, { status }),
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] })

      const previousTasks = queryClient.getQueryData<Task[]>(['tasks'])

      if (previousTasks) {
        queryClient.setQueryData<Task[]>(['tasks'], previousTasks.map((task) =>
          task.id === id ? { ...task, status } : task
        ))
      }

      return { previousTasks }
    },
    onError: (_err, _variables, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(['tasks'], context.previousTasks)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
    },
  })

  const titleMutation = useMutation({
    mutationFn: ({ id, title }: { id: string; title: string }) =>
      taskApi.updateTask(id, { title }),
    onMutate: async ({ id, title }) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] })
      const previousTasks = queryClient.getQueryData<Task[]>(['tasks'])

      if (previousTasks) {
        queryClient.setQueryData<Task[]>(['tasks'], previousTasks.map((task) =>
          task.id === id ? { ...task, title } : task
        ))
      }

      return { previousTasks }
    },
    onError: (_err, _variables, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(['tasks'], context.previousTasks)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      setEditingTaskId(null)
      setEditingTitle('')
    },
  })

  const deleteMutation = useMutation({
    mutationFn: taskApi.deleteTask,
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['tasks'] })
      const previousTasks = queryClient.getQueryData<Task[]>(['tasks'])

      if (previousTasks) {
        queryClient.setQueryData<Task[]>(['tasks'], previousTasks.filter((t) => t.id !== id))
      }

      return { previousTasks }
    },
    onError: (_err, _variables, context) => {
      if (context?.previousTasks) {
        queryClient.setQueryData(['tasks'], context.previousTasks)
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      setConfirmDeleteId(null)
    },
  })

  const grouped = {
    todo: tasks.filter((t) => t.status === 'todo'),
    in_progress: tasks.filter((t) => t.status === 'in_progress'),
    done: tasks.filter((t) => t.status === 'done'),
  }

  const OnDragEnd = (result: DropResult) => {
    if (!result.destination) return

    mutation.mutate({
      id: result.draggableId,
      status: result.destination.droppableId as Task['status'],
    })
  }

  return (
    <DragDropContext onDragEnd={OnDragEnd}>
      <div className="kanban-board">
        {Object.entries(grouped).map(([status, items]) => (
          <Droppable droppableId={status} key={status}>
            {(provided, snapshot) => (
              <div
                ref={provided.innerRef}
                {...provided.droppableProps}
                className={`kanban-column ${snapshot.isDraggingOver ? 'is-dragging-over' : ''}`}
              >
                <div className="kanban-column-header">
                  <h3>{columnLabels[status as Task['status']]}</h3>
                  <span>{items.length}</span>
                </div>

                {items.length === 0 ? (
                  <div className="kanban-empty">Пока пусто</div>
                ) : null}

                {items.map((task, index) => (
                  <Draggable
                    draggableId={task.id}
                    index={index}
                    key={task.id}
                  >
                    {(provided, snapshot) => (
                      <div
                        ref={provided.innerRef}
                        {...provided.draggableProps}
                        {...provided.dragHandleProps}
                        className={`kanban-card ${snapshot.isDragging ? 'is-dragging' : ''}`}
                        style={provided.draggableProps.style}
                      >
                        <div className="kanban-card-header">
                          {editingTaskId === task.id ? (
                            <input
                              className="kanban-title-input"
                              value={editingTitle}
                              onChange={(e) => setEditingTitle(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  e.preventDefault()
                                  if (editingTitle.trim()) titleMutation.mutate({ id: task.id, title: editingTitle.trim() })
                                }
                                if (e.key === 'Escape') {
                                  setEditingTaskId(null)
                                  setEditingTitle('')
                                }
                              }}
                              autoFocus
                            />
                          ) : (
                            <span
                              className="kanban-card-title"
                              onClick={() => {
                                setEditingTaskId(task.id)
                                setEditingTitle(task.title)
                              }}
                              title='Нажмите для переименования'
                            >
                              {task.title}
                            </span>
                          )}
                          <button
                            type="button"
                            className="kanban-delete-btn"
                            onClick={() => setConfirmDeleteId(task.id)}
                            disabled={deleteMutation.isPending}
                            title="Удалить задачу"
                          >
                            ×
                          </button>
                        </div>

                        {task.dueDate ? (
                          <div className="kanban-date">
                            Срок: {task.dueDate}
                          </div>
                        ) : null}

                        {confirmDeleteId === task.id ? (
                          <div className="kanban-confirm">
                            <button
                              type="button"
                              className="danger"
                              onClick={() => deleteMutation.mutate(task.id)}
                            >
                              Удалить
                            </button>
                            <button
                              type="button"
                              className="secondary"
                              onClick={() => setConfirmDeleteId(null)}
                            >
                              Отмена
                            </button>
                          </div>
                        ) : null}
                      </div>
                    )}
                  </Draggable>
                ))}

                {provided.placeholder}
              </div>
            )}

          </Droppable>
        ))}

      </div>
    </DragDropContext>
  )
}
