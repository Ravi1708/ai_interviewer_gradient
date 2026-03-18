import { Module } from "@nestjs/common"
import { QuestionPlannerAgent } from "./question-planner.agent"
import { DigitalOceanGradientModule } from "../../digitalocean-gradient/digitalocean-gradient.module"

@Module({
	imports: [DigitalOceanGradientModule],
	providers: [QuestionPlannerAgent],
	exports: [QuestionPlannerAgent],
})
export class QuestionPlannerModule {}
