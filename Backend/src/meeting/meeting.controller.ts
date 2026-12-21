import { Body, Controller, Post } from '@nestjs/common';
import { MeetingService } from './meeting.service.js';
import { AnalyzeTranscriptDto } from './Dto/AnalyzeDto.js';

@Controller('meetings')
export class MeetingController {
  constructor(private readonly meetingService: MeetingService) {}

  @Post('analyze')
  analyze(@Body() analyzeDto: AnalyzeTranscriptDto) {
   return this.meetingService.analyze(analyzeDto)
  }
}
