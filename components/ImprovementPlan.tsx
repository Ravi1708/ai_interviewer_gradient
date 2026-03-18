import type { ImprovementPlanData } from "@/types/interview"

export default function ImprovementPlan({
	plan,
}: {
	plan: ImprovementPlanData
}) {
	if (!plan.recommendations || plan.recommendations.length === 0) {
		return (
			<p className="text-sm text-gray-500">
				No improvement recommendations available.
			</p>
		)
	}

	return (
		<div className="space-y-4">
			{plan.recommendations.map((rec, i) => (
				<div
					key={i}
					className="rounded-lg border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800"
				>
					<h4 className="text-sm font-semibold text-gray-900 dark:text-white">
						{rec.area}
					</h4>
					<p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
						{rec.description}
					</p>
					{rec.practiceActions.length > 0 && (
						<ul className="mt-2 list-inside list-disc space-y-1 text-sm text-gray-700 dark:text-gray-300">
							{rec.practiceActions.map((action, j) => (
								<li key={j}>{action}</li>
							))}
						</ul>
					)}
				</div>
			))}
		</div>
	)
}
