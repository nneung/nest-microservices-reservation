import { GetUserDto } from './dto/get-user.dto';
import {
  Injectable,
  NotFoundException,
  UnauthorizedException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UsersRepository } from './users.repository';
import { compare, hash } from 'bcryptjs';
import { Role, User } from '@app/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';

@Injectable()
export class UsersService {
  constructor(
    private readonly usersRepository: UsersRepository,
    @InjectRepository(Role)
    private readonly rolesRepository: Repository<Role>,
  ) {}

  async create(createUserDto: CreateUserDto) {
    await this.validateCreateUserDto(createUserDto);
    const roles = await this.resolveRoles(
      createUserDto.roles?.map((r) => r.name!),
    );

    const user = new User({
      email: createUserDto.email,
      password: await hash(createUserDto.password, 10),
      roles,
    });

    return this.usersRepository.create(user);
  }

  private async resolveRoles(roleNames?: string[]) {
    if (!roleNames?.length) {
      return undefined;
    }

    const uniqueNames = [...new Set(roleNames.filter(Boolean))];
    const existingRoles = await this.rolesRepository.find({
      where: { name: In(uniqueNames) },
    });

    const existingNames = new Set(existingRoles.map((role) => role.name));
    const newRoles = uniqueNames
      .filter((name) => !existingNames.has(name))
      .map((name) => this.rolesRepository.create({ name }));

    if (!newRoles.length) {
      return existingRoles;
    }

    const createdRoles = await this.rolesRepository.save(newRoles);
    return [...existingRoles, ...createdRoles];
  }

  private async validateCreateUserDto(createUserDto: CreateUserDto) {
    try {
      await this.usersRepository.findOne({
        email: createUserDto.email,
      });
    } catch (error) {
      if (error instanceof NotFoundException) {
        return;
      }
      throw error;
    }
    throw new UnprocessableEntityException('Email already in use');
  }

  async validateUser(email: string, password: string) {
    const user = await this.usersRepository.findOne({ email });
    const isPasswordValid = user && (await compare(password, user.password));
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }
    return user;
  }

  async getUser(getUserDto: GetUserDto) {
    return this.usersRepository.findOne(getUserDto);
  }
}
