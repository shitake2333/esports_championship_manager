import { Controller, Post, UseInterceptors, UploadedFile } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { UploadService } from './upload.service';
import type { File as MulterFile } from 'multer';

@Controller('common')
export class CommonController {
    constructor(private readonly uploadService: UploadService) { }

    @Post('upload')
    @UseInterceptors(FileInterceptor('file'))
    async uploadFile(@UploadedFile() file: MulterFile) {
        if (!file) {
            throw new Error('File is required');
        }
        // Note: Authentication guard should be applied here in real implementation
        return this.uploadService.saveFile(file);
    }
}
