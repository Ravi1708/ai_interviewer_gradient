"use client";

import { useMutation } from "@tanstack/react-query";
import type {
	PlanQuestionsRequest,
	PlanQuestionsResponse,
} from "@/types/interview";

export function usePlanQuestions() {
	return useMutation<PlanQuestionsResponse, Error, PlanQuestionsRequest>({
		mutationFn: async (payload: PlanQuestionsRequest) => {
			const res = await fetch(`/api/plan-questions`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});

			if (!res.ok) {
				const data = await res.json().catch(() => null);
				throw new Error(
					data?.error || `Question planning failed (${res.status})`,
				);
			}

			return res.json();
		},
	});
}
