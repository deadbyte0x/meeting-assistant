import { Test, TestingModule } from '@nestjs/testing';
import { MeetingService } from './meeting.service.js';
import { AiService } from '../ai/ai.service.js';
import type { AnalyzeMeetingResult } from '../ai/ai.service.js';

const mockAnalysis: AnalyzeMeetingResult = {
  title: 'Планёрка по миграции',
  analysis: {
    summary: 'Обсудили план на неделю и сроки миграции.',
    tasks: [
      { title: 'Подготовить отчёт', assignee: 'Анна', dueDate: '2026-12-24' },
      { title: 'Проверить резервные копии', assignee: null, dueDate: null },
    ],
  },
};

describe('MeetingService', () => {
  let service: MeetingService;
  let aiService: { analyzeMeeting: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    aiService = { analyzeMeeting: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [MeetingService, { provide: AiService, useValue: aiService }],
    }).compile();

    service = module.get<MeetingService>(MeetingService);
  });

  it('должен быть определён', () => {
    expect(service).toBeDefined();
  });

  it('передаёт DTO в AiService и возвращает его результат', async () => {
    aiService.analyzeMeeting.mockResolvedValue(mockAnalysis);
    const dto = { transcript: 'Анна: давайте сверим план на неделю.' };

    const result = await service.analyze(dto);

    expect(aiService.analyzeMeeting).toHaveBeenCalledTimes(1);
    expect(aiService.analyzeMeeting).toHaveBeenCalledWith(dto);
    expect(result).toEqual(mockAnalysis);
  });

  it('пробрасывает ошибку AiService без изменений', async () => {
    const error = new Error('OpenRouter is unavailable');
    aiService.analyzeMeeting.mockRejectedValue(error);

    await expect(service.analyze({ transcript: 'текст встречи' })).rejects.toBe(error);
  });
});
