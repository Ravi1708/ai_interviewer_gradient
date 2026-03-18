"use client";

import { useMutation } from "@tanstack/react-query";
import type {
	AnalyzeResumeRequest,
	AnalyzeResumeResponse,
} from "@/types/interview";

export function useAnalyzeResume() {
	return useMutation<AnalyzeResumeResponse, Error, AnalyzeResumeRequest>({
		mutationFn: async (payload: AnalyzeResumeRequest) => {
			const res = await fetch(`/api/analyze-resume`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});

			if (!res.ok) {
				const data = await res.json().catch(() => null);
				throw new Error(
					data?.error || `Resume analysis failed (${res.status})`,
				);
			}

			return res.json();
		},
	});
}
