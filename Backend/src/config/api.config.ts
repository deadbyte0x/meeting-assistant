import { registerAs } from '@nestjs/config';

export const apiConfig = registerAs('api', () => {
  const apiKey = process.env.YOUR_API_KEY;
  const baseUrl = process.env.BASE_URL
  const model = process.env.MODEL
  if (!apiKey?.trim() || !baseUrl?.trim() || !model?.trim()) {
    throw new Error('Configuration data not provided');
  } 
  return { apiKey, baseUrl, model };
});