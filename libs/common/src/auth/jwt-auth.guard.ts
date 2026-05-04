import {
  CanActivate,
  Injectable,
  ExecutionContext,
  Inject,
  UnauthorizedException,
} from '@nestjs/common';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { AUTH_SERVICE } from '../constants/services';
import { ClientProxy } from '@nestjs/microservices';
import { UserDto } from '../dto';
import { Reflector } from '@nestjs/core';

type RequestLike = {
  cookies?: { Authentication?: string };
  headers?: Record<string, string | string[] | undefined>;
  user?: UserDto;
};

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(AUTH_SERVICE) private readonly authClient: ClientProxy,
    private readonly reflector: Reflector,
  ) {}

  private getRequest(context: ExecutionContext): RequestLike | undefined {
    const contextType = context.getType<'http' | 'graphql' | 'rpc' | 'ws'>();

    if (contextType === 'http') {
      return context.switchToHttp().getRequest<RequestLike>();
    }

    if (contextType === 'graphql') {
      const gqlContext = context.getArgs()[2] as
        | { req?: RequestLike }
        | undefined;
      return gqlContext?.req;
    }

    return undefined;
  }

  private hasRequiredRoles(
    userRoles: string[] | undefined,
    requiredRoles: string[] | undefined,
  ): boolean {
    if (!requiredRoles?.length) {
      return true;
    }

    const normalizedRequiredRoles = requiredRoles.map((role) =>
      role.toLowerCase(),
    );

    return !!userRoles?.some((role) =>
      normalizedRequiredRoles.includes(role.toLowerCase()),
    );
  }

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const request = this.getRequest(context);
    if (!request) {
      return false;
    }

    const requiredRoles = this.reflector.get<string[]>(
      'roles',
      context.getHandler(),
    );

    const forwardedUserHeader = request.headers?.user;
    const forwardedUserString = Array.isArray(forwardedUserHeader)
      ? forwardedUserHeader[0]
      : forwardedUserHeader;

    if (forwardedUserString) {
      try {
        const forwardedUser = JSON.parse(forwardedUserString) as UserDto;
        if (!this.hasRequiredRoles(forwardedUser.roles, requiredRoles)) {
          throw new UnauthorizedException('Insufficient permissions');
        }
        request.user = forwardedUser;
        return true;
      } catch {
        return false;
      }
    }

    const jwt =
      request.cookies?.Authentication ??
      (request.headers?.authentication as string | undefined);

    if (!jwt) {
      return false;
    }

    return this.authClient
      .send<UserDto>('authenticate', {
        Authentication: jwt,
      })
      .pipe(
        tap((response) => {
          if (!this.hasRequiredRoles(response.roles, requiredRoles)) {
            throw new UnauthorizedException('Insufficient permissions');
          }
          request.user = response;
        }),

        map((response) => !!response),
        catchError(() => of(false)),
      );
  }
}
