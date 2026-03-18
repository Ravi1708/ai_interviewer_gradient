import type { EvaluationScores } from "@/types/interview"

const criteria: { key: keyof EvaluationScores; label: string }[] = [
	{ key: "relevance", label: "Relevance" },
	{ key: "technicalAccuracy", label: "Technical Accuracy" },
	{ key: "completeness", label: "Completeness" },
	{ key: "clarity", label: "Clarity" },
	{ key: "confidence", label: "Confidence" },
]

export default function ScoreRadar({ scores }: { scores: EvaluationScores }) {
	return (
		<div className="space-y-2">
			{criteria.map(({ key, label }) => {
				const value = scores[key]
				const pct = (value / 10) * 100
				return (
					<div key={key} className="flex items-center gap-3">
						<span className="w-36 shrink-0 text-sm text-gray-600 dark:text-gray-400">
							{label}
						</span>
						<div className="h-2.5 flex-1 rounded-full bg-gray-200 dark:bg-gray-700">
							<div
								className="h-2.5 rounded-full bg-blue-600"
								style={{ width: `${pct}%` }}
							/>
						</div>
						<span className="w-8 text-right text-sm font-medium text-gray-900 dark:text-white">
							{value}
						</span>
					</div>
				)
			})}
		</div>
	)
}
