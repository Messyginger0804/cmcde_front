'use client'

import { useState, createContext, useContext } from 'react'
import { useAuth } from '@/auth/AuthProvider'
import SidebarNavigation from './Sidebar'
import LoadingScreen from './LoadingScreen'
import { ArrowLeftRight } from 'lucide-react'
import AuthHeader from './AuthHeader'

const SidebarContext = createContext()

export const useSidebar = () => {
  const context = useContext(SidebarContext)
  if (!context) throw new Error('useSidebar must be used within a SidebarProvider')
  return context
}

export default function AppLayout({ children }) {
  const { status } = useAuth()
  const [sidebarOpen, setSidebarOpen] = useState(true)

  if (status === 'loading') {
    return <LoadingScreen message="Authenticating..." />
  }

  return (
    <SidebarContext.Provider value={{ sidebarOpen, setSidebarOpen }}>
      <div className="min-h-screen bg-gray-900">
        {status === 'authenticated' && <SidebarNavigation />}

        {status === 'authenticated' && (
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className={`fixed top-1/2 -translate-y-1/2 p-2 rounded-full transition-all duration-300 z-50 ${sidebarOpen ? 'left-60' : 'left-12'} hover:bg-gray-800 bg-gray-700 text-white opacity-75 hover:opacity-100`}
          >
            <ArrowLeftRight size={24} />
          </button>
        )}

        {sidebarOpen && status === 'authenticated' && (
          <div className="fixed inset-0 bg-black/50 z-30 lg:hidden" onClick={() => setSidebarOpen(false)}></div>
        )}

        <main className={`${status === 'authenticated' ? (sidebarOpen ? 'lg:ml-64' : 'lg:ml-16') : ''} transition-all duration-300`}>
          {status === 'unauthenticated' && <AuthHeader title="Welcome" />}
          {children}
        </main>
      </div>
    </SidebarContext.Provider>
  )
}
