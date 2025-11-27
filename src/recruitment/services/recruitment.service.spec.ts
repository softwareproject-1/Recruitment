import { Test, TestingModule } from '@nestjs/testing';
import { RecruitmentService } from './services/recruitment.service';

describe('RecruitmentService', () => {
  let service: RecruitmentService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RecruitmentService],
    }).compile();

    service = module.get<RecruitmentService>(RecruitmentService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
