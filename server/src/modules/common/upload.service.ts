import { Injectable } from '@nestjs/common';
import { join } from 'path';
import { writeFile, mkdir } from 'fs/promises';
import { v4 as uuidv4 } from 'uuid';
import { existsSync } from 'fs';
import type { File as MulterFile } from 'multer';

@Injectable()
export class UploadService {
    private readonly uploadDir = join(process.cwd(), 'uploads');

    async onModuleInit() {
        // Ensure upload directory exists
        if (!existsSync(this.uploadDir)) {
            await mkdir(this.uploadDir, { recursive: true });
        }
        const imagesDir = join(this.uploadDir, 'images');
        if (!existsSync(imagesDir)) {
            await mkdir(imagesDir, { recursive: true });
        }
    }

    async saveFile(file: MulterFile, subDir: string = 'images'): Promise<{ url: string; filename: string; mimetype: string }> {
        const fileExt = file.originalname.split('.').pop();
        const filename = `${uuidv4()}.${fileExt}`;
        const targetDir = join(this.uploadDir, subDir);

        // Ensure subdir exists
        if (!existsSync(targetDir)) {
            await mkdir(targetDir, { recursive: true });
        }

        const filePath = join(targetDir, filename);
        await writeFile(filePath, file.buffer);

        return {
            url: `/uploads/${subDir}/${filename}`,
            filename,
            mimetype: file.mimetype,
        };
    }
}
