import { Navigate } from 'react-router-dom'
import type { JSX } from 'react'
import { useAuthStore } from '../../entities/user/model/useAuthStore'

export const GuestRoute = ({ children }: { children: JSX.Element }) => {
  const isAuth = useAuthStore((state) => state.isAuth)

  if (isAuth) {
    return <Navigate to='/' replace />
  }

  return children
}
