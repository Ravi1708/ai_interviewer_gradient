import { Module } from "@nestjs/common"
import { EvaluationAgent } from "./evaluation.agent"
import { DigitalOceanGradientModule } from "../../digitalocean-gradient/digitalocean-gradient.module"

@Module({
	imports: [DigitalOceanGradientModule],
	providers: [EvaluationAgent],
	exports: [EvaluationAgent],
})
export class EvaluationModule {}
