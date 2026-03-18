"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useInterview } from "@/context/InterviewContext"
import { usePlanQuestions } from "@/lib/hooks/queries/usePlanQuestions"
import ErrorAlert from "@/components/ErrorAlert"
import LoadingSpinner from "@/components/LoadingSpinner"
import QuestionCard from "@/components/QuestionCard"
import ModeSelector from "@/components/ModeSelector"
import type { EnhancedQuestion } from "@/types/interview"

const categoryOrder: EnhancedQuestion["category"][] = [
	"hr",
	"technical",
	"situational_behavioral",
]
const categoryLabels: Record<EnhancedQuestion["category"], string> = {
	hr: "HR Questions",
	technical: "Technical Questions",
	situational_behavioral: "Situational / Behavioral Questions",
}

export default function QuestionsPreviewPage() {
	const router = useRouter()
	const { state, setState } = useInterview()
	const {
		enhancedSkillProfile,
		jdProfile,
		questions,
		candidateName,
		requestedQuestionCounts,
		resumeInput,
		jdInput,
	} = state
	const displayName = candidateName?.trim() || "Candidate"

	const [planQuestions, setPlanQuestions] = useState<EnhancedQuestion[]>(() => {
		if (questions && questions.length > 0) {
			return questions?.map(
				(q, i) =>
					({
						id: q.id,
						text: q.text,
						category:
							q.category === "behavioral"
								? "situational_behavioral"
								: q.category,
						orderIndex: i,
					}) as EnhancedQuestion,
			)
		}
		return []
	})

	const planMutation = usePlanQuestions()
	const isLoading = planMutation.isPending
	const apiError = planMutation.error?.message || null

	// Trigger question planning when profiles are available but no questions yet
	useEffect(() => {
		if (planQuestions.length > 0) return
		if (!enhancedSkillProfile || !jdProfile) return

		planMutation.mutate({
			skillProfile: enhancedSkillProfile,
			jdProfile,
			requestedCounts: requestedQuestionCounts,
			resumeText: resumeInput,
			jdText: jdInput,
		})
	}, [
		enhancedSkillProfile,
		jdProfile,
		jdInput,
		planQuestions.length,
		resumeInput,
		requestedQuestionCounts,
	])

	// Update context when questions are received
	useEffect(() => {
		if (planMutation.data) {
			const sorted = [...planMutation.data.questionPlan.questions].sort(
				(a, b) => a.orderIndex - b.orderIndex,
			)
			setPlanQuestions(sorted)
			setState({
				questions: sorted.map((q) => ({
					id: q.id,
					text: q.text,
					category:
						q.category === "situational_behavioral" ? "behavioral" : q.category,
				})),
			})
		}
	}, [planMutation.data, setState])

	function handleRetry() {
		planMutation.reset()
		setPlanQuestions([])
	}

	function handleModeSelect(mode: "text" | "audio") {
		setState({ interviewMode: mode })
		router.push("/interview")
	}

	if (!enhancedSkillProfile || !jdProfile) {
		return (
			<div className="flex min-h-screen items-start justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
				<div className="w-full max-w-2xl">
					<ErrorAlert
						message="No profile data available. Please go back and submit your resume and job description first."
						onRetry={() => router.push("/input")}
					/>
				</div>
			</div>
		)
	}

	if (isLoading) {
		return (
			<div className="flex min-h-screen items-start justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
				<div className="w-full max-w-2xl">
					<LoadingSpinner message="Generating your interview questions..." />
				</div>
			</div>
		)
	}

	if (apiError) {
		return (
			<div className="flex min-h-screen items-start justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
				<div className="w-full max-w-2xl">
					<ErrorAlert message={apiError} onRetry={handleRetry} />
				</div>
			</div>
		)
	}

	if (planQuestions.length === 0) {
		return (
			<div className="flex min-h-screen items-start justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
				<div className="w-full max-w-2xl">
					<ErrorAlert
						message="No questions available. Please go back and submit your resume and job description first."
						onRetry={() => router.push("/input")}
					/>
				</div>
			</div>
		)
	}

	const grouped = categoryOrder.reduce(
		(acc, cat) => {
			const items = planQuestions.filter((q) => q.category === cat)
			if (items.length > 0) acc.push({ category: cat, items })
			return acc
		},
		[] as {
			category: EnhancedQuestion["category"]
			items: EnhancedQuestion[]
		}[],
	)

	return (
		<div className="flex min-h-screen items-start justify-center bg-gray-50 px-4 py-12 dark:bg-gray-950">
			<div className="w-full max-w-2xl space-y-8">
				<div>
					<h1 className="text-2xl font-bold text-gray-900 dark:text-white">
						{displayName}, Here Are Your Interview Questions
					</h1>
					<p className="mt-1 text-gray-600 dark:text-gray-400">
						Review the question set below, then choose how you&apos;d like to
						run your interview.
					</p>
				</div>

				{grouped.map(({ category, items }) => (
					<section key={category} aria-labelledby={`heading-${category}`}>
						<h2
							id={`heading-${category}`}
							className="mb-3 text-lg font-semibold text-gray-800 dark:text-gray-200"
						>
							{categoryLabels[category]}
						</h2>
						<div className="space-y-3">
							{items.map((q) => (
								<QuestionCard key={q.id} question={q} />
							))}
						</div>
					</section>
				))}

				<ModeSelector onSelectMode={handleModeSelect} />
			</div>
		</div>
	)
}
