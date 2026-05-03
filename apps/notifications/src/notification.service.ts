import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config/dist/config.service';
import * as nodemailer from 'nodemailer';

@Injectable()
export class NotificationService {
  private readonly transporter: nodemailer.Transporter;
  constructor(private readonly configService: ConfigService) {
    this.transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        type: 'OAuth2',
        user: this.configService.get<string>('SMTP_USER'),
        clientId: this.configService.get<string>('SMTP_CLIENT_ID'),
        clientSecret: this.configService.get<string>('SMTP_CLIENT_SECRET'),
        refreshToken: this.configService.get<string>('SMTP_REFRESH_TOKEN'),
      },
    });
  }

  notifyEmail(to: string) {
    console.log(`Sending notification email to ${to}`);
    // await this.transporter.sendMail({
    //   from: this.configService.get<string>('SMTP_USER'),
    //   to,
    //   subject: 'Sleepr Notification',
    //   text: 'This is a notification email.',
    // });
  }
}
