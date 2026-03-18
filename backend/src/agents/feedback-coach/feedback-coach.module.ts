import { Module } from "@nestjs/common"
import { FeedbackCoachAgent } from "./feedback-coach.agent"
import { DigitalOceanGradientModule } from "../../digitalocean-gradient/digitalocean-gradient.module"

@Module({
	imports: [DigitalOceanGradientModule],
	providers: [FeedbackCoachAgent],
	exports: [FeedbackCoachAgent],
})
export class FeedbackCoachModule {}
