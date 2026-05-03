import { Model, Types, UpdateQuery, QueryFilter } from 'mongoose';
import { AbstractDocument } from './abstract.schema';
import { Logger, NotFoundException } from '@nestjs/common';

export abstract class AbstractRepository<TDocument extends AbstractDocument> {
  protected readonly logger!: Logger;
  constructor(protected readonly model: Model<TDocument>) {}

  private normalizeFilterQuery(
    filterQuery: QueryFilter<TDocument>,
  ): QueryFilter<TDocument> {
    const normalizedFilter = { ...filterQuery } as QueryFilter<TDocument> & {
      _id?: unknown;
    };

    if (
      typeof normalizedFilter._id === 'string' &&
      Types.ObjectId.isValid(normalizedFilter._id)
    ) {
      normalizedFilter._id = new Types.ObjectId(normalizedFilter._id);
    }

    return normalizedFilter;
  }

  async create(document: Omit<TDocument, '_id'>): Promise<TDocument> {
    const createdDocument = new this.model({
      ...document,
      _id: new Types.ObjectId(),
    });
    return (await createdDocument.save()).toJSON();
  }

  async findOne(filterQuery: QueryFilter<TDocument>): Promise<TDocument> {
    const normalizedFilter = this.normalizeFilterQuery(filterQuery);
    const document = await this.model.findOne(normalizedFilter).lean(true);
    if (!document) {
      this.logger.warn(
        `Document with filter ${JSON.stringify(normalizedFilter)} not found`,
      );
      throw new NotFoundException(
        `Document with filter ${JSON.stringify(normalizedFilter)} not found`,
      );
    }
    return document;
  }

  async findOneById(_id: string): Promise<TDocument> {
    const document = await this.model
      .findOne({ _id: new Types.ObjectId(_id) })
      .lean(true);
    if (!document) {
      this.logger.warn(`Document with id ${_id} not found`);
      throw new NotFoundException(`Document with id ${_id} not found`);
    }
    return document;
  }

  async findOneAndUpdate(
    filterQuery: QueryFilter<TDocument>,
    update: UpdateQuery<TDocument>,
  ): Promise<TDocument> {
    const normalizedFilter = this.normalizeFilterQuery(filterQuery);
    const document = await this.model
      .findOneAndUpdate(normalizedFilter, update, { new: true })
      .lean(true);
    if (!document) {
      this.logger.warn(
        `Document with filter ${JSON.stringify(normalizedFilter)} not found`,
      );
      throw new NotFoundException(
        `Document with filter ${JSON.stringify(normalizedFilter)} not found`,
      );
    }
    return document;
  }

  async find(filterQuery: QueryFilter<TDocument>): Promise<TDocument[]> {
    const normalizedFilter = this.normalizeFilterQuery(filterQuery);
    return this.model.find(normalizedFilter).lean<TDocument[]>(true);
  }

  async findOneAndDelete(
    filterQuery: QueryFilter<TDocument>,
  ): Promise<TDocument> {
    const normalizedFilter = this.normalizeFilterQuery(filterQuery);
    const document = await this.model
      .findOneAndDelete(normalizedFilter)
      .lean(true);
    if (!document) {
      this.logger.warn(
        `Document with filter ${JSON.stringify(normalizedFilter)} not found for deletion`,
      );
      throw new NotFoundException(
        `Document with filter ${JSON.stringify(normalizedFilter)} not found for deletion`,
      );
    }
    return document;
  }

  async delete(filterQuery: QueryFilter<TDocument>): Promise<void> {
    const normalizedFilter = this.normalizeFilterQuery(filterQuery);
    const result = await this.model.deleteOne(normalizedFilter);
    if (result.deletedCount === 0) {
      this.logger.warn(
        `Document with filter ${JSON.stringify(normalizedFilter)} not found for deletion`,
      );
      throw new NotFoundException(
        `Document with filter ${JSON.stringify(normalizedFilter)} not found for deletion`,
      );
    }
  }

  async deleteById(_id: string): Promise<void> {
    const result = await this.model.deleteOne({ _id: new Types.ObjectId(_id) });
    if (result.deletedCount === 0) {
      this.logger.warn(`Document with id ${_id} not found for deletion`);
      throw new NotFoundException(
        `Document with id ${_id} not found for deletion`,
      );
    }
  }
}
