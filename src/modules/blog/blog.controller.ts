import { FileService } from '@/helper/file.service';
import {
  Body,
  Controller,
  Delete,
  Get,
  // UploadedFile,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UploadedFiles,
  UseInterceptors,
} from '@nestjs/common';
import { BlogService } from './blog.service';
import { CreateBlogDto } from './dto/create-blog.dto';
// import { CustomFileInterceptor } from '@/helper/file_interceptor_2';
import { FileInterceptorInmemory } from '@/helper/file_interceptor_inmemorty';
import { ParseFormDataInterceptor } from '@/helper/form_data_interceptor';
import { ResponseService } from '@/utils/response';
import { Role } from '@prisma/client';
import { Public } from '../auth/auth.decorator';
import { Roles } from '../roles/roles.decorator';

@Controller('blogs')
export class BlogController {
  constructor(
    private readonly blogService: BlogService,
    private readonly fileService: FileService,
  ) {}

  @Post()
  @Roles(Role.ADMIN, Role.SUPER_ADMIN, Role.BROKER_FIRM, Role.BROKER)
  @UseInterceptors(
    FileInterceptorInmemory([{ name: 'img', maxCount: 1 }]),
    ParseFormDataInterceptor,
  )
  async create(
    @UploadedFiles() files: Record<string, Express.Multer.File[]>,
    @Body() createBlogDto: CreateBlogDto,
  ) {
    let img: string | null;

    const uploadableFiles = files['img'];

    if (uploadableFiles?.length > 0) {
      const images = await this.fileService.uploadMultipleToDigitalOcean(
        uploadableFiles,
        'memory',
      );
      img = images[0];
    }

    const data = JSON.parse(JSON.stringify(createBlogDto));

    const result = await this.blogService.create({ ...data, url: img });

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `blog created successfully`,
      data: result,
    });
  }

  @Public()
  @Get()
  async findAll(@Query() query: Record<string, any>) {
    const result = await this.blogService.findAll(query);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `all blogs found successfully`,
      meta: result?.meta,
      data: result?.data,
    });
  }

  @Public()
  @Get(':id')
  async findOne(@Param('id') id: string) {
    const result = await this.blogService.findOne(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `single blog found successfully`,
      data: result,
    });
  }

  @Patch(':id')
  @Roles(Role.ADMIN, Role.SUPER_ADMIN)
  @UseInterceptors(
    FileInterceptorInmemory([{ name: 'img', maxCount: 1 }]),
    ParseFormDataInterceptor,
  )
  async update(
    @Param('id') id: string,
    @UploadedFiles() files: Record<string, Express.Multer.File[]>,
    @Body() updateBlogDto: CreateBlogDto,
  ) {
    let img: string | null;

    console.log(`see param`, id);

    const uploadableFiles = files['img'];

    if (uploadableFiles?.length > 0) {
      const images = await this.fileService.uploadMultipleToDigitalOcean(
        uploadableFiles,
        'memory',
      );
      img = images[0];
    }

    const data = JSON.parse(JSON.stringify(updateBlogDto));

    const result = await this.blogService.update(id, { ...data, url: img });

    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `blog updated successfully`,
      data: result,
    });
  }

  @Delete(':id')
  @Roles(Role.ADMIN)
  async remove(@Param('id') id: string) {
    const result = await this.blogService.remove(id);
    return ResponseService.formatResponse({
      statusCode: HttpStatus.OK,
      message: `blog deleted successfully`,
      data: result,
    });
  }
}
