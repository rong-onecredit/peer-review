import Link from "next/link"
import { prisma } from "@/lib/prisma"
import { Plus, Eye } from "lucide-react"

export default async function EmployeesPage() {
  const employees = await prisma.employee.findMany({
    orderBy: { name: "asc" },
    include: {
      reviewCyclesAsReviewee: {
        where: { status: "completed" },
        include: {
          reviewSummary: true,
        },
        orderBy: { year: "desc" },
      },
    },
  })

  return (
    <div className="px-4 sm:px-0">
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Employees
          </h2>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Manage all employees in the system
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link
            href="/dashboard/employees/new"
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Employee
          </Link>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
          {employees.map((employee) => {
            const latestReview = employee.reviewCyclesAsReviewee[0]
            const latestScore = latestReview?.reviewSummary?.finalScore

            return (
              <li key={employee.id}>
                <div className="px-4 py-4 sm:px-6 hover:bg-gray-50 dark:hover:bg-gray-700">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-indigo-600 dark:text-indigo-400 truncate">
                          {employee.name}
                        </p>
                        {!employee.active && (
                          <span className="ml-2 px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300">
                            Inactive
                          </span>
                        )}
                      </div>
                      <div className="mt-2 flex items-center text-sm text-gray-500 dark:text-gray-400">
                        <span className="truncate">{employee.email}</span>
                        {employee.department && (
                          <>
                            <span className="mx-2">•</span>
                            <span>{employee.department}</span>
                          </>
                        )}
                        {employee.position && (
                          <>
                            <span className="mx-2">•</span>
                            <span>{employee.position}</span>
                          </>
                        )}
                      </div>
                      {latestScore && (
                        <div className="mt-2">
                          <span className="text-xs text-gray-500 dark:text-gray-400">
                            Latest Score:{" "}
                          </span>
                          <span className="text-sm font-semibold text-gray-900 dark:text-white">
                            {latestScore.toFixed(2)}/10
                          </span>
                          <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">
                            ({latestReview.quarter} {latestReview.year})
                          </span>
                        </div>
                      )}
                    </div>
                    <div className="ml-5 flex-shrink-0 flex space-x-3">
                      <Link
                        href={`/dashboard/employees/${employee.id}`}
                        className="inline-flex items-center px-3 py-2 border border-gray-300 dark:border-gray-600 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Link>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
          {employees.length === 0 && (
            <li className="px-4 py-12 text-center">
              <p className="text-gray-500 dark:text-gray-400">
                No employees yet. Add your first employee to get started.
              </p>
            </li>
          )}
        </ul>
      </div>
    </div>
  )
}
