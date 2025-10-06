import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpStatus,
  Query,
  Req,
} from '@nestjs/common';
import { ResponseService } from '@/utils/response';
import { Roles } from '../roles/roles.decorator';
import { Request } from 'express';
import { Role } from '@prisma/client';
import { Public } from '../auth/auth.decorator';
import { TaskService } from './task.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Controller('tasks')
export class TaskController {
  constructor(private readonly TaskService: TaskService) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async create(@Body() createTaskDto: CreateTaskDto, @Req() req: Request) {
    const data = JSON.parse(JSON.stringify(createTaskDto));
    const result = await this.TaskService.create({ ...data }, req?.user);

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Task created successfully`,
      data: result,
    });
  }

  @Public()
  @Get()
  // @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async findAll(@Query() query: Record<string, any>) {
    const result = await this.TaskService.findAll(query);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `all Tasks found successfully`,
      meta: result.meta,
      data: result.data,
    });
  }

  @Get(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async findOne(@Param('id') id: string) {
    const result = await this.TaskService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `single Task found successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async update(
    @Param('id') id: string,
    @Req() req: Request,
    @Body() updateTaskDto?: UpdateTaskDto,
  ) {
    const data = JSON.parse(JSON.stringify(updateTaskDto));
    const user: any = req?.user;
    const result = await this.TaskService.update(
      id,
      {
        ...data,
      },
      user,
    );

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Task updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  async remove(@Param('id') id: string) {
    const result = await this.TaskService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `Task deleted successfully`,
      data: result,
    });
  }
}
