import { Module } from '@nestjs/common';
import { CommonController } from './common.controller';
import { UploadService } from './upload.service';

@Module({
    controllers: [CommonController],
    providers: [UploadService],
    exports: [UploadService],
})
export class CommonModule { }
