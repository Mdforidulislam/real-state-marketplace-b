import { PrismaService } from '@/helper/prisma.service';
import { IGenericResponse } from '@/interface/common';
import { ApiError } from '@/utils/api_error';
import QueryBuilder from '@/utils/query_builder';
import { HttpStatus, Injectable } from '@nestjs/common';
import { FavouriteTemplate, Role } from '@prisma/client';
import { PrismaHelperService } from '@/utils/is_existance';
import { CreateFavouriteTemplateDto } from './dto/create-favourite-template.dto';

@Injectable()
export class FavouriteTemplateService {
  constructor(
    private prisma: PrismaService,
    private helper: PrismaHelperService,
  ) {}

  async toggle(dto: CreateFavouriteTemplateDto, user: any) {
    let isUserExists: null | any = null;

    if (user?.role === Role.BROKER) {
      isUserExists = await this.prisma.broker.findUnique({
        where: { userId: user?.id },
      });
    } else if (user?.role === Role.BROKER_FIRM) {
      isUserExists = await this.prisma.brokerFirm.findUnique({
        where: { userId: user?.id },
      });
    }

    if (!isUserExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `user not found`);
    }

    const existing = await this.prisma.favouriteTemplate.findFirst({
      where: {
        templateId: dto.templateId,
        ...(user?.role === Role.BROKER ? { brokerId: isUserExists.id } : {}),
        ...(user?.role === Role.BROKER_FIRM
          ? { brokerFirmId: isUserExists.id }
          : {}),
      },
    });

    if (existing) {
      return await this.prisma.favouriteTemplate.delete({
        where: { id: existing.id },
      });
    } else {
      return await this.prisma.favouriteTemplate.create({
        data: {
          templateId: dto.templateId,
          ...(user?.role === Role.BROKER ? { brokerId: isUserExists.id } : {}),
          ...(user?.role === Role.BROKER_FIRM
            ? { brokerFirmId: isUserExists.id }
            : {}),
        },
      });
    }
  }

  async findAll(
    query: Record<string, any>,
    user: any,
  ): Promise<IGenericResponse<FavouriteTemplate[]>> {
    const populateFields = query.populate
      ? query.populate
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    let isUserExists: null | any = null;

    if (user?.role === Role.BROKER) {
      isUserExists = await this.prisma.broker.findUnique({
        where: { userId: user?.id },
      });
    } else if (user?.role === Role.BROKER_FIRM) {
      isUserExists = await this.prisma.brokerFirm.findUnique({
        where: { userId: user?.id },
      });
    }

    const queryBuilder = new QueryBuilder(this.prisma.favouriteTemplate, query);
    const result = await queryBuilder
      .range()
      .search(['name', 'slug'])
      .filter([], ['isUsed'])
      .sort()
      .paginate()
      .fields()
      .include({
        ...(isUserExists?.id ? { template: true } : {}),
      })
      .rawFilter({
        ...(user?.role === Role.BROKER ? { brokerId: isUserExists.id } : {}),
        ...(user?.role === Role.BROKER_FIRM
          ? { brokerFirmId: isUserExists.id }
          : {}),
      })
      .populate(populateFields)
      .execute();

    const meta = await queryBuilder.countTotal();

    return { meta, data: result };
  }

  async findOne(id: string) {
    const isFavouriteTemplateExists = await this.prisma.favouriteTemplate
      .findUnique({
        where: { id },
        include: {
          template: true,
        },
      })
      .catch(() => null);

    if (!isFavouriteTemplateExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'FavouriteTemplate Not Found');
    }

    return isFavouriteTemplateExists;
  }
}
