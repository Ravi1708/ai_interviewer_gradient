import { QueryClient, MutationCache } from "@tanstack/react-query"
import { toast } from "sonner"

export const queryClient = new QueryClient({
	mutationCache: new MutationCache({
		onError: (error) => {
			toast.error(error.message || "Something went wrong. Please try again.")
		},
	}),
	defaultOptions: {
		queries: {
			staleTime: 1000 * 60 * 5, // 5 minutes for analysis results
			gcTime: 1000 * 60 * 10, // 10 minutes garbage collection
			retry: 1, // Retry once on failure
			retryDelay: (attemptIndex) => Math.min(1000 * 2 ** attemptIndex, 30000),
		},
		mutations: {
			retry: 0,
		},
	},
})
