import { useAuth as useAuthProvider } from '@/auth/AuthProvider'

export async function logout() {
  const { logout } = useAuthProvider()
  await logout()
  window.location.href = '/login'
}

export function useAuth() {
  return useAuthProvider()
}
