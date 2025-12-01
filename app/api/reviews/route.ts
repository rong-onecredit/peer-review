import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"
import crypto from "crypto"

export async function POST(request: Request) {
  try {
    await requireAdmin()

    const body = await request.json()
    const { employeeId, quarter, year, startDate, endDate, supervisorId, coworkerIds } = body

    // Validation
    if (!employeeId || !quarter || !year || !startDate || !endDate || !supervisorId || !coworkerIds || coworkerIds.length !== 2) {
      return NextResponse.json(
        { error: "All fields are required. Must select 1 supervisor and 2 coworkers." },
        { status: 400 }
      )
    }

    // Check if review cycle already exists for this employee/quarter/year
    const existing = await prisma.reviewCycle.findUnique({
      where: {
        employeeId_quarter_year: {
          employeeId,
          quarter,
          year: parseInt(year),
        },
      },
    })

    if (existing) {
      return NextResponse.json(
        { error: "A review cycle for this employee, quarter, and year already exists" },
        { status: 400 }
      )
    }

    // Create review cycle with assignments
    const reviewCycle = await prisma.reviewCycle.create({
      data: {
        employeeId,
        quarter,
        year: parseInt(year),
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        status: "active",
        reviewAssignments: {
          create: [
            // Supervisor (70% weight)
            {
              reviewerId: supervisorId,
              relationshipType: "supervisor",
              weight: 0.70,
              token: crypto.randomBytes(32).toString("hex"),
              status: "pending",
            },
            // Coworker 1 (10% weight)
            {
              reviewerId: coworkerIds[0],
              relationshipType: "peer",
              weight: 0.10,
              token: crypto.randomBytes(32).toString("hex"),
              status: "pending",
            },
            // Coworker 2 (10% weight)
            {
              reviewerId: coworkerIds[1],
              relationshipType: "peer",
              weight: 0.10,
              token: crypto.randomBytes(32).toString("hex"),
              status: "pending",
            },
            // Self review (10% weight)
            {
              reviewerId: employeeId,
              relationshipType: "self",
              weight: 0.10,
              token: crypto.randomBytes(32).toString("hex"),
              status: "pending",
            },
          ],
        },
      },
      include: {
        employee: true,
        reviewAssignments: {
          include: {
            reviewer: true,
          },
        },
      },
    })

    return NextResponse.json(reviewCycle)
  } catch (error) {
    console.error("Error creating review cycle:", error)
    return NextResponse.json(
      { error: "Failed to create review cycle" },
      { status: 500 }
    )
  }
}
