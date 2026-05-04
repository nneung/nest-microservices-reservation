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

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    @Inject(AUTH_SERVICE) private readonly authClient: ClientProxy,
    private readonly reflector: Reflector,
  ) {}

  canActivate(
    context: ExecutionContext,
  ): boolean | Promise<boolean> | Observable<boolean> {
    const jwt = context.switchToHttp().getRequest().cookies?.Authentication;
    if (!jwt) {
      throw new UnauthorizedException('No authentication token provided');
    }
    const requiredRoles = this.reflector.get<string[]>(
      'roles',
      context.getHandler(),
    );

    return this.authClient
      .send<UserDto>('authenticate', {
        Authentication: jwt,
      })
      .pipe(
        tap((response) => {
          if (requiredRoles) {
            requiredRoles.forEach((role) => role.toLowerCase());
            if (
              !response.roles?.some((role: string) =>
                requiredRoles.includes(role.toLowerCase()),
              )
            ) {
              console.warn(
                `User ${response.email} does not have required roles: ${requiredRoles.join(
                  ', ',
                )}`,
              );
              throw new UnauthorizedException('Insufficient permissions');
            }
          }
          const request = context.switchToHttp().getRequest();
          request.user = response;
        }),

        map((response) => !!response),
        catchError(() => of(false)),
      );
  }
}
