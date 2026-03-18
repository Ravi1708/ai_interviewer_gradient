import type { Question, EnhancedQuestion } from "@/types/interview"

type AnyQuestion = Question | EnhancedQuestion

const categoryStyles: Record<
	string,
	{ bg: string; text: string; label: string }
> = {
	hr: {
		bg: "bg-purple-100 dark:bg-purple-900/30",
		text: "text-purple-700 dark:text-purple-300",
		label: "HR",
	},
	technical: {
		bg: "bg-green-100 dark:bg-green-900/30",
		text: "text-green-700 dark:text-green-300",
		label: "Technical",
	},
	behavioral: {
		bg: "bg-amber-100 dark:bg-amber-900/30",
		text: "text-amber-700 dark:text-amber-300",
		label: "Behavioral",
	},
	situational_behavioral: {
		bg: "bg-amber-100 dark:bg-amber-900/30",
		text: "text-amber-700 dark:text-amber-300",
		label: "Situational / Behavioral",
	},
}

export default function QuestionCard({ question }: { question: AnyQuestion }) {
	const style = categoryStyles[question.category] ?? categoryStyles.behavioral

	return (
		<div className="rounded-lg border border-gray-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-900">
			<span
				className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${style.bg} ${style.text}`}
			>
				{style.label}
			</span>
			<p className="mt-2 text-gray-900 dark:text-white">{question.text}</p>
		</div>
	)
}
