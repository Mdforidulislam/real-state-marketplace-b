import { Injectable } from '@nestjs/common';
import { CreatePropertyAnalyticDto } from './dto/create-property-analytic.dto';
import { UpdatePropertyAnalyticDto } from './dto/update-property-analytic.dto';
import { PrismaService } from '@/helper/prisma.service';
import { PrismaHelperService } from '@/utils/is_existance';

@Injectable()
export class PropertyAnalyticsService {

    constructor(
      private prisma: PrismaService,
      private helper: PrismaHelperService,
    ) { }

 async create(createPropertyAnalyticDto: CreatePropertyAnalyticDto) {
     this.helper.validateEntityExistence('property', createPropertyAnalyticDto?.propertyId, 'Property Not Found');
     const data = createPropertyAnalyticDto;
      return await this.prisma.propertyAnalytics.create({ data: {
        ...data
      } as any });

  }

 async findAll() {
    return await this.prisma.propertyAnalytics.findMany();
  }

 async findOne(id: string) {
    console.log(id,'checking id');
    const result = await this.prisma.propertyAnalytics.findUnique({
       where: { id: id} 
      });

    console.log(result,'checking result ');
    return result;
  }

 async update(id: any, updatePropertyAnalyticDto: UpdatePropertyAnalyticDto) {

   await this.helper.validateEntityExistence('propertyAnalytics', id, 'Property Not Found');

    return await this.prisma.propertyAnalytics.update({ where: { id: id}, data: updatePropertyAnalyticDto });
  }

  remove(id: string) {
    return `This action removes a #${id} propertyAnalytic`;
  }
}






// {
//   "views": 1324,
//   "interested": 76,
//   "daysInMarket": 45,
//   "propertyId": "b7c70416-7a1c-4fa0-b1ae-27bfc07f9c1c"
// }
