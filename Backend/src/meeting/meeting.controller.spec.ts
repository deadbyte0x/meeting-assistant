import {
  INestApplication,
  InternalServerErrorException,
  ValidationPipe,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import { MeetingController } from './meeting.controller.js';
import { MeetingService } from './meeting.service.js';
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

describe('MeetingController', () => {
  let controller: MeetingController;
  let meetingService: { analyze: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    meetingService = { analyze: vi.fn() };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [MeetingController],
      providers: [{ provide: MeetingService, useValue: meetingService }],
    }).compile();

    controller = module.get<MeetingController>(MeetingController);
  });

  it('должен быть определён', () => {
    expect(controller).toBeDefined();
  });

  it('делегирует анализ в MeetingService и возвращает результат', async () => {
    meetingService.analyze.mockResolvedValue(mockAnalysis);
    const dto = { transcript: 'Анна: давайте сверим план на неделю.' };

    const result = await controller.analyze(dto);

    expect(meetingService.analyze).toHaveBeenCalledTimes(1);
    expect(meetingService.analyze).toHaveBeenCalledWith(dto);
    expect(result).toEqual(mockAnalysis);
  });

  it('пробрасывает ошибку MeetingService', async () => {
    const error = new InternalServerErrorException(
      'Не удалось обработать встречу. Попробуйте ещё раз.',
    );
    meetingService.analyze.mockRejectedValue(error);

    await expect(controller.analyze({ transcript: 'текст встречи' })).rejects.toBe(error);
  });
});

describe('MeetingController (HTTP)', () => {
  let app: INestApplication;
  let meetingService: { analyze: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    meetingService = { analyze: vi.fn() };

    const moduleRef: TestingModule = await Test.createTestingModule({
      controllers: [MeetingController],
      providers: [{ provide: MeetingService, useValue: meetingService }],
    }).compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
      }),
    );
    await app.init();
  });

  afterEach(async () => {
    await app.close();
  });

  it('POST /api/meetings/analyze возвращает 201 и результат сервиса', async () => {
    meetingService.analyze.mockResolvedValue(mockAnalysis);

    const response = await request(app.getHttpServer())
      .post('/api/meetings/analyze')
      .send({ transcript: 'Анна: давайте сверим план на неделю.' })
      .expect(201);

    expect(response.body).toEqual(mockAnalysis);
    expect(meetingService.analyze).toHaveBeenCalledTimes(1);
    expect(meetingService.analyze).toHaveBeenCalledWith(
      expect.objectContaining({ transcript: 'Анна: давайте сверим план на неделю.' }),
    );
  });

  it('возвращает 400 при пустом transcript и не вызывает сервис', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/meetings/analyze')
      .send({ transcript: '' })
      .expect(400);

    expect(response.body.message).toContain('transcript should not be empty');
    expect(meetingService.analyze).not.toHaveBeenCalled();
  });

  it('возвращает 400, если transcript не строка', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/meetings/analyze')
      .send({ transcript: 123 })
      .expect(400);

    expect(response.body.message).toContain('transcript must be a string');
    expect(meetingService.analyze).not.toHaveBeenCalled();
  });

  it('возвращает 400 при лишнем поле в теле запроса', async () => {
    const response = await request(app.getHttpServer())
      .post('/api/meetings/analyze')
      .send({ transcript: 'текст встречи', extra: true })
      .expect(400);

    expect(response.body.message).toContain('property extra should not exist');
    expect(meetingService.analyze).not.toHaveBeenCalled();
  });

  it('возвращает 500 с сообщением сервиса, если анализ не удался', async () => {
    meetingService.analyze.mockRejectedValue(
      new InternalServerErrorException('Не удалось обработать встречу. Попробуйте ещё раз.'),
    );

    const response = await request(app.getHttpServer())
      .post('/api/meetings/analyze')
      .send({ transcript: 'текст встречи' })
      .expect(500);

    expect(response.body.message).toBe('Не удалось обработать встречу. Попробуйте ещё раз.');
  });
});
