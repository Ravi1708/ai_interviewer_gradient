"use client";

import { useMutation } from "@tanstack/react-query";
import type {
	EnhancedEvaluateAnswerRequest,
	EnhancedEvaluateAnswerResponse,
} from "@/types/interview";

export function useEvaluateAnswer() {
	return useMutation<
		EnhancedEvaluateAnswerResponse,
		Error,
		EnhancedEvaluateAnswerRequest
	>({
		mutationFn: async (payload: EnhancedEvaluateAnswerRequest) => {
			const res = await fetch(`/api/evaluate-answer`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});

			if (!res.ok) {
				const data = await res.json().catch(() => ({}));
				throw new Error(
					data?.error ||
						`Evaluation failed (${res.status}). Please try again.`,
				);
			}

			return res.json();
		},
	});
}
