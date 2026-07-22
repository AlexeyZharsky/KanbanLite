import { useEffect } from 'react'
import { AppRouter } from './router/AppRouter'

const App = () => {
  useEffect(() => {
    const savedTheme = window.localStorage.getItem('theme')

    if (savedTheme === 'dark' || savedTheme === 'light') {
      document.documentElement.setAttribute('data-theme', savedTheme)
    }
  }, [])

  return <AppRouter />
}

export default App
