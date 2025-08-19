"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/auth-context"
import { Loader2 } from "lucide-react"

export default function DashboardPage() {
  const { user, loading } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!loading) {
      if (!user) {
        router.push("/auth/login")
      } else {
        // Redirect based on user role
        switch (user.role) {
          case "student":
            router.push("/dashboard/student")
            break
          case "instructor":
            router.push("/dashboard/instructor")
            break
          case "admin":
            router.push("/dashboard/admin")
            break
          default:
            router.push("/dashboard/student")
        }
      }
    }
  }, [user, loading, router])

  return (
    <div className="min-h-screen flex items-center justify-center">
      <Loader2 className="h-8 w-8 animate-spin" />
    </div>
  )
}
