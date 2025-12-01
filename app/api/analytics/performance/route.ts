import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"
import { requireAdmin } from "@/lib/auth"

export async function POST(request: Request) {
  try {
    await requireAdmin()

    const body = await request.json()
    const { employeeIds } = body

    if (!employeeIds || !Array.isArray(employeeIds)) {
      return NextResponse.json(
        { error: "Invalid employee IDs" },
        { status: 400 }
      )
    }

    // Fetch all completed review cycles for the selected employees
    const reviewCycles = await prisma.reviewCycle.findMany({
      where: {
        employeeId: { in: employeeIds },
        status: "completed",
      },
      include: {
        employee: true,
        reviewSummary: true,
      },
      orderBy: [{ year: "asc" }, { quarter: "asc" }],
    })

    // Transform data
    const performanceData = reviewCycles
      .filter((cycle) => cycle.reviewSummary) // Only include cycles with summaries
      .map((cycle) => ({
        employeeId: cycle.employeeId,
        employeeName: cycle.employee.name,
        quarter: cycle.quarter,
        year: cycle.year,
        finalScore: cycle.reviewSummary!.finalScore,
        timestamp: cycle.reviewSummary!.calculatedAt.toISOString(),
      }))

    return NextResponse.json(performanceData)
  } catch (error) {
    console.error("Error fetching performance data:", error)
    return NextResponse.json(
      { error: "Failed to fetch performance data" },
      { status: 500 }
    )
  }
}
