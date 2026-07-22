import { useEffect, useState, type ReactNode } from 'react'
import { ProjectSidebar } from './ProjectSidebar'
import './MainLayout.css'

export const MainLayout = ({ children }: { children: ReactNode }) => {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light'
    return (window.localStorage.getItem('theme') as 'light' | 'dark' | null) || 'light'
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    window.localStorage.setItem('theme', theme)
  }, [theme])

  return (
    <div className={`app-page ${theme === 'dark' ? 'dark' : 'light'}`}>
      <div className="app-shell">
        <ProjectSidebar theme={theme} toggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />

        <main className="app-main">
          {children}
        </main>
      </div>
    </div>
  )
}