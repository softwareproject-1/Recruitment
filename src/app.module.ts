import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { RecruitmentModule } from './recruitment/recruitment.module';


@Module({
  imports: [RecruitmentModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}