import { IsNotEmpty, IsString } from "class-validator";
export class AnalyzeTranscriptDto {
    @IsNotEmpty()
    @IsString()
    transcript: string;
}