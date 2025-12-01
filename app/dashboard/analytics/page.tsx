"use client"

import { useEffect, useState } from "react"
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"
import { Check } from "lucide-react"

type Employee = {
  id: string
  name: string
  email: string
  department: string | null
  position: string | null
}

type ReviewSummary = {
  employeeId: string
  employeeName: string
  quarter: string
  year: number
  finalScore: number
  timestamp: string
}

const COLORS = [
  "#6366f1", // indigo
  "#8b5cf6", // purple
  "#ec4899", // pink
  "#f59e0b", // amber
  "#10b981", // emerald
  "#3b82f6", // blue
  "#ef4444", // red
  "#06b6d4", // cyan
  "#f97316", // orange
  "#84cc16", // lime
]

export default function AnalyticsPage() {
  const [employees, setEmployees] = useState<Employee[]>([])
  const [selectedEmployeeIds, setSelectedEmployeeIds] = useState<string[]>([])
  const [reviewData, setReviewData] = useState<ReviewSummary[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Fetch employees
    fetch("/api/employees")
      .then((res) => res.json())
      .then((data) => {
        setEmployees(data)
        setLoading(false)
      })
      .catch((err) => {
        console.error("Failed to load employees:", err)
        setLoading(false)
      })
  }, [])

  useEffect(() => {
    if (selectedEmployeeIds.length === 0) {
      setReviewData([])
      return
    }

    // Fetch review data for selected employees
    fetch("/api/analytics/performance", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ employeeIds: selectedEmployeeIds }),
    })
      .then((res) => res.json())
      .then((data) => setReviewData(data))
      .catch((err) => console.error("Failed to load review data:", err))
  }, [selectedEmployeeIds])

  const toggleEmployee = (employeeId: string) => {
    setSelectedEmployeeIds((prev) =>
      prev.includes(employeeId)
        ? prev.filter((id) => id !== employeeId)
        : [...prev, employeeId]
    )
  }

  // Transform data for the chart
  const chartData = transformDataForChart(reviewData)

  if (loading) {
    return (
      <div className="px-4 sm:px-0">
        <div className="text-gray-600 dark:text-gray-400">Loading...</div>
      </div>
    )
  }

  return (
    <div className="px-4 sm:px-0">
      <div className="mb-6">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
          Performance Analytics
        </h2>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Compare employee performance over time
        </p>
      </div>

      {/* Employee Selection */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 mb-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Select Employees to Compare
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {employees.map((employee, index) => {
            const isSelected = selectedEmployeeIds.includes(employee.id)
            const color = COLORS[index % COLORS.length]

            return (
              <button
                key={employee.id}
                onClick={() => toggleEmployee(employee.id)}
                className={`flex items-center justify-between p-4 border-2 rounded-lg transition-all ${
                  isSelected
                    ? "border-indigo-500 bg-indigo-50 dark:bg-indigo-900/20"
                    : "border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600"
                }`}
              >
                <div className="flex items-center space-x-3">
                  <div
                    className="w-4 h-4 rounded-full"
                    style={{ backgroundColor: isSelected ? color : "#d1d5db" }}
                  />
                  <div className="text-left">
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {employee.name}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">
                      {employee.position || "No position"}
                    </p>
                  </div>
                </div>
                {isSelected && (
                  <Check className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                )}
              </button>
            )
          })}
        </div>
      </div>

      {/* Chart */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Performance Over Time
        </h3>

        {selectedEmployeeIds.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              Select employees above to view their performance trends
            </p>
          </div>
        ) : reviewData.length === 0 ? (
          <div className="py-12 text-center">
            <p className="text-gray-500 dark:text-gray-400">
              No review data available for selected employees
            </p>
          </div>
        ) : (
          <div className="h-96">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={chartData}
                margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                <XAxis
                  dataKey="period"
                  className="text-gray-600 dark:text-gray-400"
                />
                <YAxis
                  domain={[0, 10]}
                  ticks={[0, 2, 4, 6, 8, 10]}
                  className="text-gray-600 dark:text-gray-400"
                  label={{ value: 'Score (out of 10)', angle: -90, position: 'insideLeft' }}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    border: "1px solid #e5e7eb",
                    borderRadius: "0.5rem",
                  }}
                />
                <Legend />
                {selectedEmployeeIds.map((employeeId, index) => {
                  const employee = employees.find((e) => e.id === employeeId)
                  return (
                    <Line
                      key={employeeId}
                      type="monotone"
                      dataKey={employee?.name || ""}
                      stroke={COLORS[index % COLORS.length]}
                      strokeWidth={2}
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    />
                  )
                })}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Stats Summary */}
      {selectedEmployeeIds.length > 0 && reviewData.length > 0 && (
        <div className="mt-6 bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Summary Statistics
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {selectedEmployeeIds.map((employeeId, index) => {
              const employee = employees.find((e) => e.id === employeeId)
              const employeeReviews = reviewData.filter(
                (r) => r.employeeId === employeeId
              )
              const avgScore =
                employeeReviews.reduce((sum, r) => sum + r.finalScore, 0) /
                employeeReviews.length
              const latestScore = employeeReviews[employeeReviews.length - 1]?.finalScore
              const color = COLORS[index % COLORS.length]

              return (
                <div
                  key={employeeId}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg p-4"
                >
                  <div className="flex items-center space-x-2 mb-2">
                    <div
                      className="w-3 h-3 rounded-full"
                      style={{ backgroundColor: color }}
                    />
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {employee?.name}
                    </p>
                  </div>
                  <div className="space-y-2">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Latest Score
                      </p>
                      <p className="text-xl font-bold text-gray-900 dark:text-white">
                        {latestScore?.toFixed(2) || "N/A"}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Average Score
                      </p>
                      <p className="text-lg font-semibold text-gray-900 dark:text-white">
                        {avgScore.toFixed(2)}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Total Reviews
                      </p>
                      <p className="text-sm text-gray-900 dark:text-white">
                        {employeeReviews.length}
                      </p>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

function transformDataForChart(reviewData: ReviewSummary[]) {
  // Group by period (quarter + year)
  const periodMap = new Map<string, Record<string, number>>()

  reviewData.forEach((review) => {
    const period = `${review.quarter} ${review.year}`
    if (!periodMap.has(period)) {
      periodMap.set(period, {})
    }
    const periodData = periodMap.get(period)!
    periodData[review.employeeName] = review.finalScore
  })

  // Convert to array format for recharts
  const chartData = Array.from(periodMap.entries())
    .map(([period, scores]) => ({
      period,
      ...scores,
    }))
    .sort((a, b) => {
      // Sort by year and quarter
      const [qA, yA] = a.period.split(" ")
      const [qB, yB] = b.period.split(" ")
      if (yA !== yB) return parseInt(yA) - parseInt(yB)
      return qA.localeCompare(qB)
    })

  return chartData
}
