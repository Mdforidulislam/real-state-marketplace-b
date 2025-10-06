import { PrismaService } from '@/helper/prisma.service';
import { IGenericResponse } from '@/interface/common';
import { ApiError } from '@/utils/api_error';
import QueryBuilder from '@/utils/query_builder';
import { HttpStatus, Injectable } from '@nestjs/common';
import { Broker, Property, PropertyDocument } from '@prisma/client';
import { CreatePropertyDocumentDto } from './dto/create-property-document.dto';
import { PrismaHelperService } from '@/utils/is_existance';
import { UpdatePropertyDocumentDto } from './dto/update-property-document.dto';

@Injectable()
export class PropertyDocumentService {
  constructor(
    private prisma: PrismaService,
    private helper: PrismaHelperService,
  ) {}

  async create(user: any, data: CreatePropertyDocumentDto) {
    const isBrokerExists: Broker | null = await this.prisma.broker.findUnique({
      where: { userId: user?.id },
    });

    if (!isBrokerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `broker not found`);
    }

    const property: Property | null = await this.helper.validateEntityExistence(
      'property',
      data?.propertyId,
      'Property Not Found',
    );

    if (property?.brokerId !== isBrokerExists?.id) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        `Broker Don't Have Access To Upload Document`,
      );
    }

    if (property?.buyerId === property?.sellerId)
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        `Buyer And Seller Cannot Be The Same User`,
      );

    const newData = {
      ...data,
      propertyId: data?.propertyId,
      brokerId: isBrokerExists?.id,
      brokerFirmId: property?.brokerFirmId,
      buyerId: property?.sellerId,
      sellerId: property?.buyerId,
    };

    return this.prisma.propertyDocument.create({
      data: { ...newData } as any,
    });
  }

  async findAll(
    query: Record<string, any>,
  ): Promise<IGenericResponse<PropertyDocument[]>> {
    const populateFields = query.populate
      ? query.populate
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    const queryBuilder = new QueryBuilder(this.prisma.propertyDocument, query);
    const result = await queryBuilder
      .range()
      .search(['name', 'slug'])
      .filter(['propertyId', 'brokerId', 'buyerId', 'sellerId'])
      .sort()
      .paginate()
      .fields()
      .include({})
      .populate(populateFields)
      .execute();

    const meta = await queryBuilder.countTotal();

    return { meta, data: result };
  }

  async findOne(id: string) {
    const isPropertyDocumentExists = await this.prisma.propertyDocument
      .findUnique({
        where: { id },
      })
      .catch(() => null);

    if (!isPropertyDocumentExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'PropertyDocument Not Found');
    }

    return isPropertyDocumentExists;
  }

  async update(user: any, id: string, data: UpdatePropertyDocumentDto) {
    const isBrokerExists: Broker | null = await this.prisma.broker.findUnique({
      where: { userId: user?.id },
    });

    if (!isBrokerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, `broker not found`);
    }

    const existingDocument = await this.prisma.propertyDocument.findUnique({
      where: { id },
    });

    if (!existingDocument) {
      throw new ApiError(HttpStatus.NOT_FOUND, `Property Document Not Found`);
    }

    const property: Property | null = await this.helper.validateEntityExistence(
      'property',
      data?.propertyId ?? existingDocument.propertyId,
      'Property Not Found',
    );

    // if (property?.brokerId !== isBrokerExists?.id) {
    //   throw new ApiError(
    //     HttpStatus.BAD_REQUEST,
    //     `Broker Don't Have Access To Update Document`,
    //   );
    // }

    if (
      (property?.buyerId ?? existingDocument.sellerId) === property?.sellerId
    ) {
      throw new ApiError(
        HttpStatus.BAD_REQUEST,
        `Buyer And Seller Cannot Be The Same User`,
      );
    }

    const updatedData = {
      ...existingDocument,
      ...data,
      propertyId: data?.propertyId ?? existingDocument.propertyId,
      brokerId: isBrokerExists.id,
      brokerFirmId: property?.brokerFirmId,
      buyerId: property?.sellerId,
      sellerId: property?.buyerId ?? existingDocument.sellerId,
    };

    return this.prisma.propertyDocument.update({
      where: { id },
      data: updatedData as any,
    });
  }

  async remove(id: string) {
    const isPropertyDocumentExists =
      await this.prisma.propertyDocument.findUnique({
        where: { id },
      });

    if (!isPropertyDocumentExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'PropertyDocument Not Found');
    }

    return await this.prisma.propertyDocument.delete({
      where: { id },
    });
  }
}
