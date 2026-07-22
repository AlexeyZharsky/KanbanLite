import { baseApi } from '../../../shared/api/baseApi'

export type User = {
  id: string
  email: string
  password?: string
  role: 'admin' | 'user'
}

type AuthCredentials = {
  email: string
  password: string
}

type AuthResponse = {
  user: User
  accessToken: string
}

const normalizeEmail = (email: string) => email.trim().toLowerCase()

const hashPassword = async (password: string) => {
  const encoder = new TextEncoder()
  const data = encoder.encode(password)
  const digest = await crypto.subtle.digest('SHA-256', data)

  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

const comparePassword = async (plainPassword: string, storedPassword?: string) => {
  if (!storedPassword) {
    return false
  }

  if (plainPassword === storedPassword) {
    return true
  }

  const hashedPassword = await hashPassword(plainPassword)

  return hashedPassword === storedPassword
}

const createToken = () => crypto.randomUUID()

export const authApi = {
  login: async ({ email, password }: AuthCredentials): Promise<AuthResponse> => {
    const normalizedEmail = normalizeEmail(email)
    const { data } = await baseApi.get<User[]>('/users', {
      params: { email: normalizedEmail },
    })

    const user = data.find((candidate) => normalizeEmail(candidate.email) === normalizedEmail)

    if (!user) {
      throw new Error('Пользователь не найден')
    }

    const isPasswordValid = await comparePassword(password, user.password)

    if (!isPasswordValid) {
      throw new Error('Неверный email или пароль')
    }

    return {
      user: {
        ...user,
        password: undefined,
      },
      accessToken: createToken(),
    }
  },

  register: async ({ email, password }: AuthCredentials): Promise<AuthResponse> => {
    const normalizedEmail = normalizeEmail(email)
    const { data: existingUsers } = await baseApi.get<User[]>('/users', {
      params: { email: normalizedEmail },
    })

    if (existingUsers.length > 0) {
      throw new Error('Пользователь с таким email уже существует')
    }

    const hashedPassword = await hashPassword(password)
    const { data: createdUser } = await baseApi.post<User>('/users', {
      email: normalizedEmail,
      password: hashedPassword,
      role: 'user',
    })

    return {
      user: {
        ...createdUser,
        password: undefined,
      },
      accessToken: createToken(),
    }
  },
}
