import {
  CanActivate,
  Injectable,
  ExecutionContext,
  Inject,
  UnauthorizedException,
  OnModuleInit,
} from '@nestjs/common';
import { catchError, map, Observable, of, tap } from 'rxjs';
import { type ClientGrpc } from '@nestjs/microservices';
import { Reflector } from '@nestjs/core';
import { AUTH_SERVICE_NAME, AuthServiceClient } from '../types';
import { AUTH_SERVICE } from '../constants/services';

@Injectable()
export class JwtAuthGuard implements CanActivate, OnModuleInit {
  private authService!: AuthServiceClient;

  constructor(
    @Inject(AUTH_SERVICE) private readonly client: ClientGrpc,
    private readonly reflector: Reflector,
  ) {}

  onModuleInit() {
    this.authService =
      this.client.getService<AuthServiceClient>(AUTH_SERVICE_NAME);
  }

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

    return this.authService
      .authenticate({
        authentication: jwt,
      })
      .pipe(
        tap((response) => {
          if (requiredRoles?.length) {
            const normalizedRequiredRoles = requiredRoles.map((role) =>
              role.toLowerCase(),
            );
            if (
              !response.roles?.some((role: string) =>
                normalizedRequiredRoles.includes(role.toLowerCase()),
              )
            ) {
              console.warn(
                `User ${response.email} does not have required roles: ${normalizedRequiredRoles.join(
                  ', ',
                )}`,
              );
              throw new UnauthorizedException('Insufficient permissions');
            }
          }
          const request = context.switchToHttp().getRequest();
          request.user = {
            ...response,
            _id: response.id,
          };
        }),

        map((response) => !!response),
        catchError(() => of(false)),
      );
  }
}
