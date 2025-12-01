import Link from "next/link"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ArrowLeft, Copy, Mail, CheckCircle, Clock } from "lucide-react"
import { CopyButton } from "@/components/copy-button"

export default async function ReviewDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const reviewCycle = await prisma.reviewCycle.findUnique({
    where: { id },
    include: {
      employee: true,
      reviewAssignments: {
        include: {
          reviewer: true,
          reviewResponses: true,
        },
      },
      reviewSummary: true,
    },
  })

  if (!reviewCycle) {
    notFound()
  }

  const submitted = reviewCycle.reviewAssignments.filter(
    (a) => a.status === "submitted"
  ).length
  const total = reviewCycle.reviewAssignments.length

  const baseUrl = process.env.NEXTAUTH_URL || "http://localhost:3000"

  return (
    <div className="px-4 sm:px-0">
      <div className="mb-6">
        <Link
          href={`/dashboard/employees/${reviewCycle.employee.id}`}
          className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to {reviewCycle.employee.name}
        </Link>
      </div>

      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              Review Cycle: {reviewCycle.quarter} {reviewCycle.year}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              Employee: {reviewCycle.employee.name}
            </p>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {new Date(reviewCycle.startDate).toLocaleDateString()} -{" "}
              {new Date(reviewCycle.endDate).toLocaleDateString()}
            </p>
          </div>
          <div>
            <StatusBadge status={reviewCycle.status} />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
          <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
            <p className="text-sm text-gray-500 dark:text-gray-400">Progress</p>
            <div className="mt-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                  {submitted}/{total}
                </span>
                <span className="text-sm text-gray-500 dark:text-gray-400">
                  {Math.round((submitted / total) * 100)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div
                  className="bg-indigo-600 h-2 rounded-full"
                  style={{ width: `${(submitted / total) * 100}%` }}
                />
              </div>
            </div>
          </div>

          {reviewCycle.reviewSummary && (
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Final Score
              </p>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mt-2">
                {reviewCycle.reviewSummary.finalScore.toFixed(2)}/10
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Review Assignments */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 mb-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Review Assignments
        </h3>

        <div className="space-y-4">
          {reviewCycle.reviewAssignments.map((assignment) => {
            const reviewLink = `${baseUrl}/review/${assignment.token}`
            const isSubmitted = assignment.status === "submitted"

            return (
              <div
                key={assignment.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3">
                      <h4 className="font-medium text-gray-900 dark:text-white">
                        {assignment.reviewer.name}
                      </h4>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        ({assignment.relationshipType})
                      </span>
                      <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                        {(assignment.weight * 100).toFixed(0)}% weight
                      </span>
                    </div>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                      {assignment.reviewer.email}
                    </p>

                    {isSubmitted && assignment.submittedAt && (
                      <div className="flex items-center mt-2 text-sm text-green-600 dark:text-green-400">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Submitted on{" "}
                        {new Date(assignment.submittedAt).toLocaleString()}
                      </div>
                    )}

                    {!isSubmitted && (
                      <div className="flex items-center mt-2 text-sm text-yellow-600 dark:text-yellow-400">
                        <Clock className="h-4 w-4 mr-1" />
                        Pending
                      </div>
                    )}
                  </div>

                  {!isSubmitted && (
                    <div className="ml-4">
                      <CopyButton text={reviewLink} />
                    </div>
                  )}
                </div>

                {!isSubmitted && (
                  <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-md">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 mr-4">
                        <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                          Review Link (send this to the reviewer):
                        </p>
                        <code className="text-xs text-gray-600 dark:text-gray-300 break-all">
                          {reviewLink}
                        </code>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Review Summary */}
      {reviewCycle.reviewSummary && (
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Performance Breakdown
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <ScoreCard
              label="Execution (40%)"
              score={reviewCycle.reviewSummary.executionScore}
            />
            <ScoreCard
              label="Organization (15%)"
              score={reviewCycle.reviewSummary.organisationScore}
            />
            <ScoreCard
              label="Collaboration (10%)"
              score={reviewCycle.reviewSummary.collaborationScore}
            />
            <ScoreCard
              label="Innovation (10%)"
              score={reviewCycle.reviewSummary.innovationScore}
            />
            <ScoreCard
              label="Quality (20%)"
              score={reviewCycle.reviewSummary.qualityScore}
            />
            <ScoreCard
              label="Leadership (5%)"
              score={reviewCycle.reviewSummary.leadershipScore}
            />
            <ScoreCard
              label="Professionalism (5%)"
              score={reviewCycle.reviewSummary.professionalismScore}
            />
            <ScoreCard
              label="Final Score"
              score={reviewCycle.reviewSummary.finalScore}
              highlight
            />
          </div>
        </div>
      )}
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const statusClasses = {
    draft: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
    active:
      "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    completed:
      "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  }

  return (
    <span
      className={`px-3 py-1 inline-flex text-sm leading-5 font-semibold rounded-full ${
        statusClasses[status as keyof typeof statusClasses]
      }`}
    >
      {status}
    </span>
  )
}

function ScoreCard({
  label,
  score,
  highlight = false,
}: {
  label: string
  score: number
  highlight?: boolean
}) {
  return (
    <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
      <p className="text-xs text-gray-500 dark:text-gray-400 mb-1">{label}</p>
      <p
        className={`text-2xl font-bold ${
          highlight
            ? "text-indigo-600 dark:text-indigo-400"
            : "text-gray-900 dark:text-white"
        }`}
      >
        {score.toFixed(2)}
      </p>
    </div>
  )
}
