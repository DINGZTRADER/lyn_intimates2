import { INestApplication, Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class DatabaseService extends PrismaClient implements OnModuleInit {
  private readonly logger = new Logger(DatabaseService.name);

  constructor(private readonly configService: ConfigService) {
    super();
  }

  async onModuleInit() {
    await this.connectWithRetry();
  }

  private async connectWithRetry() {
    const retries = this.configService.get<number>('DATABASE_CONNECT_RETRIES') ?? 5;
    const retryDelayMs =
      this.configService.get<number>('DATABASE_CONNECT_RETRY_DELAY_MS') ?? 3000;

    for (let attempt = 1; attempt <= retries; attempt += 1) {
      try {
        await this.$connect();
        this.logger.log(`database_connected attempt=${attempt}`);
        return;
      } catch (error) {
        const isLastAttempt = attempt === retries;
        const message = error instanceof Error ? error.message : 'Unknown database error';

        this.logger.warn(
          `database_connect_failed attempt=${attempt} retries=${retries} message="${message}"`,
        );

        if (isLastAttempt) {
          throw error;
        }

        await new Promise((resolve) => setTimeout(resolve, retryDelayMs));
      }
    }
  }

  async enableShutdownHooks(app: INestApplication) {
    process.on('beforeExit', async () => {
      await app.close();
    });
  }
}
