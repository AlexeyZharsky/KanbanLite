import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useAuthStore } from '../../../../entities/user/model/useAuthStore'
import { loginSchema } from '../../../../entities/user/model/userSchema'

type FormData = z.infer<typeof loginSchema>

export const LoginForm = () => {
  const navigate = useNavigate()
  const login = useAuthStore((state) => state.login)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(loginSchema),
  })

  const onSubmit = async (data: FormData) => {
    try {
      setError(null)
      setIsSubmitting(true)
      await login(data)
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка авторизации')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="auth-form"
    >
      <h2>Вход</h2>

      <input type='email' placeholder='Email' {...register('email')} />
      {errors.email && <p className="field-error">{errors.email.message}</p>}

      <input type='password' placeholder='Пароль' {...register('password')} />
      {errors.password && <p className="field-error">{errors.password.message}</p>}

      {error && (
        <p role='alert' className="form-alert">
          {error}
        </p>
      )}

      <button type='submit' disabled={isSubmitting}>
        {isSubmitting ? 'Входим...' : 'Войти'}
      </button>

      <p>
        Нет аккаунта? <Link to='/register'>Зарегистрироваться</Link>
      </p>
    </form>
  )
}
