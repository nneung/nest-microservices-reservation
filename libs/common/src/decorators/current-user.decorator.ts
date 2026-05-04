import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { UserDto } from '@app/common';

function getCurrentUser(context: ExecutionContext): UserDto {
  const contextType = context.getType<'http' | 'graphql' | 'rpc' | 'ws'>();

  if (contextType === 'http') {
    return context.switchToHttp().getRequest<{ user: UserDto }>().user;
  } else if (contextType === 'graphql') {
    const gqlContext = context.getArgs()[2] as
      | { req?: { user?: UserDto } }
      | undefined;
    const user = gqlContext?.req?.user;
    if (!user) {
      throw new Error('User not found in GraphQL context');
    }
    return user;
  }

  throw new Error(`Unsupported context type: ${contextType}`);
}

export const CurrentUser = createParamDecorator(
  (_data: unknown, context: ExecutionContext) => {
    return getCurrentUser(context);
  },
);
