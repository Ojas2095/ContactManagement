"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Trash2, ArrowUpDown, Edit, Search, Download, Filter } from "lucide-react"
import { EditContactDialog } from "./edit-contact-dialog"
import { Checkbox } from "@/components/ui/checkbox"
import { motion, AnimatePresence } from "framer-motion"
import { Users } from "lucide-react"

interface Contact {
  id: number
  name: string
  email: string
  phone: string
  message: string | null
  created_at: string
}

type SortField = "name" | "email" | "created_at"
type SortOrder = "asc" | "desc"

interface ContactListProps {
  refreshTrigger: number
}

export function ContactList({ refreshTrigger }: ContactListProps) {
  const [contacts, setContacts] = useState<Contact[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [sortField, setSortField] = useState<SortField>("created_at")
  const [sortOrder, setSortOrder] = useState<SortOrder>("desc")
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [editingContact, setEditingContact] = useState<Contact | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [selectedIds, setSelectedIds] = useState<number[]>([])

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery)
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery])

  const fetchContacts = async () => {
    setIsLoading(true)
    try {
      const params = new URLSearchParams()
      if (debouncedSearch) {
        params.append("search", debouncedSearch)
      }

      const response = await fetch(`/api/contacts?${params.toString()}`)
      const result = await response.json()

      if (result.success) {
        setContacts(result.data)
      } else {
        console.error("[v0] Failed to fetch contacts:", result.error)
      }
    } catch (error) {
      console.error("[v0] Error fetching contacts:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchContacts()
  }, [refreshTrigger, debouncedSearch])

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this contact?")) {
      return
    }

    try {
      const response = await fetch(`/api/contacts/${id}`, {
        method: "DELETE",
      })

      const result = await response.json()

      if (result.success) {
        setContacts((prev) => prev.filter((contact) => contact.id !== id))
      } else {
        alert(result.error || "Failed to delete contact")
      }
    } catch (error) {
      console.error("[v0] Error deleting contact:", error)
      alert("An error occurred while deleting the contact")
    }
  }

  const handleEdit = (contact: Contact) => {
    setEditingContact(contact)
    setIsEditDialogOpen(true)
  }

  const handleEditSuccess = () => {
    fetchContacts()
  }

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc")
    } else {
      setSortField(field)
      setSortOrder("asc")
    }
  }

  const sortedContacts = [...contacts].sort((a, b) => {
    let aValue: string | number = a[sortField] || ""
    let bValue: string | number = b[sortField] || ""

    if (sortField === "created_at") {
      aValue = new Date(aValue).getTime()
      bValue = new Date(bValue).getTime()
    } else {
      aValue = aValue.toString().toLowerCase()
      bValue = bValue.toString().toLowerCase()
    }

    if (aValue < bValue) return sortOrder === "asc" ? -1 : 1
    if (aValue > bValue) return sortOrder === "asc" ? 1 : -1
    return 0
  })

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const handleClearSearch = () => {
    setSearchQuery("")
  }

  const toggleSelectAll = () => {
    if (selectedIds.length === contacts.length) {
      setSelectedIds([])
    } else {
      setSelectedIds(contacts.map((c) => c.id))
    }
  }

  const toggleSelect = (id: number) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
  }

  const exportToCSV = () => {
    const dataToExport = selectedIds.length > 0 ? contacts.filter((c) => selectedIds.includes(c.id)) : contacts

    const headers = ["Name", "Email", "Phone", "Message", "Date"]
    const rows = dataToExport.map((c) => [
      c.name,
      c.email,
      c.phone,
      c.message || "",
      new Date(c.created_at).toLocaleDateString(),
    ])

    const csvContent = [headers, ...rows].map((e) => e.join(",")).join("\n")
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
    const link = document.createElement("a")
    const url = URL.createObjectURL(blob)
    link.setAttribute("href", url)
    link.setAttribute("download", "contacts_export.csv")
    link.style.visibility = "hidden"
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const bulkDelete = async () => {
    if (!confirm(`Are you sure you want to delete ${selectedIds.length} contacts?`)) return

    // In a real app, you'd have a bulk delete API.
    // For now, we'll delete them sequentially or mock it if needed.
    // Assuming backend supports bulk delete or we just filter locally for this demo
    try {
      await Promise.all(selectedIds.map((id) => fetch(`/api/contacts/${id}`, { method: "DELETE" })))
      setContacts((prev) => prev.filter((c) => !selectedIds.includes(c.id)))
      setSelectedIds([])
    } catch (error) {
      console.error("[v0] Bulk delete failed", error)
    }
  }

  if (isLoading) {
    return (
      <div className="glass-card rounded-2xl p-8 flex flex-col items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mb-4" />
        <p className="text-muted-foreground font-medium">Fetching your network...</p>
      </div>
    )
  }

  return (
    <>
      <div className="space-y-4">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-card p-4 rounded-xl border-white/5">
          <div className="relative w-full sm:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="text"
              placeholder="Search by name, email or phone..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 glass-input border-white/5"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <AnimatePresence>
              {selectedIds.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20 }}
                  className="flex items-center gap-2"
                >
                  <Button variant="destructive" size="sm" onClick={bulkDelete} className="gap-2">
                    <Trash2 size={14} /> Delete ({selectedIds.length})
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>

            <Button variant="outline" size="sm" onClick={exportToCSV} className="glass-btn gap-2 bg-transparent">
              <Download size={14} /> Export CSV
            </Button>
            <Button variant="outline" size="sm" className="glass-btn gap-2 bg-transparent">
              <Filter size={14} /> Filters
            </Button>
          </div>
        </div>

        <div className="glass-card rounded-2xl overflow-hidden border-white/5">
          {contacts.length === 0 ? (
            <div className="text-center py-20">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-white/5 mb-4">
                <Users className="text-muted-foreground" size={24} />
              </div>
              <h3 className="text-lg font-semibold">No contacts found</h3>
              <p className="text-muted-foreground">Start growing your network today.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader className="bg-white/5">
                  <TableRow className="border-white/5 hover:bg-transparent">
                    <TableHead className="w-[50px]">
                      <Checkbox
                        checked={selectedIds.length === contacts.length && contacts.length > 0}
                        onCheckedChange={toggleSelectAll}
                      />
                    </TableHead>
                    <TableHead>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleSort("name")}
                        className="font-semibold p-0 hover:bg-transparent"
                      >
                        Contact <ArrowUpDown className="ml-2 h-3 w-3" />
                      </Button>
                    </TableHead>
                    <TableHead className="hidden md:table-cell">Email</TableHead>
                    <TableHead className="hidden lg:table-cell">Message</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <AnimatePresence>
                    {sortedContacts.map((contact, index) => (
                      <motion.tr
                        key={contact.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        className="group border-white/5 hover:bg-white/[0.02]"
                      >
                        <TableCell>
                          <Checkbox
                            checked={selectedIds.includes(contact.id)}
                            onCheckedChange={() => toggleSelect(contact.id)}
                          />
                        </TableCell>
                        <TableCell>
                          <div className="flex flex-col">
                            <span className="font-medium text-white">{contact.name}</span>
                            <span className="text-xs text-muted-foreground md:hidden">{contact.email}</span>
                          </div>
                        </TableCell>
                        <TableCell className="hidden md:table-cell text-muted-foreground">{contact.email}</TableCell>
                        <TableCell className="hidden lg:table-cell text-muted-foreground max-w-[200px] truncate">
                          {contact.message || "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleEdit(contact)}
                              className="h-8 w-8 text-primary/80 hover:text-primary hover:bg-primary/10"
                            >
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(contact.id)}
                              className="h-8 w-8 text-destructive/80 hover:text-destructive hover:bg-destructive/10"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </TableCell>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                </TableBody>
              </Table>
            </div>
          )}
        </div>
      </div>
      <EditContactDialog
        contact={editingContact}
        open={isEditDialogOpen}
        onOpenChange={setIsEditDialogOpen}
        onSuccess={handleEditSuccess}
      />
    </>
  )
}
