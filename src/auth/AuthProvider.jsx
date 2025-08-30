'use client'

import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [status, setStatus] = useState('unauthenticated') // 'loading' | 'authenticated' | 'unauthenticated'
  const [user, setUser] = useState(null)

  useEffect(() => {
    // Load from localStorage
    const raw = localStorage.getItem('cmcde_user')
    if (raw) {
      try {
        const u = JSON.parse(raw)
        setUser(u)
        setStatus('authenticated')
      } catch {
        setStatus('unauthenticated')
      }
    } else {
      setStatus('unauthenticated')
    }
  }, [])

  const login = async (email, _password) => {
    const u = { email }
    localStorage.setItem('cmcde_user', JSON.stringify(u))
    setUser(u)
    setStatus('authenticated')
    return { ok: true }
  }

  const logout = async () => {
    localStorage.removeItem('cmcde_user')
    setUser(null)
    setStatus('unauthenticated')
  }

  const value = useMemo(() => ({ status, user, login, logout }), [status, user])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}

