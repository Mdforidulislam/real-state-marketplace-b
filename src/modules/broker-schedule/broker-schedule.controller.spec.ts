import { Test, TestingModule } from '@nestjs/testing';
import { BrokerScheduleController } from './broker-schedule.controller';
import { BrokerScheduleService } from './broker-schedule.service';

describe('BrokerScheduleController', () => {
  let controller: BrokerScheduleController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BrokerScheduleController],
      providers: [BrokerScheduleService],
    }).compile();

    controller = module.get<BrokerScheduleController>(BrokerScheduleController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
