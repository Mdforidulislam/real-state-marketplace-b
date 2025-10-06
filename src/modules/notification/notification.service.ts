import {
  Injectable,
  ForbiddenException,
  InternalServerErrorException,
  NotFoundException,
  Inject,
  HttpStatus,
} from '@nestjs/common';
import { BuyerBid, NotificationType, Prisma } from '@prisma/client';
import { PrismaService } from '@/helper/prisma.service';
import QueryBuilder from '@/utils/query_builder';
import admin from 'firebase-admin';
import { ApiError } from '@/utils/api_error';

interface INotificationPayload {
  title: string;
  body: string;
  type: NotificationType;
  data?: string;
  fcmToken?: string;
  actionUrl?: string;
}

@Injectable()
export class NotificationService {
  constructor(
    @Inject('FIREBASE_MESSAGING')
    private readonly messaging: admin.messaging.Messaging,
    private prisma: PrismaService,
  ) {}

  async sendNotification(
    deviceToken: string,
    payload: INotificationPayload,
    userId: string,
  ) {
    if (!deviceToken || typeof deviceToken !== 'string') {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Invalid device token');
    }

    const message = {
      notification: { title: payload.title, body: payload.body },
      data: {
        type: payload.type,
        data: payload.data || '',
      },
      token: deviceToken,
    };

    try {
      const response = await this.messaging.send(message);
      if (!response)
        throw new ApiError(
          HttpStatus.BAD_REQUEST,
          'Error sending notification',
        );

      const notification = await this.prisma.notification.create({
        data: {
          ...payload,
          userId,
          fcmToken: deviceToken,
        },
      });

      if (!notification) {
        throw new ApiError(HttpStatus.NOT_FOUND, `notification not found`);
      }

      return notification;
    } catch (error) {
      console.error('Firebase send error:', error);
      throw new InternalServerErrorException('Failed to send notification');
    }
  }

  async saveNotification(payload: INotificationPayload, userId: string) {
    return await this.prisma.notification.create({
      data: {
        title: payload.title,
        body: payload.body,
        type: payload.type,
        data: payload.data,
        userId,
        fcmToken: payload.fcmToken || '',
      },
    });
  }

  async getAll(query: Record<string, any>) {
    const queryBuilder = new QueryBuilder(this.prisma.notification, query);

    const include: Prisma.NotificationInclude = {
      user: {
        select: {
          username: true,
          email: true,
          contactNo: true,
          avatar: true,
          role: true,
        },
      },
    };

    const notifications = await queryBuilder
      .range()
      .search([])
      .filter()
      .sort()
      .paginate()
      .fields()
      .rawFilter({ ...(query?.userId ? { userId: query?.userId } : {}) })
      .include(include)
      .execute();

    const meta = await queryBuilder.countTotal();
    return { meta, data: notifications };
  }

  async updateNotification(
    notificationId: string,
    deviceToken: string,
    payload: INotificationPayload,
    userId: string,
  ) {
    if (!deviceToken || typeof deviceToken !== 'string') {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'Invalid device token');
    }

    const message = {
      notification: {
        title: payload.title,
        body: payload.body,
      },
      data: {
        type: payload.type || '',
        data: payload.data || '',
      },
      token: deviceToken,
    };

    try {
      const response = await this.messaging.send(message);
      if (!response) {
        throw new ApiError(
          HttpStatus.BAD_REQUEST,
          'Error sending notification',
        );
      }

      const updatedNotification = await this.prisma.notification.update({
        where: { id: notificationId },
        data: {
          title: payload.title,
          body: payload.body,
          type: payload.type,
          data: payload.data || null,
          userId,
          fcmToken: deviceToken,
        },
      });

      return {
        success: true,
        message: 'Notification updated successfully',
        firebaseResponse: response,
        notification: updatedNotification,
      };
    } catch (error) {
      console.error(
        `Notification update error for ID ${notificationId}`,
        error?.stack || error,
        'NotificationService',
      );
      throw new InternalServerErrorException('Failed to update notification');
    }
  }

  async readNotificationByUserId(userId: string) {
    try {
      return await this.prisma.notification.updateMany({
        where: { userId, read: false },
        data: { read: true },
      });
    } catch {
      throw new InternalServerErrorException(
        'Failed to mark notifications as read',
      );
    }
  }

  async deleteNotificationById(notificationId: string, userId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) throw new NotFoundException('Notification not found');
    if (notification.userId !== userId)
      throw new ForbiddenException(
        'You are not authorized to delete this notification',
      );

    return this.prisma.notification.delete({
      where: { id: notificationId },
    });
  }

  async deleteAllNotifications(userId: string) {
    try {
      return await this.prisma.notification.deleteMany({
        where: { userId },
      });
    } catch {
      throw new InternalServerErrorException('Failed to delete notifications');
    }
  }

  async sendNotificationToSelectedUsers(
    userIds: string[],
    payload: {
      title: string;
      body: string;
      type?: NotificationType;
      data?: string;
      targetId?: string;
      slug?: string;
    },
  ) {
    try {
      const users = await this.prisma.user.findMany({
        where: { id: { in: userIds } },
        select: { id: true, fcmToken: true },
      });

      const promises = users.map((user) =>
        user.fcmToken
          ? this.prisma.notification.create({
              data: {
                title: payload.title,
                body: payload.body,
                type: payload.type || NotificationType.ADMIN,
                data: payload.data,
                userId: user.id,
                fcmToken: user.fcmToken,
              },
            })
          : null,
      );

      await Promise.all(promises);
      return { success: true };
    } catch (error) {
      console.error('Error sending to selected users:', error);
      throw new InternalServerErrorException(
        'Failed to send notifications to selected users',
      );
    }
  }

  async sendBidCreatedNotification(
    sellerId: string,
    bid: BuyerBid,
    buyerName: string,
  ) {
    const seller = await this.prisma.customer.findUnique({
      where: { id: sellerId },
      include: {
        user: { select: { fcmToken: true } },
      },
    });

    if (!seller?.user?.fcmToken) return;

    await this.sendNotification(
      seller?.user?.fcmToken,
      {
        title: `New bid from ${buyerName}`,
        body: `You have a new bid of $${bid.price} on your property`,
        type: NotificationType.SYSTEM,
        data: JSON.stringify({ bidId: bid.id }),
        actionUrl: `/bid-details/${bid.id}`,
      },
      seller?.userId,
    );
  }

  async sendBidUpdatedNotification(
    sellerId: string,
    bid: BuyerBid,
    buyerName: string,
  ) {
    const seller = await this.prisma.customer.findUnique({
      where: { id: sellerId },
      include: {
        user: { select: { fcmToken: true } },
      },
    });

    if (!seller?.user?.fcmToken) return;

    await this.sendNotification(
      seller?.user?.fcmToken,
      {
        title: `New bid from ${buyerName}`,
        body: `You have a new bid of $${bid.price} on your property`,
        type: NotificationType.SYSTEM,
        data: JSON.stringify({ bidId: bid.id }),
        actionUrl: `/bid-details/${bid.id}`,
      },
      sellerId,
    );
  }

  async sendBidSelectedNotification(
    sellerId: string,
    bid: BuyerBid,
    buyerName: string,
  ) {
    const seller = await this.prisma.customer.findUnique({
      where: { id: sellerId },
      include: {
        user: { select: { fcmToken: true } },
      },
    });

    if (!seller?.user?.fcmToken) return;

    await this.sendNotification(
      seller?.user?.fcmToken,
      {
        title: `New bid from ${buyerName}`,
        body: `You have a new bid of $${bid.price} on your property`,
        type: NotificationType.SYSTEM,
        data: JSON.stringify({ bidId: bid.id }),
        actionUrl: `/bid-details/${bid.id}`,
      },
      sellerId,
    );
  }

  async sendBidRejectedNotification(
    sellerId: string,
    bid: BuyerBid,
    buyerName: string,
  ) {
    const seller = await this.prisma.customer.findUnique({
      where: { id: sellerId },
      include: {
        user: { select: { fcmToken: true } },
      },
    });

    if (!seller?.user?.fcmToken) return;

    await this.sendNotification(
      seller?.user?.fcmToken,
      {
        title: `New bid from ${buyerName}`,
        body: `You have a new bid of $${bid.price} on your property`,
        type: NotificationType.SYSTEM,
        data: JSON.stringify({ bidId: bid.id }),
        actionUrl: `/bid-details/${bid.id}`,
      },
      sellerId,
    );
  }
}
