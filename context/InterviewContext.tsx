"use client"

import React, {
	createContext,
	useContext,
	useState,
	useEffect,
	useCallback,
} from "react"
import type {
	SkillProfile,
	Question,
	AnswerRecord,
	Evaluation,
	FeedbackReport,
	EnhancedSkillProfile,
	JDProfile,
	EnhancedEvaluation,
	EnhancedFeedbackReport,
	JDMatchAnalysis,
	RequestedQuestionCounts,
} from "@/types/interview"

export interface InterviewState {
	// Existing fields (preserved for backward compatibility)
	candidateName: string
	resumeInput: string
	jdInput: string
	skillProfile: SkillProfile | null
	questions: Question[]
	currentQuestionIndex: number
	answers: AnswerRecord[]
	evaluations: Evaluation[]
	report: FeedbackReport | null

	// Interview session fields
	sessionId: string | null
	interviewMode: "text" | "audio" | null
	consentGiven: boolean
	jdMatchAnalyses: JDMatchAnalysis[]
	enhancedSkillProfile: EnhancedSkillProfile | null
	jdProfile: JDProfile | null
	enhancedEvaluations: EnhancedEvaluation[]
	enhancedReport: EnhancedFeedbackReport | null
	requestedQuestionCounts: RequestedQuestionCounts
	askFollowUps: boolean
}

const initialState: InterviewState = {
	candidateName: "",
	resumeInput: "",
	jdInput: "",
	skillProfile: null,
	questions: [],
	currentQuestionIndex: 0,
	answers: [],
	evaluations: [],
	report: null,

	sessionId: null,
	interviewMode: null,
	consentGiven: false,
	jdMatchAnalyses: [],
	enhancedSkillProfile: null,
	jdProfile: null,
	enhancedEvaluations: [],
	enhancedReport: null,
	requestedQuestionCounts: {
		hrCount: 3,
		technicalCount: 3,
		situationalBehavioralCount: 3,
	},
	askFollowUps: true,
}

const STORAGE_KEY = "interviewSession"
const ANONYMOUS_USER_ID_KEY = "interviewSessionId"

/**
 * Generate a UUID v4. Uses crypto.randomUUID when available,
 * falls back to a manual implementation for older browsers.
 */
function generateUUID(): string {
	if (typeof crypto !== "undefined" && crypto.randomUUID) {
		return crypto.randomUUID()
	}
	// Fallback for environments without crypto.randomUUID
	return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
		const r = (Math.random() * 16) | 0
		const v = c === "x" ? r : (r & 0x3) | 0x8
		return v.toString(16)
	})
}

/**
 * Get or create the anonymous user ID stored in localStorage.
 * This persists across browser sessions for session history access.
 */
function getAnonymousUserId(): string {
	if (typeof window === "undefined") {
		return ""
	}
	try {
		const existing = localStorage.getItem(ANONYMOUS_USER_ID_KEY)
		if (existing) {
			return existing
		}
		const newId = generateUUID()
		localStorage.setItem(ANONYMOUS_USER_ID_KEY, newId)
		return newId
	} catch {
		// localStorage unavailable — generate ephemeral ID
		return generateUUID()
	}
}

interface InterviewContextValue {
	state: InterviewState
	setState: (
		updater:
			| Partial<InterviewState>
			| ((prev: InterviewState) => Partial<InterviewState>),
	) => void
	resetSession: () => void
	anonymousUserId: string
}

const InterviewContext = createContext<InterviewContextValue | undefined>(
	undefined,
)

export function InterviewProvider({ children }: { children: React.ReactNode }) {
	const [anonymousUserId] = useState<string>(() => getAnonymousUserId())

	const [state, setStateRaw] = useState<InterviewState>(() => {
		if (typeof window !== "undefined") {
			try {
				const stored = sessionStorage.getItem(STORAGE_KEY)
				if (stored) {
					return { ...initialState, ...JSON.parse(stored) }
				}
			} catch {
				// sessionStorage unavailable or corrupt — use defaults
			}
		}
		return initialState
	})

	// Persist to sessionStorage on every state change
	useEffect(() => {
		try {
			sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state))
		} catch {
			// storage full or unavailable — silently ignore
		}
	}, [state])

	const setState = useCallback(
		(
			updater:
				| Partial<InterviewState>
				| ((prev: InterviewState) => Partial<InterviewState>),
		) => {
			setStateRaw((prev) => {
				const partial = typeof updater === "function" ? updater(prev) : updater
				const next = { ...prev, ...partial }
				// Synchronously persist so navigation reads fresh state
				try {
					sessionStorage.setItem(STORAGE_KEY, JSON.stringify(next))
				} catch {
					// storage full or unavailable
				}
				return next
			})
		},
		[],
	)

	const resetSession = useCallback(() => {
		setStateRaw(initialState)
		try {
			sessionStorage.removeItem(STORAGE_KEY)
		} catch {
			// ignore
		}
	}, [])

	return (
		<InterviewContext.Provider
			value={{ state, setState, resetSession, anonymousUserId }}
		>
			{children}
		</InterviewContext.Provider>
	)
}

export function useInterview(): InterviewContextValue {
	const ctx = useContext(InterviewContext)
	if (!ctx) {
		throw new Error("useInterview must be used within an InterviewProvider")
	}
	return ctx
}
