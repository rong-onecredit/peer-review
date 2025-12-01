import Link from "next/link"
import { notFound } from "next/navigation"
import { prisma } from "@/lib/prisma"
import { ArrowLeft, Plus, TrendingUp, TrendingDown, Minus } from "lucide-react"

export default async function EmployeeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const employee = await prisma.employee.findUnique({
    where: { id },
    include: {
      reviewCyclesAsReviewee: {
        include: {
          reviewSummary: true,
          reviewAssignments: {
            include: {
              reviewer: true,
            },
          },
        },
        orderBy: [{ year: "desc" }, { quarter: "desc" }],
      },
    },
  })

  if (!employee) {
    notFound()
  }

  const completedReviews = employee.reviewCyclesAsReviewee.filter(
    (cycle) => cycle.status === "completed" && cycle.reviewSummary
  )

  // Calculate trend
  let trend: "up" | "down" | "same" | null = null
  if (completedReviews.length >= 2) {
    const latest = completedReviews[0].reviewSummary!.finalScore
    const previous = completedReviews[1].reviewSummary!.finalScore
    if (latest > previous) trend = "up"
    else if (latest < previous) trend = "down"
    else trend = "same"
  }

  return (
    <div className="px-4 sm:px-0">
      <div className="mb-6">
        <Link
          href="/dashboard/employees"
          className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to employees
        </Link>
      </div>

      {/* Employee Header */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {employee.name}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
              {employee.email}
            </p>
            {(employee.department || employee.position) && (
              <div className="flex items-center mt-2 text-sm text-gray-600 dark:text-gray-400">
                {employee.position && <span>{employee.position}</span>}
                {employee.department && employee.position && (
                  <span className="mx-2">•</span>
                )}
                {employee.department && <span>{employee.department}</span>}
              </div>
            )}
          </div>
          <div>
            <Link
              href={`/dashboard/reviews/new?employeeId=${employee.id}`}
              className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Review Cycle
            </Link>
          </div>
        </div>
      </div>

      {/* Performance Overview */}
      {completedReviews.length > 0 && (
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 mb-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Performance Overview
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Latest Score
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                {completedReviews[0].reviewSummary!.finalScore.toFixed(2)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                {completedReviews[0].quarter} {completedReviews[0].year}
              </p>
            </div>

            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                Average Score
              </p>
              <p className="text-3xl font-bold text-gray-900 dark:text-white mt-1">
                {(
                  completedReviews.reduce(
                    (sum, r) => sum + r.reviewSummary!.finalScore,
                    0
                  ) / completedReviews.length
                ).toFixed(2)}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                Across {completedReviews.length} reviews
              </p>
            </div>

            <div className="border border-gray-200 dark:border-gray-700 rounded-lg p-4">
              <p className="text-sm text-gray-500 dark:text-gray-400">Trend</p>
              <div className="flex items-center mt-1">
                {trend === "up" && (
                  <>
                    <TrendingUp className="h-8 w-8 text-green-500" />
                    <span className="ml-2 text-sm text-green-600 dark:text-green-400">
                      Improving
                    </span>
                  </>
                )}
                {trend === "down" && (
                  <>
                    <TrendingDown className="h-8 w-8 text-red-500" />
                    <span className="ml-2 text-sm text-red-600 dark:text-red-400">
                      Declining
                    </span>
                  </>
                )}
                {trend === "same" && (
                  <>
                    <Minus className="h-8 w-8 text-gray-500" />
                    <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">
                      Stable
                    </span>
                  </>
                )}
                {trend === null && (
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    Not enough data
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Review History */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Review History
        </h3>

        {employee.reviewCyclesAsReviewee.length === 0 ? (
          <p className="text-gray-500 dark:text-gray-400 text-sm">
            No review cycles yet. Create a review cycle to get started.
          </p>
        ) : (
          <div className="space-y-4">
            {employee.reviewCyclesAsReviewee.map((cycle) => (
              <div
                key={cycle.id}
                className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <h4 className="font-medium text-gray-900 dark:text-white">
                      {cycle.quarter} {cycle.year}
                    </h4>
                    <p className="text-sm text-gray-500 dark:text-gray-400">
                      {new Date(cycle.startDate).toLocaleDateString()} -{" "}
                      {new Date(cycle.endDate).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <StatusBadge status={cycle.status} />
                    <Link
                      href={`/dashboard/reviews/${cycle.id}`}
                      className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300"
                    >
                      View Details
                    </Link>
                  </div>
                </div>

                {cycle.reviewSummary && (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <ScoreItem
                      label="Execution"
                      score={cycle.reviewSummary.executionScore}
                    />
                    <ScoreItem
                      label="Organization"
                      score={cycle.reviewSummary.organisationScore}
                    />
                    <ScoreItem
                      label="Quality"
                      score={cycle.reviewSummary.qualityScore}
                    />
                    <ScoreItem
                      label="Final Score"
                      score={cycle.reviewSummary.finalScore}
                      highlight
                    />
                  </div>
                )}

                {!cycle.reviewSummary && (
                  <div className="mt-3 text-sm text-gray-500 dark:text-gray-400">
                    Progress: {cycle.reviewAssignments.filter((a) => a.status === "submitted").length}/
                    {cycle.reviewAssignments.length} reviews submitted
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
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
      className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${
        statusClasses[status as keyof typeof statusClasses]
      }`}
    >
      {status}
    </span>
  )
}

function ScoreItem({
  label,
  score,
  highlight = false,
}: {
  label: string
  score: number
  highlight?: boolean
}) {
  return (
    <div>
      <p className="text-xs text-gray-500 dark:text-gray-400">{label}</p>
      <p
        className={`text-lg font-semibold ${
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
