export interface SkillProfile {
	roleTitle: string
	keySkills: string[]
	experienceLevel: string
	technologies: string[]
}

export interface Question {
	id: string
	text: string
	category: "hr" | "technical" | "behavioral"
}

export interface AnswerRecord {
	questionId: string
	answerText: string
	followUpQuestion?: string
	followUpAnswer?: string
}

export interface EvaluationScores {
	relevance: number
	technicalAccuracy: number
	completeness: number
	clarity: number
	confidence: number
}

export interface Evaluation {
	questionId: string
	scores: EvaluationScores
	feedback: string
}

export interface SkillGapAnalysis {
	matchedSkills: string[]
	missingSkills: string[]
}

export interface FeedbackReport {
	overallScore: number
	strengths: string[]
	weaknesses: string[]
	improvements: string[]
	skillGap: SkillGapAnalysis
	evaluations: Evaluation[]
}

// Existing API Request/Response types

export interface GenerateQuestionsRequest {
	resume: string
	jobDescription: string
}

export interface GenerateQuestionsResponse {
	skillProfile: SkillProfile
	questions: Question[]
}

export interface EvaluateAnswerRequest {
	question: string
	answer: string
	resume: string
	jobDescription: string
}

export interface EvaluateAnswerResponse {
	scores: EvaluationScores
	feedback: string
	followUpQuestion?: string
}

export interface GenerateReportRequest {
	questions: Array<{ question: string; answer: string }>
	resume: string
	jobDescription: string
	evaluations: Evaluation[]
}

export interface GenerateReportResponse {
	report: FeedbackReport
}

// ============================================================
// Enhanced types for Interview Enhancement
// ============================================================

// --- Resume Analysis ---

export interface SkillEntry {
	name: string
	proficiencyIndicator: "beginner" | "intermediate" | "advanced" | "expert"
	evidence: string
}

export interface EnhancedSkillProfile {
	roleTitle: string
	keySkills: SkillEntry[]
	experienceLevel: string
	technologies: string[]
	notableProjects: string[]
	strengths: string[]
	likelyWeakAreas: string[]
}

// --- JD Analysis ---

export interface JDSkillEntry {
	name: string
	priorityWeight: number // 1-10
}

export interface JDProfile {
	requiredSkills: JDSkillEntry[]
	seniorityLevel: string
	domainExpectations: string[]
	interviewTopicPriorities: string[]
}

// --- Question Planning ---

export interface EnhancedQuestion {
	id: string
	text: string
	category: "hr" | "technical" | "situational_behavioral"
	orderIndex: number
}

export interface QuestionPlan {
	questions: EnhancedQuestion[]
	hrCount: number
	technicalCount: number
	situationalBehavioralCount: number
}

export interface RequestedQuestionCounts {
	hrCount: number
	technicalCount: number
	situationalBehavioralCount: number
}

// --- Evaluation ---

export interface EnhancedEvaluationScores {
	technicalRelevance: number // 1-10
	completeness: number // 1-10
	clarity: number // 1-10
	communicationQuality: number // 1-10
	confidence: number // 1-10
	jdAlignment: number // 1-10
}

export interface JDMatchAnalysis {
	questionId: string
	addressedKeywords: string[]
	missedKeywords: string[]
}

export interface AggregateJDMatchAnalysis {
	totalKeywords: string[]
	coveredKeywords: string[]
	uncoveredKeywords: string[]
	coveragePercentage: number
}

export interface EnhancedEvaluation {
	questionId: string
	scores: EnhancedEvaluationScores
	feedback: string
	jdMatchAnalysis: JDMatchAnalysis
}

// --- Feedback Report ---

export interface PerQuestionFeedback {
	questionId: string
	questionText: string
	answerSummary: string
	missingPoints: string[]
	idealAnswerGuidance: string
	scores: EnhancedEvaluationScores
	jdMatchAnalysis: JDMatchAnalysis
}

export interface ImprovementRecommendation {
	area: string
	description: string
	practiceActions: string[]
}

export interface ImprovementPlanData {
	recommendations: ImprovementRecommendation[]
}

export interface EnhancedFeedbackReport {
	overallScore: number // 0-100
	communicationScore: number // 0-100
	technicalRelevanceScore: number // 0-100
	confidenceClarityScore: number // 0-100
	perQuestionFeedback: PerQuestionFeedback[]
	aggregateJDMatch: AggregateJDMatchAnalysis
	improvementPlan: ImprovementPlanData
}

// --- Session Persistence ---

export interface SessionRecord {
	sessionId: string
	anonymousUserId: string
	createdAt: string // ISO 8601
	roleTitle: string
	interviewMode: "text" | "audio"
	skillProfile: EnhancedSkillProfile
	jdProfile: JDProfile
	questionPlan: QuestionPlan
	answers: AnswerRecord[]
	evaluations: EnhancedEvaluation[]
	report: EnhancedFeedbackReport
	resumeFileRef?: string
	audioFileRefs?: string[]
}

export interface SessionSummary {
	sessionId: string
	createdAt: string
	roleTitle: string
	overallScore: number
	interviewMode: "text" | "audio"
}

// ============================================================
// API Request/Response DTO types
// ============================================================

// POST /api/analyze-resume
export interface AnalyzeResumeRequest {
	resumeText?: string
	fileRef?: string
}
export interface AnalyzeResumeResponse {
	skillProfile: EnhancedSkillProfile
}

// POST /api/analyze-jd
export interface AnalyzeJDRequest {
	jdText: string
}
export interface AnalyzeJDResponse {
	jdProfile: JDProfile
}

// POST /api/plan-questions
export interface PlanQuestionsRequest {
	skillProfile: EnhancedSkillProfile
	jdProfile: JDProfile
	requestedCounts?: RequestedQuestionCounts
	resumeText?: string
	jdText?: string
}
export interface PlanQuestionsResponse {
	questionPlan: QuestionPlan
}

// POST /api/evaluate-answer (enhanced)
export interface EnhancedEvaluateAnswerRequest {
	question: string
	answer: string
	resumeText: string
	jdText: string
	jdProfile?: JDProfile
	questionId?: string
}
export interface EnhancedEvaluateAnswerResponse {
	scores: EnhancedEvaluationScores
	feedback: string
	jdMatchAnalysis: JDMatchAnalysis
	followUpQuestion?: string
}

// POST /api/generate-report (enhanced)
export interface QuestionWithAnswer {
	question: string
	answer: string
}
export interface EnhancedGenerateReportRequest {
	sessionId: string
	anonymousUserId: string
	interviewMode: "text" | "audio"
	questions: QuestionWithAnswer[]
	evaluations: EnhancedEvaluation[]
	skillProfile: EnhancedSkillProfile
	jdProfile: JDProfile
	jdMatchAnalyses: JDMatchAnalysis[]
	questionPlan: QuestionPlan
	answers: AnswerRecord[]
	resumeText: string
	jdText: string
	resumeFileRef?: string
}
export interface EnhancedGenerateReportResponse {
	report: EnhancedFeedbackReport
}

// POST /api/transcribe-answer
export interface TranscribeAnswerRequest {
	sessionId: string
	questionId: string
	audio: Blob
}

export interface TranscribeAnswerResponse {
	transcript: string
}

// GET /api/sessions
export interface ListSessionsResponse {
	sessions: SessionSummary[]
}

// DELETE /api/sessions/:sessionId
export interface DeleteSessionResponse {
	deleted: boolean
}
