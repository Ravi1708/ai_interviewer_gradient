import { Module } from "@nestjs/common"
import { OrchestratorService } from "./orchestrator.service"
import { ResumeAnalyzerModule } from "../agents/resume-analyzer/resume-analyzer.module"
import { JDAnalyzerModule } from "../agents/jd-analyzer/jd-analyzer.module"
import { QuestionPlannerModule } from "../agents/question-planner/question-planner.module"
import { EvaluationModule } from "../agents/evaluation/evaluation.module"
import { FeedbackCoachModule } from "../agents/feedback-coach/feedback-coach.module"
import { StorageModule } from "../storage/storage.module"

@Module({
	imports: [
		ResumeAnalyzerModule,
		JDAnalyzerModule,
		QuestionPlannerModule,
		EvaluationModule,
		FeedbackCoachModule,
		StorageModule,
	],
	providers: [OrchestratorService],
	exports: [OrchestratorService],
})
export class OrchestratorModule {}
