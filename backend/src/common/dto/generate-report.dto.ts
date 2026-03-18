import {
	ArrayMinSize,
	IsArray,
	IsEnum,
	IsIn,
	IsInt,
	IsNotEmpty,
	IsObject,
	IsOptional,
	IsString,
	IsUUID,
	Max,
	Min,
	ValidateNested,
} from "class-validator"
import { Type } from "class-transformer"

class JDSkillEntryDto {
	@IsString({ message: "skill name must be a string" })
	@IsNotEmpty({ message: "skill name must not be empty" })
	name: string

	@IsInt({ message: "priorityWeight must be an integer" })
	@Min(1, { message: "priorityWeight must be at least 1" })
	@Max(10, { message: "priorityWeight must be at most 10" })
	priorityWeight: number
}

class JDProfileDto {
	@IsArray({ message: "requiredSkills must be an array" })
	@ArrayMinSize(1, {
		message: "requiredSkills must contain at least one entry",
	})
	@ValidateNested({ each: true })
	@Type(() => JDSkillEntryDto)
	requiredSkills: JDSkillEntryDto[]

	@IsString({ message: "seniorityLevel must be a string" })
	@IsNotEmpty({ message: "seniorityLevel must not be empty" })
	seniorityLevel: string

	@IsArray({ message: "domainExpectations must be an array" })
	domainExpectations: string[]

	@IsArray({ message: "interviewTopicPriorities must be an array" })
	interviewTopicPriorities: string[]
}

class SkillEntryDto {
	@IsString() name: string
	@IsString() proficiencyIndicator: string
	@IsString() evidence: string
}

class SkillProfileDto {
	@IsString({ message: "roleTitle must be a string" })
	@IsNotEmpty({ message: "roleTitle must not be empty" })
	roleTitle: string

	@IsArray({ message: "keySkills must be an array" })
	@ValidateNested({ each: true })
	@Type(() => SkillEntryDto)
	keySkills: SkillEntryDto[]

	@IsString() experienceLevel: string
	@IsArray() technologies: string[]
	@IsArray() notableProjects: string[]
	@IsArray() strengths: string[]
	@IsArray() likelyWeakAreas: string[]
}

class EnhancedEvaluationScoresDto {
	@IsInt() @Min(1) @Max(10) technicalRelevance: number
	@IsInt() @Min(1) @Max(10) completeness: number
	@IsInt() @Min(1) @Max(10) clarity: number
	@IsInt() @Min(1) @Max(10) communicationQuality: number
	@IsInt() @Min(1) @Max(10) confidence: number
	@IsInt() @Min(1) @Max(10) jdAlignment: number
}

class JDMatchAnalysisDto {
	@IsString() questionId: string
	@IsArray() addressedKeywords: string[]
	@IsArray() missedKeywords: string[]
}

class EnhancedEvaluationDto {
	@IsString() questionId: string

	@ValidateNested()
	@Type(() => EnhancedEvaluationScoresDto)
	scores: EnhancedEvaluationScoresDto

	@IsString() feedback: string

	@ValidateNested()
	@Type(() => JDMatchAnalysisDto)
	jdMatchAnalysis: JDMatchAnalysisDto
}

class QuestionWithAnswerDto {
	@IsString({ message: "question must be a string" })
	@IsNotEmpty({ message: "question must not be empty" })
	question: string

	@IsString({ message: "answer must be a string" })
	@IsNotEmpty({ message: "answer must not be empty" })
	answer: string
}

class AnswerRecordDto {
	@IsString() questionId: string
	@IsString() answerText: string
	@IsOptional() @IsString() followUpQuestion?: string
	@IsOptional() @IsString() followUpAnswer?: string
}

export class GenerateReportDto {
	@IsString({ message: "sessionId must be a string" })
	@IsUUID("4", { message: "sessionId must be a valid UUID v4" })
	@IsNotEmpty({ message: "sessionId must not be empty" })
	sessionId: string

	@IsString({ message: "anonymousUserId must be a string" })
	@IsUUID("4", { message: "anonymousUserId must be a valid UUID v4" })
	@IsNotEmpty({ message: "anonymousUserId must not be empty" })
	anonymousUserId: string

	@IsString({ message: "interviewMode must be a string" })
	@IsIn(["text", "audio"], {
		message: "interviewMode must be 'text' or 'audio'",
	})
	interviewMode: "text" | "audio"

	@IsArray({ message: "questions must be an array" })
	@ArrayMinSize(1, { message: "questions must not be empty" })
	@ValidateNested({ each: true })
	@Type(() => QuestionWithAnswerDto)
	questions: QuestionWithAnswerDto[]

	@IsArray({ message: "evaluations must be an array" })
	@ArrayMinSize(1, { message: "evaluations must not be empty" })
	@ValidateNested({ each: true })
	@Type(() => EnhancedEvaluationDto)
	evaluations: EnhancedEvaluationDto[]

	@IsNotEmpty({ message: "skillProfile must not be empty" })
	@IsObject({ message: "skillProfile must be an object" })
	@ValidateNested()
	@Type(() => SkillProfileDto)
	skillProfile: SkillProfileDto

	@IsNotEmpty({ message: "jdProfile must not be empty" })
	@IsObject({ message: "jdProfile must be an object" })
	@ValidateNested()
	@Type(() => JDProfileDto)
	jdProfile: JDProfileDto

	@IsArray({ message: "jdMatchAnalyses must be an array" })
	@ArrayMinSize(1, { message: "jdMatchAnalyses must not be empty" })
	@ValidateNested({ each: true })
	@Type(() => JDMatchAnalysisDto)
	jdMatchAnalyses: JDMatchAnalysisDto[]

	@IsNotEmpty({ message: "questionPlan must not be empty" })
	@IsObject({ message: "questionPlan must be an object" })
	questionPlan: Record<string, any>

	@IsArray({ message: "answers must be an array" })
	@ArrayMinSize(1, { message: "answers must not be empty" })
	@ValidateNested({ each: true })
	@Type(() => AnswerRecordDto)
	answers: AnswerRecordDto[]

	@IsString({ message: "resumeText must be a string" })
	@IsNotEmpty({ message: "resumeText must not be empty" })
	resumeText: string

	@IsString({ message: "jdText must be a string" })
	@IsNotEmpty({ message: "jdText must not be empty" })
	jdText: string

	@IsOptional()
	@IsString({ message: "resumeFileRef must be a string" })
	resumeFileRef?: string

	@IsOptional()
	@IsArray({ message: "audioFileRefs must be an array" })
	audioFileRefs?: string[]
}
