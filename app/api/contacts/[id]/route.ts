import { neon } from "@neondatabase/serverless"
import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const sql = neon(process.env.DATABASE_URL!)

// GET - Fetch a single contact
export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { id } = params

    if (!id) {
      return NextResponse.json({ success: false, error: "Contact ID is required" }, { status: 400 })
    }

    const result = await sql`
      SELECT id, name, email, phone, message, created_at 
      FROM contacts 
      WHERE id = ${id} AND user_id = ${user.id}
    `

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: "Contact not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: result[0] })
  } catch (error) {
    console.error("[v0] Error fetching contact:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch contact" }, { status: 500 })
  }
}

// PUT - Update a contact
export async function PUT(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { id } = params
    const body = await request.json()
    const { name, email, phone, message } = body

    if (!id) {
      return NextResponse.json({ success: false, error: "Contact ID is required" }, { status: 400 })
    }

    // Validation
    if (!name || !email || !phone) {
      return NextResponse.json({ success: false, error: "Name, email, and phone are required" }, { status: 400 })
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(email)) {
      return NextResponse.json({ success: false, error: "Invalid email format" }, { status: 400 })
    }

    const result = await sql`
      UPDATE contacts 
      SET name = ${name}, email = ${email}, phone = ${phone}, message = ${message || null}
      WHERE id = ${id} AND user_id = ${user.id}
      RETURNING id, name, email, phone, message, created_at
    `

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: "Contact not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, data: result[0] })
  } catch (error) {
    console.error("[v0] Error updating contact:", error)
    return NextResponse.json({ success: false, error: "Failed to update contact" }, { status: 500 })
  }
}

// DELETE - Remove a contact
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { id } = params

    if (!id) {
      return NextResponse.json({ success: false, error: "Contact ID is required" }, { status: 400 })
    }

    const result = await sql`
      DELETE FROM contacts 
      WHERE id = ${id} AND user_id = ${user.id}
      RETURNING id
    `

    if (result.length === 0) {
      return NextResponse.json({ success: false, error: "Contact not found" }, { status: 404 })
    }

    return NextResponse.json({ success: true, message: "Contact deleted successfully" })
  } catch (error) {
    console.error("[v0] Error deleting contact:", error)
    return NextResponse.json({ success: false, error: "Failed to delete contact" }, { status: 500 })
  }
}
