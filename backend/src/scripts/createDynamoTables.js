import { CreateTableCommand, ListTablesCommand, DynamoDBClient } from '@aws-sdk/client-dynamodb';
import { env } from '../config/env.js';

const endpoint = env.dynamoEndpoint || 'http://localhost:8000';
const client = new DynamoDBClient({
  region: env.awsRegion,
  endpoint,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID || 'local',
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY || 'local',
  },
});

const tableDefinitions = [
  {
    TableName: env.tables.users,
    AttributeDefinitions: [
      { AttributeName: 'userId', AttributeType: 'S' },
      { AttributeName: 'email', AttributeType: 'S' },
    ],
    KeySchema: [{ AttributeName: 'userId', KeyType: 'HASH' }],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'email-index',
        KeySchema: [{ AttributeName: 'email', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
    BillingMode: 'PAY_PER_REQUEST',
  },
  {
    TableName: env.tables.ngos,
    AttributeDefinitions: [
      { AttributeName: 'ngoId', AttributeType: 'S' },
      { AttributeName: 'userId', AttributeType: 'S' },
    ],
    KeySchema: [{ AttributeName: 'ngoId', KeyType: 'HASH' }],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'userId-index',
        KeySchema: [{ AttributeName: 'userId', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
    BillingMode: 'PAY_PER_REQUEST',
  },
  {
    TableName: env.tables.donations,
    AttributeDefinitions: [
      { AttributeName: 'donationId', AttributeType: 'S' },
      { AttributeName: 'donorId', AttributeType: 'S' },
    ],
    KeySchema: [{ AttributeName: 'donationId', KeyType: 'HASH' }],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'donorId-index',
        KeySchema: [{ AttributeName: 'donorId', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
    BillingMode: 'PAY_PER_REQUEST',
  },
  {
    TableName: env.tables.ngoRequests,
    AttributeDefinitions: [{ AttributeName: 'requestId', AttributeType: 'S' }],
    KeySchema: [{ AttributeName: 'requestId', KeyType: 'HASH' }],
    BillingMode: 'PAY_PER_REQUEST',
  },
  {
    TableName: env.tables.volunteerTasks,
    AttributeDefinitions: [
      { AttributeName: 'taskId', AttributeType: 'S' },
      { AttributeName: 'donationId', AttributeType: 'S' },
    ],
    KeySchema: [{ AttributeName: 'taskId', KeyType: 'HASH' }],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'donationId-index',
        KeySchema: [{ AttributeName: 'donationId', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
    BillingMode: 'PAY_PER_REQUEST',
  },
  {
    TableName: env.tables.donationActivity,
    AttributeDefinitions: [
      { AttributeName: 'activityId', AttributeType: 'S' },
      { AttributeName: 'donationId', AttributeType: 'S' },
    ],
    KeySchema: [{ AttributeName: 'activityId', KeyType: 'HASH' }],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'donationId-index',
        KeySchema: [{ AttributeName: 'donationId', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
    BillingMode: 'PAY_PER_REQUEST',
  },
  {
    TableName: env.tables.notifications,
    AttributeDefinitions: [
      { AttributeName: 'notificationId', AttributeType: 'S' },
      { AttributeName: 'userId', AttributeType: 'S' },
    ],
    KeySchema: [{ AttributeName: 'notificationId', KeyType: 'HASH' }],
    GlobalSecondaryIndexes: [
      {
        IndexName: 'userId-index',
        KeySchema: [{ AttributeName: 'userId', KeyType: 'HASH' }],
        Projection: { ProjectionType: 'ALL' },
      },
    ],
    BillingMode: 'PAY_PER_REQUEST',
  },
  {
    TableName: env.tables.contactInquiries,
    AttributeDefinitions: [{ AttributeName: 'inquiryId', AttributeType: 'S' }],
    KeySchema: [{ AttributeName: 'inquiryId', KeyType: 'HASH' }],
    BillingMode: 'PAY_PER_REQUEST',
  },
];

async function run() {
  const existing = await client.send(new ListTablesCommand({}));
  const existingSet = new Set(existing.TableNames || []);

  for (const def of tableDefinitions) {
    if (existingSet.has(def.TableName)) {
      console.log(`[DynamoDB Local] Table exists: ${def.TableName}`);
      continue;
    }
    await client.send(new CreateTableCommand(def));
    console.log(`[DynamoDB Local] Created table: ${def.TableName}`);
  }
}

run().catch((err) => {
  console.error('[DynamoDB Local] Failed to create tables:', err.message);
  process.exit(1);
});
