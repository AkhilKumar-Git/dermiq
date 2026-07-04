"use client"

import { useEffect, useState } from "react"
import { createClient } from "@/lib/supabase/client"
import type { User } from "@supabase/supabase-js"

export interface UserProfile {
  id: string
  name: string
  role: "consumer" | "pro"
}

export const useUser = () => {
  const [user, setUser] = useState<User | null>(null)
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const supabase = createClient()

    const fetchProfile = async (u: User) => {
      const { data } = await supabase
        .from("profiles")
        .select("id, name, role")
        .eq("id", u.id)
        .single()
      setProfile(data as UserProfile | null)
    }

    supabase.auth.getUser().then(({ data: { user: u } }) => {
      setUser(u)
      if (u) fetchProfile(u).finally(() => setLoading(false))
      else setLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user ?? null
      setUser(u)
      if (u) fetchProfile(u)
      else setProfile(null)
    })

    return () => listener.subscription.unsubscribe()
  }, [])

  return { user, profile, loading }
}
