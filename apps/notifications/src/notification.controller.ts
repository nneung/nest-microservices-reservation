import { Controller } from '@nestjs/common';
import { Observable, of } from 'rxjs';
import { NotificationService } from './notification.service';
import {
  Empty,
  NotificationRequest,
  NotificationServiceController,
  NotificationServiceControllerMethods,
} from '@app/common';

@Controller()
@NotificationServiceControllerMethods()
export class NotificationController implements NotificationServiceController {
  constructor(private readonly notificationService: NotificationService) {}

  sendNotification(request: NotificationRequest): Observable<Empty> {
    this.notificationService.notifyEmail(request.to);
    return of({});
  }
}
