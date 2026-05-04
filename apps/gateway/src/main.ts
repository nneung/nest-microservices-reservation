import { NestFactory } from '@nestjs/core';
import { GatewayModule } from './gateway.module';
import { Logger } from 'nestjs-pino';
import { ConfigService } from '@nestjs/config';
import { setApp } from './app';

async function bootstrap() {
  const app = await NestFactory.create(GatewayModule);
  const configService: ConfigService = app.get(ConfigService);

  app.useLogger(app.get(Logger));

  await app.listen(configService.get<number>('HTTP_PORT') ?? 3004);
  setApp(app);
}
void bootstrap();
