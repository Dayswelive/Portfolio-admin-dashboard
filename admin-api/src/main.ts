import "reflect-metadata";
import { Logger, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { PrismaExceptionFilter } from "./common/filters/prisma-exception.filter";

async function bootstrap() {
  const app = await NestFactory.create(AppModule, { bufferLogs: true });
  const logger = new Logger("Bootstrap");

  app.setGlobalPrefix("api");
  app.use(helmet());

  const origins = (process.env.CORS_ORIGINS ?? "http://localhost:3000")
    .split(",")
    .map((o) => o.trim())
    .filter(Boolean);

  app.enableCors({
    origin: origins.includes("*") ? true : origins,
    methods: ["GET", "POST", "PATCH", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: false,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
      transformOptions: { enableImplicitConversion: false },
    }),
  );
  app.useGlobalFilters(new PrismaExceptionFilter());

  // Render sends SIGTERM on redeploy; let Prisma close its pool cleanly.
  app.enableShutdownHooks();

  const port = Number(process.env.PORT ?? 4100);
  await app.listen(port, "0.0.0.0");
  logger.log(`API listening on http://localhost:${port}/api`);
  logger.log(`CORS origins: ${origins.join(", ")}`);
  logger.log(`Mail driver: ${process.env.MAIL_DRIVER ?? "console"}`);
}

// bufferLogs means a failure before listen() never reaches the Nest logger, so
// print it here. Without this an occupied port looks like a silent exit 0.
bootstrap().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  if ((error as NodeJS.ErrnoException)?.code === "EADDRINUSE") {
    console.error(
      `\nPort ${process.env.PORT ?? 4100} is already in use by another process.\n` +
        `Set PORT to something free in .env, then update NEXT_PUBLIC_API_URL in admin-web/.env.local to match.\n`,
    );
  } else {
    console.error(`\nAPI failed to start: ${message}\n`);
    if (error instanceof Error && error.stack) console.error(error.stack);
  }
  process.exit(1);
});
