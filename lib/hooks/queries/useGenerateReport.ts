"use client";

import { useMutation } from "@tanstack/react-query";
import type {
	EnhancedGenerateReportRequest,
	EnhancedGenerateReportResponse,
} from "@/types/interview";

export function useGenerateReport() {
	return useMutation<
		EnhancedGenerateReportResponse,
		Error,
		EnhancedGenerateReportRequest
	>({
		mutationFn: async (payload: EnhancedGenerateReportRequest) => {
			const res = await fetch(`/api/generate-report`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});

			if (!res.ok) {
				const data = await res.json().catch(() => ({}));
				throw new Error(
					data?.error ||
						`Report generation failed (${res.status}). Please try again.`,
				);
			}

			return res.json();
		},
	});
}
