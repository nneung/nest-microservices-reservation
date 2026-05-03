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
import { Reflector } from '@nestjs/core';
import { User } from '../models';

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
      return false;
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
            requiredRoles.forEach((role) => role.toLowerCase());
            for (const role of requiredRoles) {
              if (
                !response.roles?.map((r) => r.name.toLowerCase()).includes(role)
              ) {
                throw new UnauthorizedException(
                  'User does not have the required role',
                );
              }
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
