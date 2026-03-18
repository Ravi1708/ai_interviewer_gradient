import {
	ArrayMinSize,
	IsBoolean,
	IsArray,
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsNumber,
	IsObject,
	IsOptional,
	IsString,
	Max,
	Min,
	ValidateNested,
} from "class-validator";
import { Type } from "class-transformer";

class SkillEntryDto {
	@IsString({ message: "skill name must be a string" })
	@IsNotEmpty({ message: "skill name must not be empty" })
	name: string;

	@IsEnum(["beginner", "intermediate", "advanced", "expert"], {
		message:
			"proficiencyIndicator must be one of: beginner, intermediate, advanced, expert",
	})
	proficiencyIndicator: "beginner" | "intermediate" | "advanced" | "expert";

	@IsString({ message: "evidence must be a string" })
	@IsNotEmpty({ message: "evidence must not be empty" })
	evidence: string;
}

class EnhancedSkillProfileDto {
	@IsString({ message: "roleTitle must be a string" })
	@IsNotEmpty({ message: "roleTitle must not be empty" })
	roleTitle: string;

	@IsArray({ message: "keySkills must be an array" })
	@ArrayMinSize(1, { message: "keySkills must contain at least one entry" })
	@ValidateNested({ each: true })
	@Type(() => SkillEntryDto)
	keySkills: SkillEntryDto[];

	@IsString({ message: "experienceLevel must be a string" })
	@IsNotEmpty({ message: "experienceLevel must not be empty" })
	experienceLevel: string;

	@IsArray({ message: "technologies must be an array" })
	technologies: string[];

	@IsArray({ message: "notableProjects must be an array" })
	@ArrayMinSize(1, {
		message: "notableProjects must contain at least one entry",
	})
	notableProjects: string[];

	@IsArray({ message: "strengths must be an array" })
	@ArrayMinSize(1, { message: "strengths must contain at least one entry" })
	strengths: string[];

	@IsArray({ message: "likelyWeakAreas must be an array" })
	@ArrayMinSize(1, {
		message: "likelyWeakAreas must contain at least one entry",
	})
	likelyWeakAreas: string[];
}

class JDSkillEntryDto {
	@IsString({ message: "skill name must be a string" })
	@IsNotEmpty({ message: "skill name must not be empty" })
	name: string;

	@IsInt({ message: "priorityWeight must be an integer" })
	@Min(1, { message: "priorityWeight must be at least 1" })
	@Max(10, { message: "priorityWeight must be at most 10" })
	priorityWeight: number;
}

class JDProfileDto {
	@IsArray({ message: "requiredSkills must be an array" })
	@ArrayMinSize(1, {
		message: "requiredSkills must contain at least one entry",
	})
	@ValidateNested({ each: true })
	@Type(() => JDSkillEntryDto)
	requiredSkills: JDSkillEntryDto[];

	@IsString({ message: "seniorityLevel must be a string" })
	@IsNotEmpty({ message: "seniorityLevel must not be empty" })
	seniorityLevel: string;

	@IsArray({ message: "domainExpectations must be an array" })
	@ArrayMinSize(1, {
		message: "domainExpectations must contain at least one entry",
	})
	domainExpectations: string[];

	@IsArray({ message: "interviewTopicPriorities must be an array" })
	@ArrayMinSize(1, {
		message: "interviewTopicPriorities must contain at least one entry",
	})
	interviewTopicPriorities: string[];
}

class RequestedQuestionCountsDto {
	@IsOptional()
	@IsInt({ message: "hrCount must be an integer" })
	@Min(1, { message: "hrCount must be at least 1" })
	@Max(10, { message: "hrCount must be at most 10" })
	hrCount?: number;

	@IsOptional()
	@IsInt({ message: "technicalCount must be an integer" })
	@Min(1, { message: "technicalCount must be at least 1" })
	@Max(10, { message: "technicalCount must be at most 10" })
	technicalCount?: number;

	@IsOptional()
	@IsInt({
		message: "situationalBehavioralCount must be an integer",
	})
	@Min(1, {
		message: "situationalBehavioralCount must be at least 1",
	})
	@Max(10, {
		message: "situationalBehavioralCount must be at most 10",
	})
	situationalBehavioralCount?: number;
}

export class PlanQuestionsDto {
	@IsNotEmpty({ message: "skillProfile must not be empty" })
	@IsObject({ message: "skillProfile must be an object" })
	@ValidateNested()
	@Type(() => EnhancedSkillProfileDto)
	skillProfile: EnhancedSkillProfileDto;

	@IsNotEmpty({ message: "jdProfile must not be empty" })
	@IsObject({ message: "jdProfile must be an object" })
	@ValidateNested()
	@Type(() => JDProfileDto)
	jdProfile: JDProfileDto;

	@IsOptional()
	@IsObject({ message: "requestedCounts must be an object" })
	@ValidateNested()
	@Type(() => RequestedQuestionCountsDto)
	requestedCounts?: RequestedQuestionCountsDto;

	@IsOptional()
	@IsString({ message: "resumeText must be a string" })
	resumeText?: string;

	@IsOptional()
	@IsString({ message: "jdText must be a string" })
	jdText?: string;

	@IsOptional()
	@IsBoolean({ message: "askFollowUps must be a boolean" })
	askFollowUps?: boolean;
}
