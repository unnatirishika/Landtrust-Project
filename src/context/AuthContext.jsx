
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import { supabase, supabaseConfigured } from '../lib/supabase.js'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [authLoading, setAuthLoading] = useState(true)
  const [profileLoading, setProfileLoading] = useState(false)
  const [authError, setAuthError] = useState(null)

  // Listen for login, logout and session changes.
  useEffect(() => {
    if (!supabaseConfigured || !supabase) {
      setAuthLoading(false)
      return
    }

    let active = true

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (active) {
        setSession(nextSession)
      }
    })

    supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return

      if (error) {
        setAuthError(error.message)
      }

      setSession(data.session)
      setAuthLoading(false)
    })

    return () => {
      active = false
      subscription.unsubscribe()
    }
  }, [])

  // Load the authenticated user's database profile.
  useEffect(() => {
    if (!supabase || !session?.user) {
      setProfile(null)
      setProfileLoading(false)
      return
    }

    let active = true

    async function loadProfile() {
      setProfileLoading(true)

      const { data, error } = await supabase
        .from('profiles')
        .select('id, display_name, role, is_demo')
        .eq('id', session.user.id)
        .maybeSingle()

      if (!active) return

      if (error) {
        setAuthError(error.message)
        setProfile(null)
      } else {
        setProfile(data)
        setAuthError(null)
      }

      setProfileLoading(false)
    }

    loadProfile()

    return () => {
      active = false
    }
  }, [session])

  const signUp = useCallback(async (displayName, email, password) => {
    if (!supabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.')
    }

    setAuthError(null)

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          display_name: displayName.trim(),
        },
      },
    })

    if (error) {
      setAuthError(error.message)
      throw error
    }

    return data
  }, [])

  const signIn = useCallback(async (email, password) => {
    if (!supabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.')
    }

    setAuthError(null)

    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    })

    if (error) {
      setAuthError(error.message)
      throw error
    }

    return data
  }, [])

  const signOut = useCallback(async () => {
    if (!supabaseConfigured || !supabase) {
      throw new Error('Supabase is not configured.')
    }

    setAuthError(null)

    const { error } = await supabase.auth.signOut()

    if (error) {
      setAuthError(error.message)
      throw error
    }

    setProfile(null)
  }, [])

  const value = useMemo(() => ({
    user: session?.user ?? null,
    session,
    profile,
    role: profile?.role ?? null,
    authLoading,
    profileLoading,
    authError,
    signUp,
    signIn,
    signOut,
  }), [
    session,
    profile,
    authLoading,
    profileLoading,
    authError,
    signUp,
    signIn,
    signOut,
  ])

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.')
  }

  return context
}
