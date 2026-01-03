"use client"

import type React from "react"

import { useState, useEffect, Suspense } from "react"
import { motion } from "framer-motion"
import { createClient } from "@/lib/supabase/client"
import { useRouter, useSearchParams } from "next/navigation"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { User, Lock, Mail, Phone, MessageSquare, Plus } from "lucide-react"

const FloatingIcon = ({ icon: Icon, delay, x, y }: { icon: any; delay: number; x: string; y: string }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0 }}
    animate={{
      opacity: [0.1, 0.3, 0.1],
      scale: [1, 1.2, 1],
      x: [0, 10, 0],
      y: [0, -10, 0],
    }}
    transition={{
      duration: 5,
      repeat: Number.POSITIVE_INFINITY,
      delay,
      ease: "easeInOut",
    }}
    className="absolute text-teal-400/20"
    style={{ left: x, top: y }}
  >
    <Icon size={48} />
  </motion.div>
)

function LoginContent() {
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isResending, setIsResending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()

  useEffect(() => {
    const msg = searchParams.get("message")
    const err = searchParams.get("error")
    if (msg) setMessage(msg)
    if (err) setError(err)
  }, [searchParams])

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        if (error.message.toLowerCase().includes("email not confirmed")) {
          setError("Please confirm your email before logging in.")
        } else {
          throw error
        }
        return
      }
      router.push("/")
      router.refresh()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsLoading(false)
    }
  }

  const handleResendEmail = async () => {
    if (!email) {
      setError("Please enter your email address first.")
      return
    }
    setIsResending(true)
    setError(null)
    setMessage(null)
    try {
      const { error } = await supabase.auth.resend({
        type: "signup",
        email,
        options: {
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      if (error) throw error
      setMessage("Verification email resent! Please check your inbox.")
    } catch (err: any) {
      setError(err.message)
    } finally {
      setIsResending(false)
    }
  }

  return (
    <CardContent>
      {message && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-4 p-3 rounded-md bg-blue-500/10 border border-blue-500/20 text-blue-400 text-sm text-center"
        >
          {message}
        </motion.div>
      )}
      <form onSubmit={handleLogin} className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="email" className="text-zinc-300">
            Email
          </Label>
          <div className="relative">
            <Mail className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
            <Input
              id="email"
              type="email"
              placeholder="name@example.com"
              className="pl-10 bg-white/5 border-white/10 text-white placeholder:text-zinc-600 focus:ring-teal-500/50"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="password" className="text-zinc-300">
            Password
          </Label>
          <div className="relative">
            <Lock className="absolute left-3 top-3 h-4 w-4 text-zinc-500" />
            <Input
              id="password"
              type="password"
              className="pl-10 bg-white/5 border-white/10 text-white focus:ring-teal-500/50"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
        </div>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            className="space-y-2"
          >
            <p className="text-sm text-red-400 font-medium">{error}</p>
            {error.toLowerCase().includes("confirm") && (
              <Button
                type="button"
                variant="link"
                className="p-0 h-auto text-xs text-teal-400 hover:text-teal-300"
                onClick={handleResendEmail}
                disabled={isResending}
              >
                {isResending ? "Resending..." : "Didn't get the email? Resend verification link"}
              </Button>
            )}
          </motion.div>
        )}
        <Button
          type="submit"
          className="w-full bg-gradient-to-r from-teal-500 to-blue-500 hover:from-teal-400 hover:to-blue-400 text-white font-semibold transition-all duration-300 shadow-lg shadow-teal-500/20"
          disabled={isLoading}
        >
          {isLoading ? "Signing in..." : "Sign In"}
        </Button>
      </form>
      <div className="mt-6 text-center text-sm">
        <span className="text-zinc-400">Don't have an account? </span>
        <Link href="/auth/sign-up" className="text-teal-400 hover:text-teal-300 font-medium transition-colors">
          Sign up
        </Link>
      </div>
    </CardContent>
  )
}

export default function LoginPage() {
  return (
    <div className="relative min-h-screen w-full flex items-center justify-center bg-zinc-950 overflow-hidden">
      {/* Background Gradients */}
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-teal-500/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      {/* Floating Icons */}
      <FloatingIcon icon={User} delay={0} x="10%" y="20%" />
      <FloatingIcon icon={Mail} delay={1} x="85%" y="15%" />
      <FloatingIcon icon={Phone} delay={2} x="15%" y="75%" />
      <FloatingIcon icon={MessageSquare} delay={3} x="80%" y="80%" />
      <FloatingIcon icon={Plus} delay={4} x="50%" y="10%" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="z-10 w-full max-w-md p-4"
      >
        <Card className="bg-white/5 border-white/10 backdrop-blur-xl shadow-2xl overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-teal-500 to-blue-500" />
          <CardHeader className="space-y-1 text-center">
            <CardTitle className="text-3xl font-bold tracking-tight text-white">Welcome back</CardTitle>
            <CardDescription className="text-zinc-400">Enter your credentials to access your contacts</CardDescription>
          </CardHeader>
          <Suspense fallback={<div className="p-8 text-center text-zinc-500 animate-pulse">Loading form...</div>}>
            <LoginContent />
          </Suspense>
        </Card>
      </motion.div>
    </div>
  )
}
