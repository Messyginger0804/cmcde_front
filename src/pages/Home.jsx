'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '@/auth/AuthProvider'
import LoadingScreen from '@/components/LoadingScreen'

export default function Home() {
  const router = useRouter()
  const { status } = useAuth()

  useEffect(() => {
    if (status === 'loading') return
    if (status === 'authenticated') router.push('/dashboard')
    else router.push('/login')
  }, [status, router])

  return <LoadingScreen message="Loading CM Truck Est..." />
}
