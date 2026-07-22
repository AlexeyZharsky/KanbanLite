import { zodResolver } from '@hookform/resolvers/zod'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useNavigate } from 'react-router-dom'
import { z } from 'zod'
import { useAuthStore } from '../../../../entities/user/model/useAuthStore'
import { registerSchema } from '../../../../entities/user/model/userSchema'

type FormData = z.infer<typeof registerSchema>

export const RegisterForm = () => {
  const navigate = useNavigate()
  const register = useAuthStore((state) => state.register)
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register: registerField,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(registerSchema),
  })

  const onSubmit = async (data: FormData) => {
    try {
      setError(null)
      setIsSubmitting(true)
      await register({ email: data.email, password: data.password })
      navigate('/')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка регистрации')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="auth-form"
    >
      <h2>Регистрация</h2>

      {error && (
        <p role='alert' className="form-alert">
          {error}
        </p>
      )}

      <input type='email' placeholder='Email' {...registerField('email')} />
      {errors.email && <p className="field-error">{errors.email.message}</p>}

      <input type='password' placeholder='Пароль' {...registerField('password')} />
      {errors.password && <p className="field-error">{errors.password.message}</p>}

      <input type='password' placeholder='Повторите пароль' {...registerField('confirmPassword')} />
      {errors.confirmPassword && <p className="field-error">{errors.confirmPassword.message}</p>}

      <button type='submit' disabled={isSubmitting}>
        {isSubmitting ? 'Создаём аккаунт...' : 'Зарегистрироваться'}
      </button>

      <p>
        Уже есть аккаунт? <Link to='/login'>Войти</Link>
      </p>
    </form>
  )
}
