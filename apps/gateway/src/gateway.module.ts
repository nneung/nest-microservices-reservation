import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import Joi from 'joi';
import { AUTH_SERVICE, LoggerModule } from '@app/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloGatewayDriver, ApolloGatewayDriverConfig } from '@nestjs/apollo';
import { IntrospectAndCompose, RemoteGraphQLDataSource } from '@apollo/gateway';
import { ClientsModule } from '@nestjs/microservices';
import { Transport } from '@nestjs/microservices';
import { authContext } from './auth.context';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        HTTP_PORT: Joi.number().default(3004),
        TCP_PORT: Joi.number().default(4004),
        MONGODB_URI: Joi.string().uri().required(),
      }),
    }),
    LoggerModule,
    GraphQLModule.forRootAsync<ApolloGatewayDriverConfig>({
      driver: ApolloGatewayDriver,
      useFactory: (configService: ConfigService) => ({
        server: {
          context: authContext,
        },
        gateway: {
          supergraphSdl: new IntrospectAndCompose({
            subgraphs: [
              {
                name: 'reservations',
                url:
                  configService.get<string>('RESERVATIONS_GRAPHQL_URL') ??
                  'http://reservations:3001/graphql',
              },
              {
                name: 'auth',
                url:
                  configService.get<string>('AUTH_GRAPHQL_URL') ??
                  'http://auth:3000/graphql',
              },
              {
                name: 'payments',
                url:
                  configService.get<string>('PAYMENTS_GRAPHQL_URL') ??
                  'http://payments:3002/graphql',
              },
            ],
            pollIntervalInMs: 5000,
          }),
          buildService({ url }) {
            return new RemoteGraphQLDataSource({
              url,
              willSendRequest({ request, context }) {
                if (context.user) {
                  request?.http?.headers.set(
                    'user',
                    context.user ? JSON.stringify(context.user) : '',
                  );
                }
              },
            });
          },
        },
      }),
      inject: [ConfigService],
    }),
    ClientsModule.registerAsync([
      {
        name: AUTH_SERVICE,
        useFactory: (configService: ConfigService) => ({
          transport: Transport.TCP,
          options: {
            host: configService.get<string>('AUTH_HOST') ?? 'auth',
            port: configService.get<number>('AUTH_PORT') ?? 3002,
          },
        }),
        inject: [ConfigService],
      },
    ]),
  ],
  controllers: [],
  providers: [],
})
export class GatewayModule {}
