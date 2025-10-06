/* eslint-disable @typescript-eslint/no-unused-vars */
import { PrismaService } from '@/helper/prisma.service';
import { IGenericResponse } from '@/interface/common';
import { ApiError } from '@/utils/api_error';
import { HttpStatus, Injectable } from '@nestjs/common';
import {
  Customer,
  FileType,
  Prisma,
  Property,
  Role,
  User,
} from '@prisma/client';
import { CreatePropertyDto } from './dto/create-property.dto';
import { PrismaHelperService } from '@/utils/is_existance';
// import { FileService } from '@/helper/file.service';
import { UpdatePropertyDto } from './dto/update-property.dto';
import { getFileTypeFromUrl } from './property.utils';
import {
  PropertyFilterFields,
  PropertyInclude,
  PropertyRangeFilter,
  PropertySearchFields,
} from './property.constant';
import QueryBuilderIsrafil from '@/utils/queryBuilderIsrafil';
import slugify from 'slugify';
import { LocationService } from '../location/location.service';
import { FileService as PrismaFileService } from '../file/file.service';
import { FileService } from '@/helper/file.service';

@Injectable()
export class PropertyService {
  constructor(
    private prisma: PrismaService,
    private helper: PrismaHelperService,
    private fileService: FileService,
    private fileServicePrisma: PrismaFileService,
    private readonly locationsService: LocationService,
  ) {}

  async slugGenerator(
    type: string,
    room: string | number,
    location: string,
    id: string | number,
  ): Promise<string> {
    return slugify(`${type}-${room}-${location}-${id}`, {
      lower: true,
      strict: true,
    });
  }

  async create(user: any, data: CreatePropertyDto, files: string[]) {
    const customer = await this.prisma.customer.findUnique({
      where: { userId: user?.id },
    });

    if (!customer) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Customer not found');
    }
    const {
      brokerId,
      brokerFirmId,
      provinceId,
      municipalityId,
      location,
      areaId: existingAreaId,
      ...restPropertyData
    } = data;
    const result = await this.prisma.$transaction(
      async (tx) => {
        let areaId = existingAreaId;
        areaId = await this.locationsService.handleArea(
          tx,
          areaId,
          location,
          municipalityId,
        );

        // Handle dynamic area creation

        const payloadData: Prisma.PropertyCreateInput = {
          ...restPropertyData,
          seller: { connect: { id: customer.id } },
          province: { connect: { id: provinceId } },
          municipality: { connect: { id: municipalityId } },
          area: { connect: { id: areaId } },
          status: 'DRAFT',
        };

        // Create property
        const createdProperty = await tx.property.create({
          data: payloadData,
        });

        // Upload property files (if any)
        if (files?.length) {
          await tx.file.createMany({
            data: files.map((file) => ({
              propertyId: createdProperty.id,
              url: file,
              type: getFileTypeFromUrl(file),
            })),
          });
        }

        // Generate slug
        const slug = await this.slugGenerator(
          data.type,
          data.numberOfRoom,
          data.address,
          createdProperty.id,
        );

        // Create analytics + update slug in parallel
        await Promise.all([
          tx.propertyAnalytics.create({
            data: { propertyId: createdProperty.id },
          }),
          tx.property.update({
            where: { id: createdProperty.id },
            data: { slug },
          }),
        ]);

        return createdProperty;
      },
      { timeout: 20000 },
    );

    console.log(result);

    return result;
  }

  async findAll(
    query: Record<string, any>,
  ): Promise<IGenericResponse<Property[]>> {
    const populateFields = query.populate
      ? query.populate
          .split(',')
          .reduce((acc: Record<string, boolean>, field) => {
            acc[field] = true;
            return acc;
          }, {})
      : {};

    //   const findCustomer = await this.prisma.customer.findUnique({
    //     where: { userId: req?.user?.id },
    //   });

    //  const customer : Customer | null  = await  this.helper.validateEntityExistence(
    //     'customer',
    //     findCustomer?.id,
    //     'Customer Not Found',
    //   );

    const queryBuilder = new QueryBuilderIsrafil(query, this.prisma.property);
    const result = await queryBuilder

      .search(PropertySearchFields)
      .filter(PropertyFilterFields)
      .sort()
      .paginate()
      .fields()
      .filterByRange(PropertyRangeFilter)
      .include(PropertyInclude)
      .populate(populateFields)
      .hasOrNot()
      .execute();

    const meta = await queryBuilder.countTotal();

    return { meta, data: result };
  }

  async findOne(id: string) {
    const isPropertyExists = await this.prisma.property
      .findFirst({
        where: { OR: [{ id }, { slug: id }] },
        include: {
          files: true,
          propertyAnalytics: true,
          ...PropertyInclude,
          province: true,
          area: true,
          municipality: true,
        },
      })
      .catch((e) => {
        console.log(e);
        return null;
      });

    if (!isPropertyExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Property Not Found');
    }

    return isPropertyExists;
  }

  async update(
    propertyId: string,
    user: any,
    data: UpdatePropertyDto,
    files?: string[],
  ) {
    const role: Role = user.role;

    let customerId: string;
    let brokerId: string;
    if (role == 'CUSTOMER') {
      const isCustomerExists = await this.prisma.customer.findUnique({
        where: { userId: user?.id },
      });

      if (!isCustomerExists) {
        throw new ApiError(HttpStatus.NOT_FOUND, 'customer not found');
      }
      customerId = isCustomerExists.id;
    }
    if (role == 'BROKER') {
      const broker = await this.prisma.broker.findUnique({
        where: { userId: user?.id },
      });

      if (!broker) {
        throw new ApiError(HttpStatus.NOT_FOUND, 'customer not found');
      }
      brokerId = broker.id;
    }

    const existingProperty = await this.prisma.property.findFirst({
      where: {
        id: propertyId,
        ...(customerId && { sellerId: customerId }),
        ...(brokerId && { brokerId }),
      },
    });

    if (!existingProperty) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'property not found');
    }

    const {
      brokerFirmId,
      provinceId,
      municipalityId,
      location,
      areaId: existingAreaId,
      removedImages,
      ...restPropertyData
    } = data;

    let areaId = existingAreaId;

    const result = await this.prisma.$transaction(async (tx) => {
      // Handle dynamic area creation
      areaId = await this.locationsService.handleArea(
        tx,
        areaId,
        location,
        municipalityId,
      );

      // console.log(`see broker`, brokerId, brokerFirmId);

      const updatedProperty = await tx.property.update({
        where: { id: propertyId },
        data: { ...restPropertyData, areaId },
      });

      if (files?.length > 0) {
        const uploadableFiles = files.map((file) => ({
          propertyId,
          url: file,
          type: getFileTypeFromUrl(file),
        }));

        await tx.file.createMany({ data: uploadableFiles });
      }

      if (removedImages) {
        const ids = removedImages.map((file) => file.id);
        const urls = removedImages.map((file) => file.url);
        await this.fileServicePrisma.removeMany({ where: { id: { in: ids } } });
        await this.fileService.deleteMultipleFromDigitalOcean(urls);
      }

      return updatedProperty;
    });

    return this.findOne(result?.id);
  }

  async remove(user: any, propertyId: string) {
    const isCustomerExists = await this.prisma.customer.findUnique({
      where: { userId: user?.id },
    });

    if (!isCustomerExists) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Customer not found');
    }

    const property = await this.prisma.property.findUnique({
      where: { id: propertyId },
    });

    if (!property) {
      throw new ApiError(HttpStatus.NOT_FOUND, 'Property not found');
    }

    // Optional: Make sure user owns the property
    if (property.sellerId !== isCustomerExists.id) {
      throw new ApiError(HttpStatus.FORBIDDEN, 'You do not own this property');
    }

    await this.prisma.$transaction(async (tx) => {
      // Delete associated files
      await tx.file.deleteMany({
        where: { propertyId },
      });

      // Delete analytics
      await tx.propertyAnalytics.deleteMany({
        where: { propertyId },
      });

      // Delete the property
      await tx.property.delete({
        where: { id: propertyId },
      });
    });

    return property;
  }

  async addFile(id: string, user: any, files: string[]) {
    return await this.prisma.$transaction(async (tx) => {
      if (!id) {
        throw new Error('Property ID is required');
      }

      const thisUser: User | null = await this.helper.validateEntityExistence(
        'user',
        user?.id,
        'Customer Not Found',
      );

      const customer: Customer | null =
        await this.helper.validateEntityExistence(
          'customer',
          thisUser?.id,
          'Customer Not Found',
        );

      const property: Property | null =
        await this.helper.validateEntityExistence(
          'property',
          id,
          'Property Not Found',
        );

      if (customer?.id !== property?.sellerId) {
        throw new ApiError(
          HttpStatus.FORBIDDEN,
          `you are not authorized to upload images in this property`,
        );
      }

      const uploadableFiles = files?.map((file) => ({
        propertyId: property.id,
        url: file,
        type: getFileTypeFromUrl(file),
      }));

      const newImages = uploadableFiles.filter(
        (f) => f.type === FileType.IMAGE,
      );
      const newVideos = uploadableFiles.filter(
        (f) => f.type === FileType.VIDEO,
      );

      const [existingImagesCount, existingVideosCount] = await Promise.all([
        tx.file.count({
          where: { propertyId: property.id, type: FileType.IMAGE },
        }),
        tx.file.count({
          where: { propertyId: property.id, type: FileType.VIDEO },
        }),
      ]);

      if (existingImagesCount + newImages.length > 30) {
        throw new Error(
          `You can upload a maximum of 30 images. You already have ${existingImagesCount}.`,
        );
      }

      if (existingVideosCount + newVideos.length > 30) {
        throw new Error(
          `You can upload a maximum of 30 videos. You already have ${existingVideosCount}.`,
        );
      }

      if (uploadableFiles?.length > 0) {
        await tx.file.createMany({ data: uploadableFiles });
      }

      return property;
    });
  }

  async removeFiles(id: string, user: any, ids: string[]) {
    if (!ids || ids.length === 0) {
      throw new ApiError(HttpStatus.BAD_REQUEST, 'No file IDs provided');
    }

    return this.prisma.$transaction(async (tx) => {
      const thisUser: User | null = await this.helper.validateEntityExistence(
        'user',
        user?.id,
        'Customer Not Found',
      );

      const customer: Customer | null =
        await this.helper.validateEntityExistence(
          'customer',
          thisUser?.id,
          'Customer Not Found',
        );

      const property: Property | null =
        await this.helper.validateEntityExistence(
          'property',
          id,
          'Property Not Found',
        );

      if (customer?.id !== property?.sellerId) {
        throw new ApiError(
          HttpStatus.FORBIDDEN,
          `you are not authorized to upload images in this property`,
        );
      }

      const files = await tx.file.findMany({
        where: { id: { in: ids } },
      });

      if (files.length !== ids.length) {
        throw new ApiError(HttpStatus.NOT_FOUND, 'Some files were not found');
      }

      await Promise.all(
        files.map((file) => this.fileService.deleteFromDigitalOcean(file?.url)),
      );

      await tx.file.deleteMany({
        where: { id: { in: ids } },
      });

      return { message: `${files.length} files deleted successfully` };
    });
  }
}
