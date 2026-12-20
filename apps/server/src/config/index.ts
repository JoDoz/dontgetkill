export const SERVER_CONFIG = {
  port: Number(process.env.PORT ?? 2567),
  host: process.env.HOST ?? "0.0.0.0",
} as const;
