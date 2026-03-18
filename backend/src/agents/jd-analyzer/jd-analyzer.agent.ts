import { Injectable, HttpException, HttpStatus } from "@nestjs/common"
import type { JDProfile } from "@shared/interview"
import { DigitalOceanGradientService } from "../../digitalocean-gradient/digitalocean-gradient.service"

const MINIMUM_JD_LENGTH = 50

const JD_ANALYSIS_PROMPT = `You are an expert job description analyzer for interview preparation. Analyze the following job description and extract a structured profile.

For each required skill identified:
- Assign a priority weight from 1 to 10 based on how frequently and prominently the skill is mentioned in the JD.

Also identify:
- The seniority level the role targets
- Domain-specific expectations or knowledge areas
- A prioritized list of interview topics that should be covered

Return JSON only in this shape:
{
  "requiredSkills": [
    {
      "name": "string",
      "priorityWeight": 1
    }
  ],
  "seniorityLevel": "string",
  "domainExpectations": ["string"],
  "interviewTopicPriorities": ["string"]
}

Job Description:
"""
{JD_TEXT}
"""`

@Injectable()
export class JDAnalyzerAgent {
	constructor(
		private readonly gradientService: DigitalOceanGradientService,
	) {}

	async analyze(jdText: string): Promise<JDProfile> {
		const trimmed = jdText.trim()

		if (trimmed.length < MINIMUM_JD_LENGTH) {
			throw new HttpException(
				{
					error: `Job description content is insufficient. Please provide at least ${MINIMUM_JD_LENGTH} characters of job description text including required skills, responsibilities, and qualifications.`,
				},
				HttpStatus.BAD_REQUEST,
			)
		}

		const parsed = await this.gradientService.generateStructuredOutput<JDProfile>(
			"analyzeJD",
			JD_ANALYSIS_PROMPT.replace("{JD_TEXT}", trimmed),
			{ maxCompletionTokens: 2200 },
		)

		this.validateProfile(parsed)

		return parsed
	}

	private validateProfile(profile: JDProfile): void {
		const errors: string[] = []

		if (!profile.requiredSkills || profile.requiredSkills.length === 0) {
			errors.push(
				"No required skills could be extracted from the job description",
			)
		}
		if (!profile.seniorityLevel || profile.seniorityLevel.trim().length === 0) {
			errors.push("Seniority level could not be determined")
		}
		if (
			!profile.domainExpectations ||
			profile.domainExpectations.length === 0
		) {
			errors.push("No domain expectations could be identified")
		}
		if (
			!profile.interviewTopicPriorities ||
			profile.interviewTopicPriorities.length === 0
		) {
			errors.push("No interview topic priorities could be identified")
		}

		for (const skill of profile.requiredSkills ?? []) {
			if (!skill.name || skill.name.trim().length === 0) {
				errors.push("A required skill is missing its name")
			}
			if (
				!Number.isInteger(skill.priorityWeight) ||
				skill.priorityWeight < 1 ||
				skill.priorityWeight > 10
			) {
				errors.push(
					`Invalid priority weight for skill "${skill.name}": ${skill.priorityWeight} (must be integer 1-10)`,
				)
			}
		}

		if (errors.length > 0) {
			throw new HttpException(
				{
					error: `JD analysis produced incomplete results: ${errors.join("; ")}`,
				},
				HttpStatus.BAD_REQUEST,
			)
		}
	}
}
