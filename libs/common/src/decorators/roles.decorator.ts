import { SetMetadata } from '@nestjs/common';

export const ROLES = (...roles: string[]) => SetMetadata('roles', roles);
