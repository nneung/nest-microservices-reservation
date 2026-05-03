import { AbstractEntity } from './abstract.entity';
import { Logger, NotFoundException } from '@nestjs/common';
import {
  EntityManager,
  FindOptionsWhere,
  QueryDeepPartialEntity,
  Repository,
} from 'typeorm';

export abstract class AbstractRepository<T extends AbstractEntity<T>> {
  protected readonly logger!: Logger;
  constructor(
    protected readonly entityRepository: Repository<T>,
    private readonly entityManager: EntityManager,
  ) {}

  async create(entity: T): Promise<T> {
    const createdEntity = await this.entityRepository.save(entity);
    return createdEntity;
  }

  async findOne(where: FindOptionsWhere<T>): Promise<T> {
    const entity = await this.entityRepository.findOne({ where });
    if (!entity) {
      this.logger.warn(`Entity with filter ${JSON.stringify(where)} not found`);
      throw new NotFoundException(
        `Entity with filter ${JSON.stringify(where)} not found`,
      );
    }
    return entity;
  }

  async findOneById(id: number): Promise<T> {
    const entity = await this.entityRepository.findOne({
      where: { id } as FindOptionsWhere<T>,
    });
    if (!entity) {
      this.logger.warn(`Entity with id ${id} not found`);
      throw new NotFoundException(`Entity with id ${id} not found`);
    }
    return entity;
  }

  async findOneAndUpdate(
    where: FindOptionsWhere<T>,
    partialEntity: QueryDeepPartialEntity<T>,
  ): Promise<T> {
    const updateResult = await this.entityManager.update<T>(
      this.entityRepository.target,
      where,
      partialEntity,
    );
    if (updateResult.affected === 0) {
      this.logger.warn(
        `Entity with filter ${JSON.stringify(where)} not found for update`,
      );
      throw new NotFoundException(
        `Entity with filter ${JSON.stringify(where)} not found for update`,
      );
    }
    return this.findOne(where);
  }

  async find(where: FindOptionsWhere<T>): Promise<T[]> {
    return this.entityRepository.find({ where });
  }

  async findOneAndDelete(where: FindOptionsWhere<T>): Promise<T> {
    const entity = await this.entityRepository.findOne({ where });
    if (!entity) {
      this.logger.warn(
        `Entity with filter ${JSON.stringify(where)} not found for deletion`,
      );
      throw new NotFoundException(
        `Entity with filter ${JSON.stringify(where)} not found for deletion`,
      );
    }
    await this.entityRepository.remove(entity);
    return entity;
  }

  async delete(where: FindOptionsWhere<T>): Promise<void> {
    return this.entityRepository.delete(where).then((deleteResult) => {
      if (deleteResult.affected === 0) {
        this.logger.warn(
          `Entity with filter ${JSON.stringify(where)} not found for deletion`,
        );
        throw new NotFoundException(
          `Entity with filter ${JSON.stringify(where)} not found for deletion`,
        );
      }
    });
  }

  async deleteById(id: number): Promise<void> {
    return this.entityRepository
      .delete({ id } as FindOptionsWhere<T>)
      .then((deleteResult) => {
        if (deleteResult.affected === 0) {
          this.logger.warn(`Entity with id ${id} not found for deletion`);
          throw new NotFoundException(
            `Entity with id ${id} not found for deletion`,
          );
        }
      });
  }
}
