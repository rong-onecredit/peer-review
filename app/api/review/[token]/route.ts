import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

export async function GET(
  request: Request,
  { params }
) {
  try {
    const { token } = await params;
    const assignment = await prisma.reviewAssignment.findUnique({
      where: { token },
      include: {
        reviewCycle: {
          include: {
            employee: true,
          },
        },
        reviewer: true,
      },
    })

    if (!assignment) {
      return NextResponse.json(
        { error: "Invalid review link" },
        { status: 404 }
      )
    }

    // Check if already submitted
    if (assignment.status === "submitted") {
      return NextResponse.json(
        { error: "This review has already been submitted" },
        { status: 400 }
      )
    }

    // Return sanitized data (don't expose sensitive info)
    return NextResponse.json({
      id: assignment.id,
      reviewee: {
        name: assignment.reviewCycle.employee.name,
        position: assignment.reviewCycle.employee.position,
        department: assignment.reviewCycle.employee.department,
      },
      reviewCycle: {
        quarter: assignment.reviewCycle.quarter,
        year: assignment.reviewCycle.year,
      },
      relationshipType: assignment.relationshipType,
      status: assignment.status,
    })
  } catch (error) {
    console.error("Error fetching review:", error)
    return NextResponse.json(
      { error: "Failed to fetch review" },
      { status: 500 }
    )
  }
}
