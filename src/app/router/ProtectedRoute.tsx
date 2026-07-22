import { Navigate } from 'react-router-dom'
import { useAuthStore } from '../../entities/user/model/useAuthStore'
import { type JSX } from 'react'

export const ProtectedRoute = ({ children }: { children: JSX.Element }) => {
  const isAuth = useAuthStore((state) => state.isAuth)

  if (!isAuth) {
    return <Navigate to='login' replace/>
  }

  return children
}