"use client"

import React from "react"
import { QueryClientProvider } from "@tanstack/react-query"
import { InterviewProvider } from "@/context/InterviewContext"
import { queryClient } from "@/lib/query-client"
import { Toaster } from "@/components/ui/sonner"

export function Providers({ children }: { children: React.ReactNode }) {
	return (
		<QueryClientProvider client={queryClient}>
			<InterviewProvider>{children}</InterviewProvider>
			<Toaster position="top-right" richColors closeButton />
		</QueryClientProvider>
	)
}
