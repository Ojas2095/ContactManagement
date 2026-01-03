"use client"

import { useState, useEffect } from "react"
import { ContactForm } from "@/components/contact-form"
import { ContactList } from "@/components/contact-list"
import { ContactStats } from "@/components/contact-stats"
import { motion, AnimatePresence } from "framer-motion"
import { UserPlus, LayoutDashboard, Settings, LogOut, Users, UserIcon } from "lucide-react"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { useRouter } from "next/navigation"

export default function HomePage() {
  const [refreshTrigger, setRefreshTrigger] = useState(0)
  const [activeTab, setActiveTab] = useState<"dashboard" | "add">("dashboard")
  const [user, setUser] = useState<any>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const getUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (!user) {
        router.push("/auth/login")
      } else {
        setUser(user)
      }
    }
    getUser()
  }, [router, supabase])

  const handleContactAdded = () => {
    setRefreshTrigger((prev) => prev + 1)
    setActiveTab("dashboard") // Switch back to dashboard after adding
  }

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    router.push("/auth/login")
    router.refresh()
  }

  return (
    <div className="min-h-screen bg-[#050505] text-foreground font-sans selection:bg-primary/30">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/20 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 rounded-full blur-[120px]" />
      </div>

      <div className="relative flex min-h-screen">
        {/* Sidebar */}
        <aside className="hidden md:flex flex-col w-64 border-r border-white/10 bg-black/40 backdrop-blur-md p-6">
          <div className="flex items-center gap-3 mb-10 px-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center font-bold text-black">C</div>
            <span className="text-xl font-bold tracking-tight">CONTACTS</span>
          </div>

          {user && (
            <div className="mb-8 px-2 py-3 glass-card border-white/5 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <UserIcon size={14} className="text-zinc-400" />
              </div>
              <div className="flex-1 overflow-hidden">
                <p className="text-xs font-medium text-white truncate">{user.email}</p>
                <p className="text-[10px] text-zinc-500 uppercase tracking-widest">Personal Account</p>
              </div>
            </div>
          )}

          <nav className="flex-1 space-y-2">
            <Button
              variant={activeTab === "dashboard" ? "secondary" : "ghost"}
              className="w-full justify-start gap-3"
              onClick={() => setActiveTab("dashboard")}
            >
              <LayoutDashboard size={18} /> Dashboard
            </Button>
            <Button
              variant={activeTab === "add" ? "secondary" : "ghost"}
              className="w-full justify-start gap-3"
              onClick={() => setActiveTab("add")}
            >
              <UserPlus size={18} /> Add Contact
            </Button>
            <Button variant="ghost" className="w-full justify-start gap-3">
              <Users size={18} /> Teams
            </Button>
          </nav>

          <div className="mt-auto pt-6 border-t border-white/10 space-y-2">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-muted-foreground"
              onClick={() => router.push("/settings")}
            >
              <Settings size={18} /> Settings
            </Button>
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-destructive/80 hover:text-destructive"
              onClick={handleSignOut}
            >
              <LogOut size={18} /> Sign Out
            </Button>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-4 md:p-8 lg:p-12 overflow-y-auto">
          <div className="max-w-7xl mx-auto">
            <header className="flex items-center justify-between mb-10">
              <div>
                <motion.h1
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-4xl font-bold tracking-tight mb-2"
                >
                  {activeTab === "dashboard" ? "Dashboard" : "New Contact"}
                </motion.h1>
                <motion.p
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="text-muted-foreground"
                >
                  {activeTab === "dashboard"
                    ? "Welcome back. Here's what's happening with your contacts."
                    : "Create a new entry in your contact database."}
                </motion.p>
              </div>

              {activeTab === "dashboard" && (
                <Button onClick={() => setActiveTab("add")} className="hidden sm:flex gap-2">
                  <UserPlus size={18} /> Create New
                </Button>
              )}
            </header>

            <AnimatePresence mode="wait">
              {activeTab === "dashboard" ? (
                <motion.div
                  key="dashboard"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-8"
                >
                  <ContactStats refreshTrigger={refreshTrigger} />
                  <ContactList refreshTrigger={refreshTrigger} />
                </motion.div>
              ) : (
                <motion.div
                  key="add"
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="max-w-2xl"
                >
                  <ContactForm onSuccess={handleContactAdded} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </main>
      </div>
    </div>
  )
}
