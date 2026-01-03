import { neon } from "@neondatabase/serverless"
import { NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

const sql = neon(process.env.DATABASE_URL!)

// GET - Fetch contact statistics
export async function GET() {
  try {
    const supabase = await createClient()
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 })
    }

    // Total contacts
    const totalResult = await sql`SELECT COUNT(*) as count FROM contacts WHERE user_id = ${user.id}`
    const total = Number.parseInt(totalResult[0].count)

    // Contacts added this month
    const thisMonthResult = await sql`
      SELECT COUNT(*) as count 
      FROM contacts 
      WHERE user_id = ${user.id} AND created_at >= DATE_TRUNC('month', CURRENT_DATE)
    `
    const thisMonth = Number.parseInt(thisMonthResult[0].count)

    // Contacts added this week
    const thisWeekResult = await sql`
      SELECT COUNT(*) as count 
      FROM contacts 
      WHERE user_id = ${user.id} AND created_at >= DATE_TRUNC('week', CURRENT_DATE)
    `
    const thisWeek = Number.parseInt(thisWeekResult[0].count)

    // Recent contacts (last 5)
    const recentContacts = await sql`
      SELECT id, name, email, created_at 
      FROM contacts 
      WHERE user_id = ${user.id}
      ORDER BY created_at DESC 
      LIMIT 5
    `

    return NextResponse.json({
      success: true,
      data: {
        total,
        thisMonth,
        thisWeek,
        recent: recentContacts,
      },
    })
  } catch (error) {
    console.error("[v0] Error fetching stats:", error)
    return NextResponse.json({ success: false, error: "Failed to fetch statistics" }, { status: 500 })
  }
}
