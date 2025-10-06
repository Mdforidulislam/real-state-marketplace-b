import { Test, TestingModule } from '@nestjs/testing';
import { BrokerScheduleService } from './broker-schedule.service';

describe('BrokerScheduleService', () => {
  let service: BrokerScheduleService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BrokerScheduleService],
    }).compile();

    service = module.get<BrokerScheduleService>(BrokerScheduleService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
