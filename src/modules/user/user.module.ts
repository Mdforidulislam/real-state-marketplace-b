import { BcryptService } from '@/utils/bcrypt.service';
import { Module } from '@nestjs/common';
import { UsersController } from './user.controller';
import { UserService } from './user.service';
import { LocationService } from '../location/location.service';

@Module({
  controllers: [UsersController],
  providers: [UserService, BcryptService, LocationService],
  exports: [UserService],
})
export class UserModule {}
