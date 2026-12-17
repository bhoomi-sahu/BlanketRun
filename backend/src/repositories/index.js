import { env } from '../config/env.js';
import { localStore } from './localStore.js';
import { dynamoStore } from './dynamoStore.js';

export const repo =
  env.dataProvider === 'dynamodb' || Boolean(env.dynamoEndpoint)
    ? dynamoStore
    : localStore;
