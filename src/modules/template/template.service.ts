import { PrismaService } from '@/helper/prisma.service';
import { IGenericResponse } from '@/interface/common';
import { ApiError } from '@/utils/api_error';
import QueryBuilder from '@/utils/query_builder';
import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma, Role, Template } from '@prisma/client';
import { CreateTemplateDto } from './dto/create-template.dto';
import { UpdateTemplateDto } from './dto/update-template.dto';

@Injectable()
export class TemplateService {
  constructor(private prisma: PrismaService) {}

  async create(user: any, data: CreateTemplateDto) {
    let isBrokerFirmExists: null | any;
    let isBrokerExists: null | any;

    if (user?.role === Role.BROKER) {
      isBrokerExists = await this.prisma.broker.findUnique({
        where: { userId: user?.id },
        include: {
          brokerFirm: true,
        },
      });
      isBrokerFirmExists = await this.prisma.brokerFirm.findUnique({
        where: {
          userId: isBrokerExists?.brokerFirm.userId,
        },
      });
    } else if (user?.role === Role.BROKER_FIRM) {
      isBrokerFirmExists = await this.prisma.brokerFirm.findUnique({
        where: {
          userId: user?.id,
        },
      });
    }

    return this.prisma.template.create({
      data: {
        ...data,
        brokerId: isBrokerExists?.id,
        brokerFirmId: isBrokerFirmExists?.id,
      } as any,
    });
  }

  async findAll(
    query: Record<string, any>,
  ): Promise<IGenericResponse<Template[]>> {
    const populateFields = query.populate
      ? query.populate
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const include: Prisma.TemplateInclude = {
      brokerFirm: true,
    };

    const queryBuilder = new QueryBuilder(this.prisma.template, query);
    const result = await queryBuilder
      .range()
      .search(['name', 'slug'])
      .filter([], ['isUsed'])
      .sort()
      .paginate()
      .fields()
      .include(include)
      .populate(populateFields)
      .execute();

    const meta = await queryBuilder.countTotal();

    return { meta, data: result };
  }

  async findOne(id: string) {
    const isTemplateExists = await this.prisma.template
      .findUnique({
        where: { id },
      })
      .catch(() => null);

    if (!isTemplateExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Template Not Found');
    }

    return isTemplateExists;
  }

  async update(id: string, user: any, data: UpdateTemplateDto) {
    let brokerId: string | undefined;
    let brokerFirmId: string | undefined;

    if (user?.role === Role.BROKER) {
      const broker = await this.prisma.broker.findUnique({
        where: { userId: user.id },
        include: { brokerFirm: true },
      });

      if (!broker) throw new Error('Broker not found');

      brokerId = broker.id;
      brokerFirmId = broker.brokerFirm?.id;
    }

    if (user?.role === Role.BROKER_FIRM) {
      const brokerFirm = await this.prisma.brokerFirm.findUnique({
        where: { userId: user.id },
      });

      if (!brokerFirm) throw new Error('Broker firm not found');

      brokerFirmId = brokerFirm.id;
    }

    const existingTemplate = await this.prisma.template.findUnique({
      where: { id },
    });
    if (!existingTemplate) {
      throw new Error('Template not found');
    }

    return this.prisma.template.update({
      where: { id },
      data: {
        ...data,
        brokerId,
        brokerFirmId,
      },
    });
  }

  async remove(id: string) {
    const isTemplateExists = await this.prisma.template.findUnique({
      where: { id },
    });

    if (!isTemplateExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Template Not Found');
    }

    return await this.prisma.template.delete({
      where: { id },
    });
  }
}
