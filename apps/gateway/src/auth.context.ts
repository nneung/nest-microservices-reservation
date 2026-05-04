import { AUTH_SERVICE, UserDto } from '@app/common';
import { ClientProxy } from '@nestjs/microservices';
import { app } from './app';
import { lastValueFrom } from 'rxjs';

type GatewayRequest = {
  headers?: { authentication?: string };
  cookies?: { Authentication?: string };
};

export const authContext = async ({
  req,
}: {
  req: GatewayRequest;
}): Promise<{ user?: UserDto }> => {
  try {
    const authentication =
      req.headers?.authentication ?? req.cookies?.Authentication ?? null;

    if (!authentication) {
      return {};
    }

    const authClient = app.get<ClientProxy>(AUTH_SERVICE);
    const user: UserDto = await lastValueFrom(
      authClient.send('authenticate', {
        Authentication: authentication,
      }),
    );

    return { user };
  } catch {
    return {};
  }
};
