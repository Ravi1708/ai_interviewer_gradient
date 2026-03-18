"use client";

import { useMutation } from "@tanstack/react-query";
import type { AnalyzeJDRequest, AnalyzeJDResponse } from "@/types/interview";

export function useAnalyzeJD() {
	return useMutation<AnalyzeJDResponse, Error, AnalyzeJDRequest>({
		mutationFn: async (payload: AnalyzeJDRequest) => {
			const res = await fetch(`/api/analyze-jd`, {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify(payload),
			});

			if (!res.ok) {
				const data = await res.json().catch(() => null);
				throw new Error(
					data?.error || `JD analysis failed (${res.status})`,
				);
			}

			return res.json();
		},
	});
}
