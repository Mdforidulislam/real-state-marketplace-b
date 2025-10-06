import {
  Controller,
  Get,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { ChatService } from './chat.service';
import { UpdateChatDto } from './dto/update-chat.dto';
import { Roles } from '../roles/roles.decorator';
import { Role } from '@prisma/client';
import { ResponseService } from '@/utils/response';
import { Request } from 'express';

@Controller('chats')
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Get('chat-rooms')
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
    Role.BROKER_FIRM,
    Role.BROKER,
    Role.CUSTOMER,
  )
  async findAllRooms(@Req() req: Request) {
    const result = await this.chatService.findAllRooms(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Chat Rooms retrieved successfully`,
      meta: result?.meta,
      data: result?.data,
    });
  }

  @Get()
  @Roles(
    Role.ADMIN,
    Role.SUPER_ADMIN,
    Role.BROKER_FIRM,
    Role.BROKER,
    Role.CUSTOMER,
  )
  async findAll(@Req() req: Request) {
    const result = await this.chatService.findAll(req);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Chats retrieved successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.chatService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Chat retrieved successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async update(@Param('id') id: string, @Body() updateChatDto: UpdateChatDto) {
    const result = await this.chatService.update(id, updateChatDto);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Chat updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  async remove(@Param('id') id: string) {
    const result = await this.chatService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Chat deleted successfully`,
      data: result,
    });
  }
}
