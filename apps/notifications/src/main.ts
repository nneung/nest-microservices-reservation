import { NestFactory } from '@nestjs/core';
import { NotificationModule } from './notification.module';
import { ConfigService } from '@nestjs/config/dist/config.service';
import { Transport } from '@nestjs/microservices';
import { Logger } from 'nestjs-pino';
import { join } from 'path';
import { cwd } from 'process';
import { NOTIFICATION_PACKAGE_NAME } from '@app/common';

async function bootstrap() {
  const configService = new ConfigService();
  const app = await NestFactory.create(NotificationModule);
  app.connectMicroservice({
    transport: Transport.GRPC,
    options: {
      package: NOTIFICATION_PACKAGE_NAME,
      protoPath: join(cwd(), 'proto/notification.proto'),
      url: configService.getOrThrow<string>('NOTIFICATIONS_GRPC_URL'),
    },
  });
  app.useLogger(app.get(Logger));
  await app.startAllMicroservices();
  await app.listen(configService.get<number>('HTTP_PORT', 3003));
}
void bootstrap();
