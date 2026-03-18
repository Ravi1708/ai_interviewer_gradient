import { HttpException, HttpStatus, Injectable } from "@nestjs/common"
import { v4 as uuidv4 } from "uuid"
import {
	AnalyzeResumeDto,
	AnalyzeJDDto,
	PlanQuestionsDto,
	EvaluateAnswerDto,
	GenerateReportDto,
	TranscribeAnswerDto,
} from "../common/dto"
import { ResumeAnalyzerAgent } from "../agents/resume-analyzer/resume-analyzer.agent"
import { JDAnalyzerAgent } from "../agents/jd-analyzer/jd-analyzer.agent"
import { QuestionPlannerAgent } from "../agents/question-planner/question-planner.agent"
import { EvaluationAgent } from "../agents/evaluation/evaluation.agent"
import { FeedbackCoachAgent } from "../agents/feedback-coach/feedback-coach.agent"
import { SessionStoreService } from "../storage/session-store.service"
import { FileStorageService } from "../storage/file-storage.service"
import type {
	JDProfile,
	EnhancedEvaluation,
	EnhancedSkillProfile,
	EnhancedFeedbackReport,
	JDMatchAnalysis,
	QuestionPlan,
	AnswerRecord,
	SessionRecord,
} from "@shared/interview"

@Injectable()
export class OrchestratorService {
	constructor(
		private readonly resumeAnalyzer: ResumeAnalyzerAgent,
		private readonly jdAnalyzer: JDAnalyzerAgent,
		private readonly questionPlanner: QuestionPlannerAgent,
		private readonly evaluationAgent: EvaluationAgent,
		private readonly feedbackCoach: FeedbackCoachAgent,
		private readonly sessionStoreService: SessionStoreService,
		private readonly fileStorageService: FileStorageService,
	) {}

	/**
	 * Wraps an agent call in try/catch and returns 502 with agent identification on failure.
	 * Re-throws HttpExceptions (e.g. 400 validation errors) as-is.
	 */
	private async callAgent<T>(
		agentName: string,
		fn: () => Promise<T>,
	): Promise<T> {
		try {
			return await fn()
		} catch (error) {
			if (error instanceof HttpException) {
				throw error
			}
			const message = error instanceof Error ? error.message : "Unknown error"
			throw new HttpException(
				{ error: `${agentName} failed: ${message}` },
				HttpStatus.BAD_GATEWAY,
			)
		}
	}

	async uploadResume(file: Express.Multer.File) {
		const tempSessionId = uuidv4()
		const fileRef = await this.callAgent("File Storage", () =>
			this.fileStorageService.uploadResume(
				tempSessionId,
				file.originalname,
				file.buffer,
			),
		)
		return { fileRef }
	}

	async analyzeResume(dto: AnalyzeResumeDto) {
		let resumeText = dto.resumeText ?? ""
		if (!resumeText && dto.fileRef) {
			const fileBuffer = await this.callAgent("File Storage", () =>
				this.fileStorageService.downloadFile(dto.fileRef!),
			)
			resumeText = fileBuffer.toString("utf-8")
		}
		return this.callAgent("Resume Analyzer Agent", async () => {
			const skillProfile = await this.resumeAnalyzer.analyze(resumeText)
			return { skillProfile }
		})
	}

	async analyzeJD(dto: AnalyzeJDDto) {
		return this.callAgent("JD Analyzer Agent", async () => {
			const jdProfile = await this.jdAnalyzer.analyze(dto.jdText)
			return { jdProfile }
		})
	}

	async planQuestions(dto: PlanQuestionsDto) {
		return this.callAgent("Question Planner Agent", async () => {
			if (!dto.resumeText?.trim()) {
				throw new HttpException(
					{ error: "resumeText is required for question planning" },
					HttpStatus.BAD_REQUEST,
				)
			}
			if (!dto.jdText?.trim()) {
				throw new HttpException(
					{ error: "jdText is required for question planning" },
					HttpStatus.BAD_REQUEST,
				)
			}
			const questionPlan = await this.questionPlanner.plan(
				dto.skillProfile,
				dto.jdProfile,
				dto.resumeText,
				dto.jdText,
				dto.requestedCounts,
			)
			return { questionPlan }
		})
	}

	async evaluateAnswer(dto: EvaluateAnswerDto) {
		return this.callAgent("Evaluation Agent", async () => {
			if (!dto.jdProfile) {
				throw new HttpException(
					{ error: "jdProfile is required for answer evaluation" },
					HttpStatus.BAD_REQUEST,
				)
			}
			const jdProfile = dto.jdProfile as JDProfile
			const { scores, feedback, jdMatchAnalysis } =
				await this.evaluationAgent.evaluate(
					dto.question,
					dto.answer,
					dto.resumeText,
					dto.jdText,
					jdProfile,
					dto.questionId,
				)
			return { scores, feedback, jdMatchAnalysis }
		})
	}

	async transcribeAnswer(
		dto: TranscribeAnswerDto,
		file: Express.Multer.File,
	) {
		return this.callAgent("Speech-to-Text", async () => {
			if (!file.buffer || file.buffer.length === 0) {
				throw new HttpException(
					{ error: "audio file must not be empty" },
					HttpStatus.BAD_REQUEST,
				)
			}

			const transcript =
				await this.fileStorageService.transcribeAudio(
					dto.sessionId,
					dto.questionId,
					file,
				)

			if (!transcript.trim()) {
				throw new HttpException(
					{ error: "Transcription returned an empty transcript" },
					HttpStatus.BAD_GATEWAY,
				)
			}

			return { transcript }
		})
	}

	async generateReport(dto: GenerateReportDto) {
		return this.callAgent("Feedback Coach Agent", async () => {
			const skillProfile = dto.skillProfile as EnhancedSkillProfile
			const jdProfile = dto.jdProfile as JDProfile
			const evaluations = dto.evaluations as EnhancedEvaluation[]
			const jdMatchAnalyses = dto.jdMatchAnalyses as JDMatchAnalysis[]

			const report = await this.feedbackCoach.generateReport({
				questions: dto.questions,
				evaluations,
				skillProfile,
				jdProfile,
				jdMatchAnalyses,
				resumeText: dto.resumeText,
				jdText: dto.jdText,
			})

			const sessionRecord: SessionRecord = {
				sessionId: dto.sessionId,
				anonymousUserId: dto.anonymousUserId,
				createdAt: new Date().toISOString(),
				roleTitle: skillProfile.roleTitle ?? "Unknown Role",
				interviewMode: dto.interviewMode,
				skillProfile,
				jdProfile,
				questionPlan: dto.questionPlan as QuestionPlan,
				answers: dto.answers as AnswerRecord[],
				evaluations,
				report,
				...(dto.resumeFileRef ? { resumeFileRef: dto.resumeFileRef } : {}),
				...(dto.audioFileRefs?.length
					? { audioFileRefs: dto.audioFileRefs }
					: {}),
			}

			await this.sessionStoreService.createSession(sessionRecord)

			return { report }
		})
	}

	async listSessions(userId: string) {
		return this.callAgent("Session Store", async () => {
			const sessions = await this.sessionStoreService.listSessionsByUserId(userId)
			return { sessions }
		})
	}

	async getSession(sessionId: string) {
		return this.callAgent("Session Store", async () => {
			const session = await this.sessionStoreService.getSessionById(sessionId)
			if (!session) {
				throw new HttpException(
					{ error: `Session ${sessionId} not found` },
					HttpStatus.NOT_FOUND,
				)
			}
			return session
		})
	}

	async deleteSession(sessionId: string) {
		const session = await this.callAgent("Session Store", () =>
			this.sessionStoreService.getSessionById(sessionId),
		)
		if (!session) {
			throw new HttpException(
				{ error: `Session ${sessionId} not found` },
				HttpStatus.NOT_FOUND,
			)
		}

		const fileRefs: string[] = [
			...(session.audioFileRefs ?? []),
			...(session.resumeFileRef ? [session.resumeFileRef] : []),
		]
		if (fileRefs.length > 0) {
			await this.callAgent("File Storage", () =>
				this.fileStorageService.deleteFiles(fileRefs),
			)
		}
		await this.callAgent("File Storage", () =>
			this.fileStorageService.deleteSessionFiles(sessionId),
		)

		await this.callAgent("Session Store", () =>
			this.sessionStoreService.deleteSession(sessionId),
		)
		return { deleted: true }
	}
}
