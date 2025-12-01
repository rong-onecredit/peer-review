import { NextResponse } from "next/server"
import { prisma } from "@/lib/prisma"

const CATEGORIES = [
  "execution",
  "organisation",
  "collaboration",
  "innovation",
  "quality",
  "leadership",
  "professionalism",
] as const

type Category = typeof CATEGORIES[number]

const CATEGORY_WEIGHTS: Record<Category, number> = {
  execution: 0.40,
  organisation: 0.15,
  collaboration: 0.10,
  innovation: 0.10,
  quality: 0.20,
  leadership: 0.05,
  professionalism: 0.05,
}

export async function POST(
  request: Request,
  {params}
) {
  try {
    const { token } = await params;
    const body = await request.json()
    const { responses } = body

    // Validate responses
    if (!responses || typeof responses !== "object") {
      return NextResponse.json(
        { error: "Invalid responses format" },
        { status: 400 }
      )
    }

    // Check all categories are present
    for (const category of CATEGORIES) {
      if (!responses[category] || typeof responses[category].score !== "number") {
        return NextResponse.json(
          { error: `Missing or invalid score for ${category}` },
          { status: 400 }
        )
      }

      const score = responses[category].score
      if (score < 1 || score > 10) {
        return NextResponse.json(
          { error: `Score for ${category} must be between 1 and 10` },
          { status: 400 }
        )
      }
    }

    // Find the review assignment
    const assignment = await prisma.reviewAssignment.findUnique({
      where: { token },
      include: {
        reviewCycle: {
          include: {
            reviewAssignments: true,
          },
        },
      },
    })

    if (!assignment) {
      return NextResponse.json(
        { error: "Invalid review link" },
        { status: 404 }
      )
    }

    if (assignment.status === "submitted") {
      return NextResponse.json(
        { error: "This review has already been submitted" },
        { status: 400 }
      )
    }

    // Create review responses and update assignment status
    await prisma.$transaction(async (tx) => {
      // Create all review responses
      for (const category of CATEGORIES) {
        await tx.reviewResponse.create({
          data: {
            reviewAssignmentId: assignment.id,
            category,
            score: responses[category].score,
            comments: responses[category].comments || null,
          },
        })
      }

      // Mark assignment as submitted
      await tx.reviewAssignment.update({
        where: { id: assignment.id },
        data: {
          status: "submitted",
          submittedAt: new Date(),
        },
      })
    })

    // Check if all assignments are submitted
    const allAssignments = await prisma.reviewAssignment.findMany({
      where: { reviewCycleId: assignment.reviewCycleId },
      include: { reviewResponses: true },
    })

    const allSubmitted = allAssignments.every((a) => a.status === "submitted")

    if (allSubmitted) {
      // Calculate and store the summary
      await calculateReviewSummary(assignment.reviewCycleId, allAssignments)
    }

    return NextResponse.json({ success: true, allSubmitted })
  } catch (error) {
    console.error("Error submitting review:", error)
    return NextResponse.json(
      { error: "Failed to submit review" },
      { status: 500 }
    )
  }
}

async function calculateReviewSummary(
  reviewCycleId: string,
  assignments: Array<{
    id: string
    weight: number
    reviewResponses: Array<{ category: string; score: number }>
  }>
) {
  // Calculate weighted average for each category
  const categoryScores: Record<string, number> = {}

  for (const category of CATEGORIES) {
    let weightedSum = 0
    let totalWeight = 0

    for (const assignment of assignments) {
      const response = assignment.reviewResponses.find(
        (r) => r.category === category
      )
      if (response) {
        weightedSum += response.score * assignment.weight
        totalWeight += assignment.weight
      }
    }

    categoryScores[category] = totalWeight > 0 ? weightedSum / totalWeight : 0
  }

  // Calculate final weighted score
  let finalScore = 0
  for (const category of CATEGORIES) {
    finalScore += categoryScores[category] * CATEGORY_WEIGHTS[category]
  }

  // Get employee ID from review cycle
  const reviewCycle = await prisma.reviewCycle.findUnique({
    where: { id: reviewCycleId },
    select: { employeeId: true },
  })

  if (!reviewCycle) {
    throw new Error("Review cycle not found")
  }

  // Store summary
  await prisma.reviewSummary.create({
    data: {
      reviewCycleId,
      employeeId: reviewCycle.employeeId,
      executionScore: categoryScores.execution,
      organisationScore: categoryScores.organisation,
      collaborationScore: categoryScores.collaboration,
      innovationScore: categoryScores.innovation,
      qualityScore: categoryScores.quality,
      leadershipScore: categoryScores.leadership,
      professionalismScore: categoryScores.professionalism,
      finalScore,
    },
  })

  // Mark review cycle as completed
  await prisma.reviewCycle.update({
    where: { id: reviewCycleId },
    data: { status: "completed" },
  })
}
