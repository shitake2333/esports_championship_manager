import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma.service';
import { RegisterDto } from '../auth/dto/auth.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import * as bcrypt from 'bcrypt';
import { User, Prisma } from '@prisma/client';

@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) { }

    async create(createUserDto: RegisterDto): Promise<User> {
        const existingUser = await this.prisma.user.findFirst({
            where: {
                OR: [{ username: createUserDto.username }, { email: createUserDto.email }],
            },
        });

        if (existingUser) {
            throw new ConflictException('Username or email already exists');
        }

        const salt = await bcrypt.genSalt();
        const passwordHash = await bcrypt.hash(createUserDto.password, salt);

        const user = await this.prisma.user.create({
            data: {
                username: createUserDto.username,
                email: createUserDto.email,
                passwordHash,
            },
        });

        // Default role assignment can be done here if Role model is populated
        // For now we just create the user
        return user;
    }

    async findOne(username: string): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { username },
        });
    }

    async findById(id: number): Promise<User | null> {
        return this.prisma.user.findUnique({
            where: { id },
        });
    }

    async update(id: number, updateUserDto: UpdateUserDto): Promise<User> {
        const data: Prisma.UserUpdateInput = {};
        if (updateUserDto.avatarUrl) data.avatarUrl = updateUserDto.avatarUrl;
        if (updateUserDto.username) data.username = updateUserDto.username; // Check uniqueness if needed
        if (updateUserDto.email) data.email = updateUserDto.email;

        if (updateUserDto.newPassword) {
            const salt = await bcrypt.genSalt();
            data.passwordHash = await bcrypt.hash(updateUserDto.newPassword, salt);
        }

        return this.prisma.user.update({
            where: { id },
            data,
        });
    }
}
