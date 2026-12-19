import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const nodeEnv = process.env.NODE_ENV || 'development';
const jwtSecret =
  process.env.JWT_SECRET ||
  (nodeEnv === 'production'
    ? ''
    : 'blanketrun-local-dev-only-secret-change-in-env');
const jwtExpiresInSeconds =
  process.env.JWT_EXPIRES_IN_SECONDS === undefined
    ? 60 * 60 * 24 * 7
    : Number(process.env.JWT_EXPIRES_IN_SECONDS);

export const env = {
  nodeEnv,
  port: Number(process.env.PORT || 4000),
  dataProvider: process.env.DATA_PROVIDER || 'local', // 'local' | 'dynamodb'
  awsRegion: process.env.AWS_REGION || 'us-east-1',
  dynamoEndpoint: process.env.DYNAMODB_ENDPOINT || '',
  s3Bucket: process.env.S3_BUCKET || '',
  jwtSecret,
  jwtExpiresInSeconds,
  allowedOrigin: process.env.ALLOWED_ORIGIN || '*',
  localDataFile:
    process.env.LOCAL_DATA_FILE ||
    path.resolve(__dirname, '../../.local-data/blanketrun-db.json'),
  tables: {
    users: process.env.USERS_TABLE || 'BlanketRunUsers',
    ngos: process.env.NGOS_TABLE || 'BlanketRunNGOs',
    donations: process.env.DONATIONS_TABLE || 'BlanketRunDonations',
    ngoRequests: process.env.NGO_REQUESTS_TABLE || 'BlanketRunNGORequests',
    volunteerTasks: process.env.VOLUNTEER_TASKS_TABLE || 'BlanketRunVolunteerTasks',
    donationActivity: process.env.DONATION_ACTIVITY_TABLE || 'BlanketRunDonationActivity',
    notifications: process.env.NOTIFICATIONS_TABLE || 'BlanketRunNotifications',
    contactInquiries: process.env.CONTACT_INQUIRIES_TABLE || 'BlanketRunContactInquiries',
  },
};

if (nodeEnv === 'production' && !process.env.JWT_SECRET?.trim()) {
  throw new Error('JWT_SECRET environment variable must be configured in production.');
}

if (Buffer.byteLength(env.jwtSecret, 'utf8') < 32) {
  throw new Error('JWT_SECRET must contain at least 32 bytes.');
}

if (!Number.isSafeInteger(env.jwtExpiresInSeconds) || env.jwtExpiresInSeconds <= 0) {
  throw new Error('JWT_EXPIRES_IN_SECONDS must be a positive safe integer.');
}
