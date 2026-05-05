import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User } from '../interfaces';

function getCurrentUser(context: ExecutionContext): User {
  return context.switchToHttp().getRequest<{ user: User }>().user;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    return getCurrentUser(context);
  },
);
