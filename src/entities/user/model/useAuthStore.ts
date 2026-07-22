import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { authApi, type User } from '../api/authApi'

type AuthState = {
  user: User | null
  accessToken: string | null
  isAuth: boolean

  login: (credentials: { email: string; password: string }) => Promise<void>
  register: (credentials: { email: string; password: string }) => Promise<void>
  logout: () => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      accessToken: null,
      isAuth: false,

      login: async (credentials) => {
        const { user, accessToken } = await authApi.login(credentials)

        set({
          user,
          accessToken,
          isAuth: true,
        })
      },

      register: async (credentials) => {
        const { user, accessToken } = await authApi.register(credentials)

        set({
          user,
          accessToken,
          isAuth: true,
        })
      },

      logout: () => {
        set({
          user: null,
          accessToken: null,
          isAuth: false,
        })
      },
    }),
    {
      name: 'task-manager-auth',
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        accessToken: state.accessToken,
        isAuth: state.isAuth,
      }),
    },
  ),
)

