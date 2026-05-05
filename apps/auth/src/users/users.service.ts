import { GetUserDto } from './dto/get-user.dto';
import {
  BadRequestException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { compare, hash } from 'bcryptjs';
import { PrismaService } from './prisma.service';
import type { PrismaClient, User } from '../generated/prisma';

@Injectable()
export class UsersService {
  constructor(private readonly prismaService: PrismaService) {}

  private getUserDelegate(): PrismaClient['user'] {
    const prisma = this.prismaService as unknown as PrismaClient;
    return prisma.user;
  }

  async create(createUserDto: CreateUserDto): Promise<User> {
    await this.validateCreateUserDto(createUserDto);
    const hashedPassword = await hash(createUserDto.password, 10);
    const rolesToAssign = createUserDto.roles || [];

    return this.prismaService.$transaction(async (tx) => {
      const roleRecords = await Promise.all(
        rolesToAssign.map((roleName) =>
          tx.role.upsert({
            where: { name: roleName },
            update: {},
            create: { name: roleName },
          }),
        ),
      );

      return tx.user.create({
        data: {
          email: createUserDto.email,
          password: hashedPassword,
          roles: {
            create: roleRecords.map((role) => ({
              roleId: role.id,
            })),
          },
        },
        include: {
          roles: {
            include: {
              role: true,
            },
          },
        },
      });
    });
  }

  private async validateCreateUserDto(createUserDto: CreateUserDto) {
    const existingUser = await this.getUserDelegate().findUnique({
      where: {
        email: createUserDto.email,
      },
    });

    if (existingUser) {
      throw new BadRequestException('Email already in use');
    }
  }

  async validateUser(email: string, password: string) {
    const user = await this.getUserDelegate().findUnique({
      where: { email },
    });
    const isPasswordValid = user && (await compare(password, user.password));
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return user;
  }

  async getUser(getUserDto: GetUserDto) {
    const userId = Number(getUserDto.id);

    const user = await this.getUserDelegate().findUnique({
      where: { id: userId },
      include: {
        roles: {
          select: {
            role: {
              select: { name: true },
            },
          },
        },
      },
    });

    if (!user) {
      return null;
    }

    return {
      id: user.id,
      email: user.email,
      password: user.password,
      roles: user.roles.map((ur) => ({ name: ur.role.name })),
    };
  }
}
