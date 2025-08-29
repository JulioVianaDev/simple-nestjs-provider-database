import { UserEntity } from '@/common/entities/user.entity';
import { Provider } from '@nestjs/common';
import { DataSource } from 'typeorm';

import { DATABASE_TOKEN } from './tokens/database-token';
import { WalletEntity } from '@/common/entities/wallet.entity';

export const databaseProviders: Provider[] = [
  {
    provide: DATABASE_TOKEN,
    useFactory: async () => {
      const host = process.env.POSTGRES_HOST;
      const port = Number(process.env.POSTGRES_PORT) || 5432;
      const username = process.env.POSTGRES_USER;
      const password = process.env.POSTGRES_PASSWORD;
      const database = process.env.POSTGRES_DB;

      const dataSource = new DataSource({
        type: 'postgres',
        host,
        port,
        username,
        password,
        database,
        entities: [UserEntity, WalletEntity],
        synchronize: true,
        logging: true,
      });

      return dataSource.initialize();
    },
  },
];
