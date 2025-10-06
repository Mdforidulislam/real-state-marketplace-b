import { Injectable } from '@nestjs/common';
import { CreateBankinfoDto } from './dto/create-bankinfo.dto';
import { UpdateBankinfoDto } from './dto/update-bankinfo.dto';

@Injectable()
export class BankinfoService {
  create(createBankinfoDto: CreateBankinfoDto) {
    return 'This action adds a new bankinfo';
  }

  findAll() {
    return `This action returns all bankinfo`;
  }

  findOne(id: number) {
    return `This action returns a #${id} bankinfo`;
  }

  update(id: number, updateBankinfoDto: UpdateBankinfoDto) {
    return `This action updates a #${id} bankinfo`;
  }

  remove(id: number) {
    return `This action removes a #${id} bankinfo`;
  }
}
