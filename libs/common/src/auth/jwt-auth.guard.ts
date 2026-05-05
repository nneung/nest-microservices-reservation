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
import { User } from '../interfaces';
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
      .send<User>('authenticate', {
        Authentication: jwt,
      })
      .pipe(
        tap((response) => {
          if (requiredRoles) {
            const normalizedRequiredRoles = requiredRoles.map((role) =>
              role.toLowerCase(),
            );
            const responseRoles = (response.roles as any[]).map((ur) => ({
              name: ur.role.name.toLowerCase(),
            }));
            if (
              !responseRoles.some((role) =>
                normalizedRequiredRoles.includes(role.name),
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
