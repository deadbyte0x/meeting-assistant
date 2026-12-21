import { Injectable } from '@nestjs/common';
import { AnalyzeTranscriptDto } from './Dto/AnalyzeDto.js';
import { AiService } from '../ai/ai.service.js';

@Injectable()
export class MeetingService {
    constructor(private aiService:AiService){}

    analyze(analyzeDto: AnalyzeTranscriptDto) {
      return this.aiService.analyzeMeeting(analyzeDto)
    }
}
