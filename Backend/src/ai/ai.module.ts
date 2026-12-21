import { Module } from '@nestjs/common';
import { AiService } from './ai.service.js';
import { ConfigModule } from '@nestjs/config';
import { apiConfig } from '../config/api.config.js';

@Module({
  imports: [ConfigModule.forFeature(apiConfig)],  
  providers: [AiService],
  exports: [AiService],
})
export class AiModule {}