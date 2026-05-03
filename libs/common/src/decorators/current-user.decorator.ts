import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserDocument } from '@app/common';

function getCurrentUser(context: ExecutionContext): UserDocument {
  return context.switchToHttp().getRequest<{ user: UserDocument }>().user;
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    return getCurrentUser(context);
  },
);
