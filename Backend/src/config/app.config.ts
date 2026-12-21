import { ConfigType, registerAs } from "@nestjs/config";

export const appConfig = registerAs('config', () => {
  const  port = process.env.PORT
  return {port}
})

export type TAppConfig = ConfigType<typeof appConfig>