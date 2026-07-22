import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { useProjectStore } from '../../../entities/project/model/useProjectStore'
import { taskSchema } from '../../../entities/task/model/taskSchema'
import { z } from 'zod'
import { taskApi } from '../../../entities/task/api/taskApi'
import { useAuthStore } from '../../../entities/user/model/useAuthStore'

type FormData = z.infer<typeof taskSchema>

export const CreateTaskForm = ({ onCreated }: { onCreated?: () => void}) => {
  const queryClient = useQueryClient()

  const selectedProjectId = useProjectStore((s) => s.selectedProjectId)
  const userId = useAuthStore((state) => state.user?.id)

  const mutation = useMutation({
    mutationFn: taskApi.createTask,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks'] })
      if (onCreated) onCreated()
    },
  })
  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<FormData>({
    resolver: zodResolver(taskSchema),
    defaultValues: {
      status: 'todo',
      dueDate: '',
    }
  })

  const onSubmit = async (data: FormData) => {
    if (!selectedProjectId || !userId) {
      return
    }

    await mutation.mutateAsync({ ...data, projectId: selectedProjectId, userId })

    reset()
  }

  if (!selectedProjectId) {
    return <div className="task-form-note">Выберите проект</div>
  }

  return (
    <form className="task-form" onSubmit={handleSubmit(onSubmit)}>
      <input placeholder="Название задачи" {...register('title')} />
      <input type="date" {...register('dueDate')} />
      <button type='submit' disabled={mutation.isPending}>Create task</button>
      
      { errors.title && <p className="field-error">{ errors.title.message }</p>}
    </form>
  )
}
