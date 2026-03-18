import {
	IsNotEmpty,
	IsOptional,
	IsString,
	Validate,
	ValidateIf,
	ValidationArguments,
	ValidatorConstraint,
	ValidatorConstraintInterface,
} from "class-validator"

@ValidatorConstraint({ name: "AtLeastOneField", async: false })
class AtLeastOneFieldConstraint implements ValidatorConstraintInterface {
	validate(_value: unknown, args: ValidationArguments) {
		const obj = args.object as AnalyzeResumeDto
		return !!(
			(obj.resumeText && obj.resumeText.trim().length > 0) ||
			(obj.fileRef && obj.fileRef.trim().length > 0)
		)
	}

	defaultMessage() {
		return "Either resumeText or fileRef must be provided and non-empty"
	}
}

export class AnalyzeResumeDto {
	@IsOptional()
	@IsString({ message: "resumeText must be a string" })
	@Validate(AtLeastOneFieldConstraint)
	resumeText?: string

	@IsOptional()
	@IsString({ message: "fileRef must be a string" })
	fileRef?: string
}
