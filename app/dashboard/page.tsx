import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { Users, FileText, TrendingUp, Clock } from "lucide-react"

export default async function DashboardPage() {
  // Fetch overview stats
  const [employeeCount, activeReviewCycles, completedReviews] = await Promise.all([
    prisma.employee.count({ where: { active: true } }),
    prisma.reviewCycle.count({ where: { status: "active" } }),
    prisma.reviewCycle.count({ where: { status: "completed" } }),
  ])

  // Fetch recent review cycles
  const recentCycles = await prisma.reviewCycle.findMany({
    take: 5,
    orderBy: { createdAt: "desc" },
    include: {
      employee: true,
      reviewAssignments: true,
    },
  })

  return (
    <div className="px-4 sm:px-0">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
        Dashboard Overview
      </h2>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
        <StatCard
          title="Active Employees"
          value={employeeCount.toString()}
          icon={Users}
          color="blue"
        />
        <StatCard
          title="Active Reviews"
          value={activeReviewCycles.toString()}
          icon={Clock}
          color="yellow"
        />
        <StatCard
          title="Completed Reviews"
          value={completedReviews.toString()}
          icon={FileText}
          color="green"
        />
        <StatCard
          title="Avg. Score"
          value="8.2"
          icon={TrendingUp}
          color="purple"
        />
      </div>

      {/* Quick Actions */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 mb-8">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
          Quick Actions
        </h3>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link
            href="/dashboard/employees/new"
            className="flex items-center justify-center px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
          >
            Add Employee
          </Link>
          <Link
            href="/dashboard/reviews/new"
            className="flex items-center justify-center px-4 py-3 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            Create Review Cycle
          </Link>
          <Link
            href="/dashboard/analytics"
            className="flex items-center justify-center px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
          >
            View Analytics
          </Link>
        </div>
      </div>

      {/* Recent Review Cycles */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
            Recent Review Cycles
          </h3>
          {recentCycles.length === 0 ? (
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              No review cycles yet. Create your first review cycle to get started.
            </p>
          ) : (
            <div className="overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                <thead>
                  <tr>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Employee
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Period
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Progress
                    </th>
                    <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {recentCycles.map((cycle) => {
                    const submitted = cycle.reviewAssignments.filter(
                      (a) => a.status === "submitted"
                    ).length
                    const total = cycle.reviewAssignments.length

                    return (
                      <tr key={cycle.id}>
                        <td className="px-3 py-4 whitespace-nowrap text-sm font-medium text-gray-900 dark:text-white">
                          {cycle.employee.name}
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {cycle.quarter} {cycle.year}
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap">
                          <StatusBadge status={cycle.status} />
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                          {submitted}/{total}
                        </td>
                        <td className="px-3 py-4 whitespace-nowrap text-sm">
                          <Link
                            href={`/dashboard/reviews/${cycle.id}`}
                            className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-900 dark:hover:text-indigo-300"
                          >
                            View
                          </Link>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

function StatCard({
  title,
  value,
  icon: Icon,
  color,
}: {
  title: string
  value: string
  icon: any
  color: "blue" | "yellow" | "green" | "purple"
}) {
  const colorClasses = {
    blue: "bg-blue-500",
    yellow: "bg-yellow-500",
    green: "bg-green-500",
    purple: "bg-purple-500",
  }

  return (
    <div className="bg-white dark:bg-gray-800 overflow-hidden shadow rounded-lg">
      <div className="p-5">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <div className={`${colorClasses[color]} rounded-md p-3`}>
              <Icon className="h-6 w-6 text-white" />
            </div>
          </div>
          <div className="ml-5 w-0 flex-1">
            <dl>
              <dt className="text-sm font-medium text-gray-500 dark:text-gray-400 truncate">
                {title}
              </dt>
              <dd className="text-2xl font-semibold text-gray-900 dark:text-white">
                {value}
              </dd>
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const statusClasses = {
    draft: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300",
    active: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200",
    completed: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  }

  return (
    <span
      className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
        statusClasses[status as keyof typeof statusClasses]
      }`}
    >
      {status}
    </span>
  )
}
