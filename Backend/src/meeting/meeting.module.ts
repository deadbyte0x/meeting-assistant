import { Module } from '@nestjs/common';
import { MeetingService } from './meeting.service.js';
import { MeetingController } from './meeting.controller.js';
import { AiModule } from '../ai/ai.module.js';

@Module({
  imports: [AiModule],
  controllers: [MeetingController],
  providers: [MeetingService],
})
export class MeetingModule {}
