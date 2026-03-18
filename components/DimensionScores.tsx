import type { EnhancedFeedbackReport } from "@/types/interview"

const dimensions: {
	key: keyof Pick<
		EnhancedFeedbackReport,
		| "overallScore"
		| "communicationScore"
		| "technicalRelevanceScore"
		| "confidenceClarityScore"
	>
	label: string
	color: string
}[] = [
	{ key: "overallScore", label: "Overall", color: "bg-blue-600" },
	{
		key: "communicationScore",
		label: "Communication",
		color: "bg-emerald-500",
	},
	{
		key: "technicalRelevanceScore",
		label: "Technical Relevance",
		color: "bg-violet-500",
	},
	{
		key: "confidenceClarityScore",
		label: "Confidence & Clarity",
		color: "bg-amber-500",
	},
]

function scoreColor(value: number): string {
	if (value >= 70) return "text-green-600 dark:text-green-400"
	if (value >= 40) return "text-yellow-600 dark:text-yellow-400"
	return "text-red-600 dark:text-red-400"
}

export default function DimensionScores({
	report,
}: {
	report: EnhancedFeedbackReport
}) {
	return (
		<div className="space-y-4">
			{dimensions.map(({ key, label, color }) => {
				const value = report[key]
				return (
					<div key={key}>
						<div className="mb-1 flex items-center justify-between">
							<span className="text-sm font-medium text-gray-700 dark:text-gray-300">
								{label}
							</span>
							<span className={`text-sm font-semibold ${scoreColor(value)}`}>
								{value}/100
							</span>
						</div>
						<div className="h-3 w-full overflow-hidden rounded-full bg-gray-200 dark:bg-gray-700">
							<div
								className={`h-full rounded-full ${color} transition-all`}
								style={{ width: `${value}%` }}
								role="progressbar"
								aria-valuenow={value}
								aria-valuemin={0}
								aria-valuemax={100}
								aria-label={`${label}: ${value} out of 100`}
							/>
						</div>
					</div>
				)
			})}
		</div>
	)
}
