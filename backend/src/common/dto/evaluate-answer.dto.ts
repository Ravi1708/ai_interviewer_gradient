import {
	ArrayMinSize,
	IsArray,
	IsInt,
	IsNotEmpty,
	IsObject,
	IsOptional,
	IsString,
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
	@ArrayMinSize(1, {
		message: "domainExpectations must contain at least one entry",
	})
	domainExpectations: string[]

	@IsArray({ message: "interviewTopicPriorities must be an array" })
	@ArrayMinSize(1, {
		message: "interviewTopicPriorities must contain at least one entry",
	})
	interviewTopicPriorities: string[]
}

export class EvaluateAnswerDto {
	@IsString({ message: "question must be a string" })
	@IsNotEmpty({ message: "question must not be empty" })
	question: string

	@IsString({ message: "answer must be a string" })
	@IsNotEmpty({ message: "answer must not be empty" })
	answer: string

	@IsString({ message: "resumeText must be a string" })
	@IsNotEmpty({ message: "resumeText must not be empty" })
	resumeText: string

	@IsString({ message: "jdText must be a string" })
	@IsNotEmpty({ message: "jdText must not be empty" })
	jdText: string

	@IsOptional()
	@IsObject({ message: "jdProfile must be an object" })
	@ValidateNested()
	@Type(() => JDProfileDto)
	jdProfile?: JDProfileDto

	@IsOptional()
	@IsString({ message: "questionId must be a string" })
	questionId?: string
}
