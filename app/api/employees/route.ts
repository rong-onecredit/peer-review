import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    await requireAdmin()

    const body = await request.json()
    const { name, email, department, position } = body

    if (!name || !email) {
      return NextResponse.json(
        { error: "Name and email are required" },
        { status: 400 }
      )
    }

    // Check if employee with email already exists
    const existing = await prisma.employee.findUnique({
      where: { email },
    })

    if (existing) {
      return NextResponse.json(
        { error: "Employee with this email already exists" },
        { status: 400 }
      )
    }

    const employee = await prisma.employee.create({
      data: {
        name,
        email,
        department: department || null,
        position: position || null,
      },
    })

    return NextResponse.json(employee)
  } catch (error) {
    console.error("Error creating employee:", error)
    return NextResponse.json(
      { error: "Failed to create employee" },
      { status: 500 }
    )
  }
}

export async function GET() {
  try {
    await requireAdmin()

    const employees = await prisma.employee.findMany({
      orderBy: { name: "asc" },
    })

    return NextResponse.json(employees)
  } catch (error) {
    console.error("Error fetching employees:", error)
    return NextResponse.json(
      { error: "Failed to fetch employees" },
      { status: 500 }
    )
  }
}
