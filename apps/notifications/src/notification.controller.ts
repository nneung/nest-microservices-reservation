import { Controller, UsePipes, ValidationPipe } from '@nestjs/common';
import { NotificationService } from './notification.service';
import { MessagePattern, Payload } from '@nestjs/microservices';
import { NotifyEmailDto } from './dto/notify-email.dto';

@Controller()
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @UsePipes(new ValidationPipe())
  @MessagePattern('send_email')
  sendEmail(@Payload() data: NotifyEmailDto) {
    this.notificationService.notifyEmail(data.to);
  }
}
