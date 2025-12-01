"use client"

import { useState, useEffect } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import Link from "next/link"

type Employee = {
  id: string
  name: string
  email: string
  department: string | null
  position: string | null
}

export default function NewReviewPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const preselectedEmployeeId = searchParams.get("employeeId")

  const [employees, setEmployees] = useState<Employee[]>([])
  const [selectedEmployee, setSelectedEmployee] = useState(preselectedEmployeeId || "")
  const [quarter, setQuarter] = useState("Q1")
  const [year, setYear] = useState(new Date().getFullYear().toString())
  const [startDate, setStartDate] = useState("")
  const [endDate, setEndDate] = useState("")
  const [supervisorId, setSupervisorId] = useState("")
  const [coworkerIds, setCoworkerIds] = useState<string[]>(["", ""])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    fetch("/api/employees")
      .then((res) => res.json())
      .then((data) => setEmployees(data))
      .catch((err) => console.error("Failed to load employees:", err))
  }, [])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError("")
    setIsLoading(true)

    // Validation
    if (!selectedEmployee || !supervisorId || !coworkerIds[0] || !coworkerIds[1]) {
      setError("Please fill in all required fields")
      setIsLoading(false)
      return
    }

    if (supervisorId === selectedEmployee) {
      setError("Supervisor cannot be the same as the reviewee")
      setIsLoading(false)
      return
    }

    if (coworkerIds.includes(selectedEmployee)) {
      setError("Coworkers cannot include the reviewee")
      setIsLoading(false)
      return
    }

    if (coworkerIds[0] === coworkerIds[1]) {
      setError("Please select two different coworkers")
      setIsLoading(false)
      return
    }

    if (coworkerIds.includes(supervisorId)) {
      setError("Coworkers cannot include the supervisor")
      setIsLoading(false)
      return
    }

    try {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          employeeId: selectedEmployee,
          quarter,
          year,
          startDate,
          endDate,
          supervisorId,
          coworkerIds,
        }),
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || "Failed to create review cycle")
      }

      const data = await response.json()
      router.push(`/dashboard/reviews/${data.id}`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      setIsLoading(false)
    }
  }

  const availableReviewers = employees.filter((e) => e.id !== selectedEmployee)

  return (
    <div className="px-4 sm:px-0">
      <div className="mb-6">
        <Link
          href="/dashboard"
          className="inline-flex items-center text-sm text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-300"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to dashboard
        </Link>
      </div>

      <div className="max-w-3xl">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          Create Review Cycle
        </h2>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-6">
          Select an employee and assign reviewers for their quarterly review
        </p>

        {error && (
          <div className="mb-4 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-md">
            <p className="text-sm text-red-800 dark:text-red-200">{error}</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Employee Selection */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-4">
              Employee to Review
            </h3>
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="employee"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Select Employee *
                </label>
                <select
                  id="employee"
                  value={selectedEmployee}
                  onChange={(e) => {
                    setSelectedEmployee(e.target.value)
                    setSupervisorId("")
                    setCoworkerIds(["", ""])
                  }}
                  required
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">Choose an employee...</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} - {emp.position || "No position"} ({emp.department || "No department"})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="quarter"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Quarter *
                  </label>
                  <select
                    id="quarter"
                    value={quarter}
                    onChange={(e) => setQuarter(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="Q1">Q1</option>
                    <option value="Q2">Q2</option>
                    <option value="Q3">Q3</option>
                    <option value="Q4">Q4</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="year"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Year *
                  </label>
                  <input
                    type="number"
                    id="year"
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    required
                    min="2020"
                    max="2030"
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="startDate"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    Start Date *
                  </label>
                  <input
                    type="date"
                    id="startDate"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="endDate"
                    className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                  >
                    End Date *
                  </label>
                  <input
                    type="date"
                    id="endDate"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Reviewers Assignment */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
              Assign Reviewers
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
              Select 1 supervisor (70% weight) and 2 coworkers (10% each). Self-review (10%) is automatic.
            </p>

            <div className="space-y-4">
              <div>
                <label
                  htmlFor="supervisor"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Direct Supervisor * (70% weight)
                </label>
                <select
                  id="supervisor"
                  value={supervisorId}
                  onChange={(e) => setSupervisorId(e.target.value)}
                  required
                  disabled={!selectedEmployee}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50"
                >
                  <option value="">Choose supervisor...</option>
                  {availableReviewers.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} - {emp.position || "No position"}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="coworker1"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Coworker 1 * (10% weight)
                </label>
                <select
                  id="coworker1"
                  value={coworkerIds[0]}
                  onChange={(e) => setCoworkerIds([e.target.value, coworkerIds[1]])}
                  required
                  disabled={!selectedEmployee}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50"
                >
                  <option value="">Choose coworker...</option>
                  {availableReviewers
                    .filter((e) => e.id !== supervisorId)
                    .map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} - {emp.position || "No position"}
                      </option>
                    ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="coworker2"
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
                >
                  Coworker 2 * (10% weight)
                </label>
                <select
                  id="coworker2"
                  value={coworkerIds[1]}
                  onChange={(e) => setCoworkerIds([coworkerIds[0], e.target.value])}
                  required
                  disabled={!selectedEmployee}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white disabled:opacity-50"
                >
                  <option value="">Choose coworker...</option>
                  {availableReviewers
                    .filter((e) => e.id !== supervisorId && e.id !== coworkerIds[0])
                    .map((emp) => (
                      <option key={emp.id} value={emp.id}>
                        {emp.name} - {emp.position || "No position"}
                      </option>
                    ))}
                </select>
              </div>

              <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md p-3">
                <p className="text-sm text-blue-800 dark:text-blue-200">
                  Self-review (10% weight) will be automatically assigned to the employee
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <Link
              href="/dashboard"
              className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm text-sm font-medium text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={isLoading}
              className="px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
            >
              {isLoading ? "Creating..." : "Create Review Cycle"}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
