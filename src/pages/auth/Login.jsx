'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useAuth } from '@/auth/AuthProvider'
import { showErrorSwal, showSuccessSwal } from '@/utils/alertHandlers'
import LoadingScreen from '@/components/LoadingScreen'
import AuthHeader from '@/components/AuthHeader'

export default function Login() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { status, login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [currentForm, setCurrentForm] = useState('login')

  useEffect(() => { if (status === 'authenticated') router.push('/dashboard') }, [status, router])
  useEffect(() => { if (searchParams.get('form') === 'forgot') setCurrentForm('forgotPassword') }, [searchParams])

  const handleLogin = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      const result = await login(email, password)
      if (result?.ok && !result?.error) {
        showSuccessSwal('Success!', 'You have logged in successfully.')
        window.location.href = '/dashboard'
      } else {
        showErrorSwal('Error!', result?.error || 'Invalid email or password.')
      }
    } catch (error) {
      showErrorSwal('Error!', 'Something went wrong. Please try again later.')
    } finally {
      setLoading(false)
    }
  }

  const ForgotPasswordForm = ({ setCurrentForm }) => {
    const [forgotEmail, setForgotEmail] = useState('')
    const [forgotLoading, setForgotLoading] = useState(false)
    const handleForgotPasswordSubmit = async (e) => {
      e.preventDefault()
      setForgotLoading(true)
      try {
        const res = await fetch('/api/auth/forgot-password', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: forgotEmail }) })
        if (res.ok) {
          showSuccessSwal('Email Sent', 'Check your inbox for reset instructions.')
          setCurrentForm('login')
        } else {
          const errorData = await res.json()
          showErrorSwal('Error', errorData.message || 'Something went wrong.')
        }
      } catch (error) {
        showErrorSwal('Error', error.message || 'Something went wrong.')
      } finally {
        setForgotLoading(false)
      }
    }
    return (
      <>
        <h2 className="text-xl sm:text-2xl font-bold mb-6 text-white text-center">Forgot Password</h2>
        <form onSubmit={handleForgotPasswordSubmit}>
          <input type="email" placeholder="Enter your email" value={forgotEmail} onChange={(e) => setForgotEmail(e.target.value)} className="w-full p-3 mb-4 text-black rounded bg-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent" required disabled={forgotLoading} />
          <button type="submit" disabled={forgotLoading} className="w-full py-3 bg-indigo-600 rounded hover:bg-indigo-700 text-white transition duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed">{forgotLoading ? 'Sending...' : 'Send Reset Link'}</button>
        </form>
        <div className="mt-4 text-center">
          <button onClick={() => setCurrentForm('login')} className="text-indigo-400 hover:text-indigo-300 text-sm underline">Back to Login</button>
        </div>
      </>
    )
  }

  if (status === 'loading') return <LoadingScreen message="Loading session..." />

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-gray-900 text-white">
      <video className="absolute inset-0 object-cover w-full h-full" src="/login.mp4" autoPlay loop muted></video>
      <div className="absolute inset-0 bg-black/50 z-10"></div>
      <div className="relative z-20 bg-black/20 p-6 sm:p-10 rounded-lg shadow-lg backdrop-blur-md max-w-md w-full border border-gray-700">
        {currentForm === 'login' && (
          <>
            <AuthHeader title="Welcome Back" />
            <form onSubmit={handleLogin}>
              <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 mb-4 text-black rounded bg-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent" required disabled={loading} />
              <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 mb-6 text-black rounded bg-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent" required disabled={loading} />
              <button type="submit" disabled={loading} className="w-full py-3 bg-indigo-600 rounded hover:bg-indigo-700 text-white transition duration-300 ease-in-out disabled:opacity-50 disabled:cursor-not-allowed">{loading ? 'Signing In...' : 'Sign In'}</button>
            </form>
            <div className="mt-4 text-center">
              <button onClick={() => setCurrentForm('forgotPassword')} className="text-indigo-400 hover:text-indigo-300 text-sm underline">Forgot your password?</button>
            </div>
            <div className="mt-6 mb-6 flex items-center">
              <div className="flex-grow h-px bg-gray-600"></div>
              <span className="px-4 text-gray-400 text-sm">or</span>
              <div className="flex-grow h-px bg-gray-600"></div>
            </div>
            <div className="text-center">
              <p className="text-gray-300 text-sm">Don't have an account? <a href="#" className="text-indigo-400 hover:text-indigo-300 underline">Register</a></p>
            </div>
          </>
        )}

        {currentForm === 'forgotPassword' && (
          <ForgotPasswordForm setCurrentForm={setCurrentForm} />
        )}
      </div>
    </div>
  )
}
