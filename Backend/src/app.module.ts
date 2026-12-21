import { Module } from '@nestjs/common';
import { MeetingModule } from './meeting/meeting.module.js';
import { AiModule } from './ai/ai.module.js';
import { ConfigModule } from '@nestjs/config';
import { appConfig } from './config/app.config.js';

@Module({
  imports: [MeetingModule, AiModule, ConfigModule.forRoot({ isGlobal: true }), ConfigModule.forFeature(appConfig)],
  controllers: [],
  providers: [],
})
export class AppModule {}
