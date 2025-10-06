import {
  Controller,
  Post,
  Body,
  Get,
  Delete,
  Param,
  Query,
  Req,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { NotificationService } from './notification.service';
import { NotificationType } from '@prisma/client';
import { ResponseService } from '@/utils/response';

@Controller('notifications')
export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  @Post('send')
  @HttpCode(HttpStatus.OK)
  async sendNotificationToUser(@Body() body: any, @Req() req: any) {
    const {
      deviceToken,
      title,
      body: msgBody,
      type,
      data,
      targetId,
      slug,
    } = body;

    if (!deviceToken || !title || !msgBody) {
      return {
        success: false,
        message: 'Device token, title, and body are required!',
      };
    }

    const payload = {
      title,
      body: msgBody,
      type: type || NotificationType.SYSTEM,
      data: data?.toString() || '',
      targetId,
      slug,
    };

    await this.notificationService.sendNotification(
      deviceToken,
      payload,
      req.user?.id,
    );

    return { success: true, message: 'Notification sent successfully' };
  }

  @Post('save')
  async saveNotification(@Body() body: any, @Req() req: any) {
    const { title, body: msgBody, type, data } = body;

    await this.notificationService.saveNotification(
      {
        title,
        body: msgBody,
        type: type || NotificationType.SYSTEM,
        data: data?.toString(),
      },
      req.user?.id,
    );

    return { success: true, message: 'Notification saved successfully' };
  }

  @Get()
  async getAllNotifications(@Query() query: any) {
    const result = await this.notificationService.getAll(query);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `all notifications found successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Post('read')
  async readNotifications(@Req() req: any) {
    const result = await this.notificationService.readNotificationByUserId(
      req.user?.id,
    );
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `notifications read successfully`,
      data: result,
    });
  }

  @Delete(':id')
  async deleteNotification(@Param('id') id: string, @Req() req: any) {
    const result = await this.notificationService.deleteNotificationById(
      id,
      req.user?.id,
    );
    return { success: true, message: 'Notification deleted', data: result };
  }

  @Delete()
  async deleteAllNotifications(@Req() req: any) {
    const result = await this.notificationService.deleteAllNotifications(
      req.user?.id,
    );
    return {
      success: true,
      message: 'All notifications deleted',
      data: result,
    };
  }

  @Post('send-to-users')
  async sendNotificationToSelectedUsers(@Body() body: any) {
    const { userIds, title, body: msgBody, type, data, targetId, slug } = body;

    if (!userIds?.length) {
      return { success: false, message: 'Please select at least one user!' };
    }

    await this.notificationService.sendNotificationToSelectedUsers(userIds, {
      title,
      body: msgBody,
      type,
      data,
      targetId,
      slug,
    });

    return { success: true, message: 'Notifications sent successfully' };
  }
}
