import { Injectable } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class NotificationsService {
  constructor(private configService: ConfigService) {
    if (admin.apps.length === 0) {
      admin.initializeApp({
        credential: admin.credential.cert({
          projectId: this.configService.get<string>('FIREBASE_PROJECT_ID'),
          privateKey: this.configService.get<string>('FIREBASE_PRIVATE_KEY')?.replace(/\\n/g, '\n'),
          clientEmail: this.configService.get<string>('FIREBASE_CLIENT_EMAIL'),
        }),
      });
    }
  }

  async sendNotification(title: string, body: string) {
    const deviceToken = this.configService.get<string>('DEVICE_TOKEN'); 

    if (!deviceToken) {
      console.error('Device token is missing!');
      return;
    }

    const message = {
      notification: {
        title,
        body,
      },
      token: deviceToken,
    };

    try {
      await admin.messaging().send(message);
      console.log('Notification sent successfully...');
    } catch (error) {
      console.error('Error sending notification:', error);
    }
  }
}
