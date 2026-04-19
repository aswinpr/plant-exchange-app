import { create } from 'zustand'

const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,

  // called on login/register success
  setUser: (user, tokens) => {
    localStorage.setItem('access_token', tokens.access)
    localStorage.setItem('refresh_token', tokens.refresh)
    set({ user, isAuthenticated: true })
  },

  // called on logout
  logout: () => {
    localStorage.removeItem('access_token')
    localStorage.removeItem('refresh_token')
    set({ user: null, isAuthenticated: false })
  },

  // called on app load to restore session
  setLoading: (isLoading) => set({ isLoading }),
  setUserOnly: (user) => set({ user, isAuthenticated: true }),
}))

export default useAuthStore