'use client'

import { useEffect } from 'react'
import { useAuth } from '@/auth/AuthProvider'
import { useRouter } from 'next/navigation'
import LoadingScreen from '@/components/LoadingScreen'
import DashboardHeader from '@/components/DashboardHeader'

export default function Dashboard() {
  const { status, user } = useAuth()
  const router = useRouter()

  useEffect(() => { if (status === 'unauthenticated') router.push('/login') }, [status, router])

  if (status === 'loading') return <LoadingScreen message="Loading Dashboard..." />
  if (status === 'unauthenticated') return null

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <DashboardHeader title="Welcome to Your Dashboard" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-blue-500 transition-colors">
            <div className="text-blue-400 text-2xl mb-4">📋</div>
            <h3 className="text-xl font-semibold mb-2">Step 1: Upload VIN</h3>
            <p className="text-gray-300 text-sm mb-4">
              Start by uploading your vehicle&apos;s VIN number to retrieve vehicle data
            </p>
            <button
              onClick={() => router.push('/dashboard/vin-upload')}
              className="w-full bg-blue-600 hover:bg-blue-700 px-4 py-2 rounded-lg font-semibold transition duration-300"
            >
              Start Here →
            </button>
          </div>

          
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-green-500 transition-colors">
            <div className="text-green-400 text-2xl mb-4">📸</div>
            <h3 className="text-xl font-semibold mb-2">Step 2: Upload Images</h3>
            <p className="text-gray-300 text-sm mb-4">
              Upload and label images of vehicle damage for analysis
            </p>
            <button
              onClick={() => router.push('/dashboard/image-upload')}
              className="w-full bg-green-600 hover:bg-green-700 px-4 py-2 rounded-lg font-semibold transition duration-300"
            >
              Upload Images →
            </button>
          </div>

          
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-purple-500 transition-colors">
            <div className="text-purple-400 text-2xl mb-4">🤖</div>
            <h3 className="text-xl font-semibold mb-2">Step 3: Ask AI</h3>
            <p className="text-gray-300 text-sm mb-4">
              Get AI-powered repair estimates and recommendations
            </p>
            <button
              onClick={() => router.push('/dashboard/ask-ai')}
              className="w-full bg-purple-600 hover:bg-purple-700 px-4 py-2 rounded-lg font-semibold transition duration-300"
            >
              Ask AI →
            </button>
          </div>

          
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-yellow-500 transition-colors">
            <div className="text-yellow-400 text-2xl mb-4">💬</div>
            <h3 className="text-xl font-semibold mb-2">Step 4: Send Feedback</h3>
            <p className="text-gray-300 text-sm mb-4">
              Provide feedback on AI responses to help improve the system
            </p>
            <button
              onClick={() => router.push('/dashboard/feedback')}
              className="w-full bg-yellow-600 hover:bg-yellow-700 px-4 py-2 rounded-lg font-semibold transition duration-300"
            >
              Give Feedback →
            </button>
          </div>

          
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-indigo-500 transition-colors">
            <div className="text-indigo-400 text-2xl mb-4">🗄️</div>
            <h3 className="text-xl font-semibold mb-2">Database</h3>
            <p className="text-gray-300 text-sm mb-4">
              View and manage your vehicle data and job history
            </p>
            <button
              onClick={() => router.push('/database')}
              className="w-full bg-indigo-600 hover:bg-indigo-700 px-4 py-2 rounded-lg font-semibold transition duration-300"
            >
              View Database →
            </button>
          </div>

          
          <div className="bg-gray-800 rounded-lg p-6 border border-gray-700 hover:border-teal-500 transition-colors">
            <div className="text-teal-400 text-2xl mb-4">📊</div>
            <h3 className="text-xl font-semibold mb-2">Quote History</h3>
            <p className="text-gray-300 text-sm mb-4">
              Review your previous quotes and estimates
            </p>
            <button
              onClick={() => router.push('/quotes/history')}
              className="w-full bg-teal-600 hover:bg-teal-700 px-4 py-2 rounded-lg font-semibold transition duration-300"
            >
              View History →
            </button>
          </div>
        </div>

        
        <div className="mt-8 bg-gray-800 rounded-lg p-4 sm:p-6 border border-gray-700">
          <h3 className="text-lg font-semibold mb-4">Session Information</h3>
          <div className="text-sm text-gray-300">
            <p><strong>Email:</strong> {user?.email}</p>
            <p><strong>Role:</strong> {user?.role || 'User'}</p>
          </div>
        </div>
      </div>
    </div>
  )
}
