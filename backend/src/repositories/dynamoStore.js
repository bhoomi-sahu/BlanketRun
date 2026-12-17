import { DynamoDBClient } from '@aws-sdk/client-dynamodb';
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  ScanCommand,
} from '@aws-sdk/lib-dynamodb';
import { env } from '../config/env.js';

function createDocClient() {
  const clientConfig = { region: env.awsRegion };
  if (env.dynamoEndpoint) {
    clientConfig.endpoint = env.dynamoEndpoint;
  }
  const client = new DynamoDBClient(clientConfig);
  return DynamoDBDocumentClient.from(client, {
    marshallOptions: { removeUndefinedValues: true },
  });
}

let docClient = null;
function db() {
  if (!docClient) docClient = createDocClient();
  return docClient;
}

export const dynamoStore = {
  mode: env.dynamoEndpoint ? 'dynamodb-local' : 'aws-dynamodb',

  async getUserById(userId) {
    const res = await db().send(
      new GetCommand({ TableName: env.tables.users, Key: { userId } })
    );
    return res.Item || null;
  },

  async getUserByEmail(email) {
    const res = await db().send(
      new QueryCommand({
        TableName: env.tables.users,
        IndexName: 'email-index',
        KeyConditionExpression: 'email = :email',
        ExpressionAttributeValues: { ':email': email.trim().toLowerCase() },
        Limit: 1,
      })
    );
    return res.Items?.[0] || null;
  },

  async putUser(user) {
    await db().send(new PutCommand({ TableName: env.tables.users, Item: user }));
    return user;
  },

  async listUsers() {
    const res = await db().send(new ScanCommand({ TableName: env.tables.users }));
    return res.Items || [];
  },

  async getNgoById(ngoId) {
    const res = await db().send(
      new GetCommand({ TableName: env.tables.ngos, Key: { ngoId } })
    );
    return res.Item || null;
  },

  async getNgoByUserId(userId) {
    const res = await db().send(
      new QueryCommand({
        TableName: env.tables.ngos,
        IndexName: 'userId-index',
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: { ':userId': userId },
        Limit: 1,
      })
    );
    return res.Items?.[0] || null;
  },

  async putNgo(ngo) {
    await db().send(new PutCommand({ TableName: env.tables.ngos, Item: ngo }));
    return ngo;
  },

  async listNgos() {
    const res = await db().send(new ScanCommand({ TableName: env.tables.ngos }));
    return res.Items || [];
  },

  async getDonationById(donationId) {
    const res = await db().send(
      new GetCommand({ TableName: env.tables.donations, Key: { donationId } })
    );
    return res.Item || null;
  },

  async putDonation(donation) {
    await db().send(new PutCommand({ TableName: env.tables.donations, Item: donation }));
    return donation;
  },

  async listDonations() {
    const res = await db().send(new ScanCommand({ TableName: env.tables.donations }));
    return (res.Items || []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async listDonationsByDonor(donorId) {
    const res = await db().send(
      new QueryCommand({
        TableName: env.tables.donations,
        IndexName: 'donorId-index',
        KeyConditionExpression: 'donorId = :donorId',
        ExpressionAttributeValues: { ':donorId': donorId },
      })
    );
    return (res.Items || []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getNgoRequestById(requestId) {
    const res = await db().send(
      new GetCommand({ TableName: env.tables.ngoRequests, Key: { requestId } })
    );
    return res.Item || null;
  },

  async putNgoRequest(reqItem) {
    await db().send(new PutCommand({ TableName: env.tables.ngoRequests, Item: reqItem }));
    return reqItem;
  },

  async listNgoRequests() {
    const res = await db().send(new ScanCommand({ TableName: env.tables.ngoRequests }));
    return (res.Items || []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async getVolunteerTaskById(taskId) {
    const res = await db().send(
      new GetCommand({ TableName: env.tables.volunteerTasks, Key: { taskId } })
    );
    return res.Item || null;
  },

  async getVolunteerTaskByDonationId(donationId) {
    const res = await db().send(
      new QueryCommand({
        TableName: env.tables.volunteerTasks,
        IndexName: 'donationId-index',
        KeyConditionExpression: 'donationId = :donationId',
        ExpressionAttributeValues: { ':donationId': donationId },
        Limit: 1,
      })
    );
    return res.Items?.[0] || null;
  },

  async putVolunteerTask(task) {
    await db().send(new PutCommand({ TableName: env.tables.volunteerTasks, Item: task }));
    return task;
  },

  async listVolunteerTasks() {
    const res = await db().send(new ScanCommand({ TableName: env.tables.volunteerTasks }));
    return res.Items || [];
  },

  async putActivity(activity) {
    await db().send(new PutCommand({ TableName: env.tables.donationActivity, Item: activity }));
    return activity;
  },

  async listActivitiesByDonation(donationId) {
    const res = await db().send(
      new QueryCommand({
        TableName: env.tables.donationActivity,
        IndexName: 'donationId-index',
        KeyConditionExpression: 'donationId = :donationId',
        ExpressionAttributeValues: { ':donationId': donationId },
      })
    );
    return (res.Items || []).sort((a, b) => a.timestamp.localeCompare(b.timestamp));
  },

  async putNotification(notification) {
    await db().send(new PutCommand({ TableName: env.tables.notifications, Item: notification }));
    return notification;
  },

  async listNotificationsByUser(userId) {
    const res = await db().send(
      new QueryCommand({
        TableName: env.tables.notifications,
        IndexName: 'userId-index',
        KeyConditionExpression: 'userId = :userId',
        ExpressionAttributeValues: { ':userId': userId },
      })
    );
    return (res.Items || []).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  },

  async markAllNotificationsRead(userId) {
    const items = await this.listNotificationsByUser(userId);
    for (const item of items) {
      if (!item.isRead) {
        await this.putNotification({ ...item, isRead: true });
      }
    }
  },

  async putContactInquiry(inquiry) {
    await db().send(
      new PutCommand({ TableName: env.tables.contactInquiries, Item: inquiry })
    );
    return inquiry;
  },
};
