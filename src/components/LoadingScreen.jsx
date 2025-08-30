'use client'

export default function LoadingScreen({ message = 'Loading...' }) {
  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="flex flex-col items-center space-y-8">
        <div className="relative w-40 h-40 flex items-center justify-center">
          <div className="absolute inset-0 rounded-full border-4 border-blue-500/30"></div>
          <div className="absolute inset-0 rounded-full border-t-4 border-b-4 border-blue-500 animate-spin-slow"></div>
          <div className="relative w-32 h-32 animate-pulse">
            <img src="/logo.jpeg" alt="Logo" className="rounded-full object-cover shadow-lg w-32 h-32" />
          </div>
        </div>
        <div className="text-center">
          <h2 className="text-2xl font-semibold text-white tracking-wider mb-2">{message}</h2>
          <div className="flex items-center justify-center space-x-2">
            <div className="animate-bounce delay-0 h-2.5 w-2.5 bg-blue-400 rounded-full"></div>
            <div className="animate-bounce delay-150 h-2.5 w-2.5 bg-blue-400 rounded-full"></div>
            <div className="animate-bounce delay-300 h-2.5 w-2.5 bg-blue-400 rounded-full"></div>
          </div>
        </div>
      </div>
    </div>
  )
}

export function LoadingSpinner({ size = 'medium', message = '' }) {
  const sizeClasses = {
    small: 'h-4 w-4',
    medium: 'h-6 w-6',
    large: 'h-8 w-8',
  }
  return (
    <div className="flex items-center justify-center space-x-2">
      <div className={`animate-spin rounded-full border-2 border-transparent border-t-blue-500 border-r-blue-500 ${sizeClasses[size]}`}></div>
      {message && <span className="text-gray-300 text-sm">{message}</span>}
    </div>
  )
}

export function ButtonLoading({ children, loading = false, loadingText = 'Loading...' }) {
  return loading ? (
    <div className="flex items-center justify-center space-x-2">
      <div className="animate-spin rounded-full h-4 w-4 border-2 border-transparent border-t-white border-r-white"></div>
      <span>{loadingText}</span>
    </div>
  ) : (
    children
  )
}

