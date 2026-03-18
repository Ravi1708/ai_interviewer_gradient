import { Injectable, HttpException, HttpStatus } from "@nestjs/common"
import type { EnhancedSkillProfile } from "@shared/interview"
import { DigitalOceanGradientService } from "../../digitalocean-gradient/digitalocean-gradient.service"

const MINIMUM_RESUME_LENGTH = 50

const RESUME_ANALYSIS_PROMPT = `You are an expert resume analyzer for interview preparation. Analyze the following resume and extract a structured skill profile.

For each skill identified:
- Determine the proficiency level (beginner, intermediate, advanced, expert) based on context clues such as years of experience, project depth, role responsibilities, and certifications.
- Provide a brief evidence string explaining why you assigned that proficiency level.

Also identify:
- The most likely job role title this person is targeting
- Their overall experience level
- Technologies they work with
- Notable projects they have worked on
- Their key strengths
- Likely weak areas or gaps

Return JSON only in this shape:
{
  "roleTitle": "string",
  "keySkills": [
    {
      "name": "string",
      "proficiencyIndicator": "beginner | intermediate | advanced | expert",
      "evidence": "string"
    }
  ],
  "experienceLevel": "string",
  "technologies": ["string"],
  "notableProjects": ["string"],
  "strengths": ["string"],
  "likelyWeakAreas": ["string"]
}

Resume:
"""
{RESUME_TEXT}
"""`

@Injectable()
export class ResumeAnalyzerAgent {
	constructor(
		private readonly gradientService: DigitalOceanGradientService,
	) {}

	async analyze(resumeText: string): Promise<EnhancedSkillProfile> {
		const trimmed = resumeText.trim()

		if (trimmed.length < MINIMUM_RESUME_LENGTH) {
			throw new HttpException(
				{
					error: `Resume content is insufficient. Please provide at least ${MINIMUM_RESUME_LENGTH} characters of resume text including skills, experience, and projects.`,
				},
				HttpStatus.BAD_REQUEST,
			)
		}

		const parsed = await this.gradientService.generateStructuredOutput<EnhancedSkillProfile>(
			"analyzeResume",
			RESUME_ANALYSIS_PROMPT.replace("{RESUME_TEXT}", trimmed),
			{ maxCompletionTokens: 2200 },
		)

		const normalized = this.normalizeProfile(parsed)
		this.validateProfile(normalized)

		return normalized
	}

	private normalizeProfile(profile: EnhancedSkillProfile): EnhancedSkillProfile {
		return {
			roleTitle: profile.roleTitle?.trim() ?? "",
			keySkills: (profile.keySkills ?? [])
				.map((skill) => ({
					name: skill?.name?.trim() ?? "",
					proficiencyIndicator: skill?.proficiencyIndicator ?? "intermediate",
					evidence: skill?.evidence?.trim() ?? "",
				}))
				.filter((skill) => skill.name.length > 0),
			experienceLevel: profile.experienceLevel?.trim() ?? "",
			technologies: (profile.technologies ?? [])
				.map((item) => String(item).trim())
				.filter(Boolean),
			notableProjects: (profile.notableProjects ?? [])
				.map((item) => String(item).trim())
				.filter(Boolean),
			strengths: (profile.strengths ?? [])
				.map((item) => String(item).trim())
				.filter(Boolean),
			likelyWeakAreas: (profile.likelyWeakAreas ?? [])
				.map((item) => String(item).trim())
				.filter(Boolean),
		}
	}

	private validateProfile(profile: EnhancedSkillProfile): void {
		const errors: string[] = []

		if (!profile.roleTitle || profile.roleTitle.trim().length === 0) {
			errors.push("Role title could not be inferred from the resume")
		}
		if (!profile.keySkills || profile.keySkills.length === 0) {
			errors.push("No skills could be extracted from the resume")
		}
		if (!profile.notableProjects || profile.notableProjects.length === 0) {
			errors.push("No notable projects could be identified")
		}
		if (!profile.strengths || profile.strengths.length === 0) {
			errors.push("No strengths could be identified")
		}
		if (!profile.likelyWeakAreas || profile.likelyWeakAreas.length === 0) {
			errors.push("No weak areas could be inferred")
		}

		const validIndicators = [
			"beginner",
			"intermediate",
			"advanced",
			"expert",
		]
		for (const skill of profile.keySkills ?? []) {
			if (!skill.name || skill.name.trim().length === 0) {
				errors.push("A skill entry is missing its name")
			}
			if (!validIndicators.includes(skill.proficiencyIndicator)) {
				errors.push(
					`Invalid proficiency indicator for skill "${skill.name}": ${skill.proficiencyIndicator}`,
				)
			}
			if (!skill.evidence || skill.evidence.trim().length === 0) {
				errors.push(`Missing evidence for skill "${skill.name}"`)
			}
		}

		if (errors.length > 0) {
			throw new HttpException(
				{
					error: `Resume analysis produced incomplete results: ${errors.join("; ")}`,
				},
				HttpStatus.BAD_REQUEST,
			)
		}
	}
}
