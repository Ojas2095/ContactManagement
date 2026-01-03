import { NextResponse } from "next/server"
import { neon } from "@neondatabase/serverless"
import { createClient } from "@/lib/supabase/server"

const sql = neon(process.env.DATABASE_URL!)

// GET - Fetch all contacts with search and pagination for the demo
export async function GET(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const { searchParams } = new URL(request.url)
    const search = searchParams.get("search") || ""
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "100")
    const offset = (page - 1) * limit

    let contacts
    let totalCount

    if (search) {
      contacts = await sql`
        SELECT id, name, email, phone, message, created_at 
        FROM contacts 
        WHERE 
          user_id = ${user.id} AND (
            LOWER(name) LIKE LOWER(${"%" + search + "%"}) OR
            LOWER(email) LIKE LOWER(${"%" + search + "%"}) OR
            LOWER(phone) LIKE LOWER(${"%" + search + "%"})
          )
        ORDER BY created_at DESC
        LIMIT ${limit}
        OFFSET ${offset}
      `

      const countResult = await sql`
        SELECT COUNT(*) as count
        FROM contacts 
        WHERE 
          user_id = ${user.id} AND (
            LOWER(name) LIKE LOWER(${"%" + search + "%"}) OR
            LOWER(email) LIKE LOWER(${"%" + search + "%"}) OR
            LOWER(phone) LIKE LOWER(${"%" + search + "%"})
          )
      `
      totalCount = Number.parseInt(countResult[0].count)
    } else {
      contacts = await sql`
        SELECT id, name, email, phone, message, created_at 
        FROM contacts 
        WHERE user_id = ${user.id}
        ORDER BY created_at DESC
        LIMIT ${limit}
        OFFSET ${offset}
      `

      const countResult = await sql`SELECT COUNT(*) as count FROM contacts WHERE user_id = ${user.id}`
      totalCount = Number.parseInt(countResult[0].count)
    }

    return NextResponse.json({
      success: true,
      data: contacts,
      pagination: {
        page,
        limit,
        total: totalCount,
        totalPages: Math.ceil(totalCount / limit),
      },
    })
  } catch (error) {
    console.error("[v0] Error fetching contacts:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch contacts" }, { status: 500 })
  }
}

// POST - Create new contact for the demo
export async function POST(request: Request) {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    const body = await request.json()
    const { name, email, phone, message } = body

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
      INSERT INTO contacts (name, email, phone, message, user_id)
      VALUES (${name}, ${email}, ${phone}, ${message || null}, ${user.id})
      RETURNING id, name, email, phone, message, created_at
    `

    return NextResponse.json({ success: true, data: result[0] }, { status: 201 })
  } catch (error) {
    console.error("[v0] Error creating contact:", error)
    return NextResponse.json({ success: false, error: "Failed to create contact" }, { status: 500 })
  }
}
