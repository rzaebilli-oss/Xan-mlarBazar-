import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../api'
import { useAuth } from './AuthContext'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [unread, setUnread] = useState(0)

  const refresh = useCallback(async () => {
    if (!user) {
      setUnread(0)
      return
    }
    try {
      const data = await api('/notifications/unread-count')
      setUnread(data.unread || 0)
    } catch {
      /* səssiz keç */
    }
  }, [user])

  useEffect(() => {
    refresh()
    const timer = setInterval(refresh, 25000)
    return () => clearInterval(timer)
  }, [refresh])

  const value = useMemo(() => ({ unread, refresh, setUnread }), [unread, refresh])

  return <NotificationContext.Provider value={value}>{children}</NotificationContext.Provider>
}

export function useNotifications() {
  return useContext(NotificationContext)
}
