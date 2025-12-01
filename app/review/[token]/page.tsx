"use client"

import { useEffect, useState } from "react"
import { useParams } from "next/navigation"
import { CheckCircle } from "lucide-react"

type ReviewData = {
  id: string
  reviewee: {
    name: string
    position: string | null
    department: string | null
  }
  reviewCycle: {
    quarter: string
    year: number
  }
  relationshipType: string
  status: string
}

type CategoryResponse = {
  score: number
  comments: string
}

const CATEGORIES = [
  {
    id: "execution",
    name: "Execution",
    weight: 40,
    description:
      "Measures the individual's ability to deliver on objectives efficiently and effectively. This includes speed of delivery, reliability in meeting deadlines, technical proficiency, and accountability for outcomes. A high score indicates consistent delivery of high-impact work with minimal supervision.",
  },
  {
    id: "organisation",
    name: "Organisation",
    weight: 15,
    description:
      "Assesses how well the individual plans, prioritises, and manages workload. Includes task ownership, structured thinking, ability to document processes, and discipline in managing competing priorities. Strong organisation reflects proactive time management and operational control.",
  },
  {
    id: "collaboration",
    name: "Collaboration",
    weight: 10,
    description:
      "Evaluates teamwork, communication, and cross-functional alignment. Focuses on how effectively the individual works with others to achieve shared goals, contributes to a positive culture, and provides support or knowledge-sharing across teams.",
  },
  {
    id: "innovation",
    name: "Innovation",
    weight: 10,
    description:
      "Captures creativity, initiative, and contribution of new ideas to process or product improvements. Reflects the willingness to challenge existing methods, adopt new technologies, or suggest better ways of achieving business outcomes. High scores indicate forward-thinking and adaptability.",
  },
  {
    id: "quality",
    name: "Quality of Work",
    weight: 20,
    description:
      "Measures the overall standard, accuracy, and completeness of work delivered. Includes attention to detail, adherence to standards or specifications, and reduction of rework or errors. Consistently high-quality work enhances reliability and trust in output.",
  },
  {
    id: "leadership",
    name: "Leadership / Initiative",
    weight: 5,
    description:
      "For senior roles, measuring how they guide, set expectations, influence others, mentor, or drive team momentum. For others, measures pro-activeness, taking on initiatives, and play a bigger role than what is expected.",
  },
  {
    id: "professionalism",
    name: "Professionalism",
    weight: 5,
    description:
      "Professionalism reflects an individual's reliability, discipline, and conduct in the workplace. It encompasses consistent attendance and punctuality, respectful interaction with colleagues, and adherence to company policies and procedures. Professionalism also extends to the care and responsible use of office equipment and shared resources, ensuring a clean, efficient, and secure working environment. Employees demonstrating professionalism uphold the company's values, represent the organisation positively in all engagements, and contribute to a culture of accountability and mutual respect.",
  },
]

export default function ReviewFormPage() {
  const params = useParams()
  const token = params.token as string

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")
  const [reviewData, setReviewData] = useState<ReviewData | null>(null)
  const [responses, setResponses] = useState<Record<string, CategoryResponse>>(
    {}
  )
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  useEffect(() => {
    // Initialize responses
    const initialResponses: Record<string, CategoryResponse> = {}
    CATEGORIES.forEach((cat) => {
      initialResponses[cat.id] = { score: 5, comments: "" }
    })
    setResponses(initialResponses)

    // Fetch review data
    fetch(`/api/review/${token}`)
      .then(async (res) => {
        if (!res.ok) {
          const error = await res.json()
          throw new Error(error.error || "Failed to load review")
        }
        return res.json()
      })
      .then((data) => {
        setReviewData(data)
        setLoading(false)
      })
      .catch((err) => {
        setError(err.message)
        setLoading(false)
      })
  }, [token])

  const handleScoreChange = (categoryId: string, score: number) => {
    setResponses((prev) => ({
      ...prev,
      [categoryId]: { ...prev[categoryId], score },
    }))
  }

  const handleCommentChange = (categoryId: string, comments: string) => {
    setResponses((prev) => ({
      ...prev,
      [categoryId]: { ...prev[categoryId], comments },
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSubmitting(true)
    setError("")

    try {
      const res = await fetch(`/api/review/${token}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ responses }),
      })

      if (!res.ok) {
        const error = await res.json()
        throw new Error(error.error || "Failed to submit review")
      }

      setSubmitted(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-gray-600 dark:text-gray-400">Loading...</div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 shadow rounded-lg p-6">
          <div className="text-center">
            <h2 className="text-xl font-bold text-red-600 dark:text-red-400 mb-2">
              Error
            </h2>
            <p className="text-gray-600 dark:text-gray-400">{error}</p>
          </div>
        </div>
      </div>
    )
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 px-4">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 shadow rounded-lg p-8 text-center">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100 dark:bg-green-900 mb-4">
            <CheckCircle className="h-10 w-10 text-green-600 dark:text-green-400" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Review Submitted!
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Thank you for completing the review. Your feedback has been recorded.
          </p>
        </div>
      </div>
    )
  }

  if (!reviewData) return null

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6 mb-6">
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Quarterly Performance Review
          </h1>
          <div className="text-sm text-gray-600 dark:text-gray-400">
            <p>
              <span className="font-medium">Reviewee:</span>{" "}
              {reviewData.reviewee.name}
            </p>
            {reviewData.reviewee.position && (
              <p>
                <span className="font-medium">Position:</span>{" "}
                {reviewData.reviewee.position}
              </p>
            )}
            <p>
              <span className="font-medium">Period:</span>{" "}
              {reviewData.reviewCycle.quarter} {reviewData.reviewCycle.year}
            </p>
            <p className="mt-2 text-gray-500 dark:text-gray-400">
              This review is anonymous. Please provide honest and constructive
              feedback.
            </p>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-6">
          {CATEGORIES.map((category, index) => (
            <div
              key={category.id}
              className="bg-white dark:bg-gray-800 shadow rounded-lg p-6"
            >
              <div className="mb-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                    {index + 1}. {category.name}
                  </h3>
                  <span className="text-sm font-medium text-indigo-600 dark:text-indigo-400">
                    {category.weight}% weight
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {category.description}
                </p>
              </div>

              {/* Score Selection */}
              <div className="mb-4">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                  Score (1-10) *
                </label>
                <div className="flex flex-wrap gap-2">
                  {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((score) => (
                    <button
                      key={score}
                      type="button"
                      onClick={() => handleScoreChange(category.id, score)}
                      className={`w-12 h-12 rounded-lg border-2 font-semibold transition-all ${
                        responses[category.id]?.score === score
                          ? "border-indigo-600 bg-indigo-600 text-white"
                          : "border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:border-indigo-400 dark:hover:border-indigo-400"
                      }`}
                    >
                      {score}
                    </button>
                  ))}
                </div>
                <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-2">
                  <span>Needs Improvement</span>
                  <span>Outstanding</span>
                </div>
              </div>

              {/* Comments */}
              <div>
                <label
                  htmlFor={`comments-${category.id}`}
                  className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2"
                >
                  Additional Comments (Optional)
                </label>
                <textarea
                  id={`comments-${category.id}`}
                  rows={3}
                  value={responses[category.id]?.comments || ""}
                  onChange={(e) =>
                    handleCommentChange(category.id, e.target.value)
                  }
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="Provide specific examples or suggestions..."
                />
              </div>
            </div>
          ))}

          {/* Submit Button */}
          <div className="bg-white dark:bg-gray-800 shadow rounded-lg p-6">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Please review your scores before submitting. You cannot edit
                your review after submission.
              </p>
              <button
                type="submit"
                disabled={submitting}
                className="ml-4 px-6 py-3 border border-transparent rounded-md shadow-sm text-base font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 whitespace-nowrap"
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
