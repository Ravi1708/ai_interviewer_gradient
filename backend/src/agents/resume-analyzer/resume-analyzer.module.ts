import { Module } from "@nestjs/common"
import { ResumeAnalyzerAgent } from "./resume-analyzer.agent"
import { DigitalOceanGradientModule } from "../../digitalocean-gradient/digitalocean-gradient.module"

@Module({
	imports: [DigitalOceanGradientModule],
	providers: [ResumeAnalyzerAgent],
	exports: [ResumeAnalyzerAgent],
})
export class ResumeAnalyzerModule {}
