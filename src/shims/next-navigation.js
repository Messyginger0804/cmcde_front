import { useLocation, useNavigate } from 'react-router-dom'

export function useRouter() {
  const navigate = useNavigate()
  return {
    push: (to) => navigate(to),
    replace: (to) => navigate(to, { replace: true }),
    back: () => window.history.back(),
  }
}

export function usePathname() {
  const { pathname } = useLocation()
  return pathname
}

export function useSearchParams() {
  const { search } = useLocation()
  return new URLSearchParams(search)
}

export default { useRouter, usePathname, useSearchParams }

