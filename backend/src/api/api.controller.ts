import {
	Body,
	Controller,
	Delete,
	Get,
	Headers,
	HttpException,
	HttpStatus,
	Param,
	ParseUUIDPipe,
	Post,
	Query,
	UploadedFile,
	UseInterceptors,
} from "@nestjs/common"
import { FileInterceptor } from "@nestjs/platform-express"
import { OrchestratorService } from "../orchestrator/orchestrator.service"
import {
	AnalyzeResumeDto,
	AnalyzeJDDto,
	PlanQuestionsDto,
	EvaluateAnswerDto,
	GenerateReportDto,
	TranscribeAnswerDto,
} from "../common/dto"

const uuidPipe = new ParseUUIDPipe({
	version: "4",
	exceptionFactory: () =>
		new HttpException(
			{ error: "sessionId must be a valid UUID v4" },
			HttpStatus.BAD_REQUEST,
		),
})

@Controller("api")
export class ApiController {
	constructor(private readonly orchestrator: OrchestratorService) {}

	@Post("upload-resume")
	@UseInterceptors(FileInterceptor("file"))
	async uploadResume(@UploadedFile() file: Express.Multer.File) {
		if (!file) {
			throw new HttpException("No file provided", HttpStatus.BAD_REQUEST)
		}
		return this.orchestrator.uploadResume(file)
	}

	@Post("analyze-resume")
	async analyzeResume(@Body() dto: AnalyzeResumeDto) {
		return this.orchestrator.analyzeResume(dto)
	}

	@Post("analyze-jd")
	async analyzeJD(@Body() dto: AnalyzeJDDto) {
		return this.orchestrator.analyzeJD(dto)
	}

	@Post("plan-questions")
	async planQuestions(@Body() dto: PlanQuestionsDto) {
		return this.orchestrator.planQuestions(dto)
	}

	@Post("evaluate-answer")
	async evaluateAnswer(@Body() dto: EvaluateAnswerDto) {
		return this.orchestrator.evaluateAnswer(dto)
	}

	@Post("transcribe-answer")
	@UseInterceptors(FileInterceptor("audio"))
	async transcribeAnswer(
		@UploadedFile() file: Express.Multer.File,
		@Body() dto: TranscribeAnswerDto,
	) {
		if (!file || !file.buffer || file.size === 0) {
			throw new HttpException(
				{ error: "audio file is required" },
				HttpStatus.BAD_REQUEST,
			)
		}
		return this.orchestrator.transcribeAnswer(dto, file)
	}

	@Post("generate-report")
	async generateReport(@Body() dto: GenerateReportDto) {
		return this.orchestrator.generateReport(dto)
	}

	@Get("sessions")
	async listSessions(
		@Query("anonymousUserId") anonymousUserId?: string,
		@Query("userId") queryUserId?: string,
		@Headers("x-anonymous-user-id") headerUserId?: string,
	) {
		const userId = anonymousUserId || queryUserId || headerUserId
		if (!userId) {
			throw new HttpException(
				{
					error:
						"anonymousUserId or userId is required as a query parameter or x-anonymous-user-id header",
				},
				HttpStatus.BAD_REQUEST,
			)
		}
		return this.orchestrator.listSessions(userId)
	}

	@Get("sessions/:sessionId")
	async getSession(@Param("sessionId", uuidPipe) sessionId: string) {
		return this.orchestrator.getSession(sessionId)
	}

	@Delete("sessions/:sessionId")
	async deleteSession(@Param("sessionId", uuidPipe) sessionId: string) {
		return this.orchestrator.deleteSession(sessionId)
	}
}
