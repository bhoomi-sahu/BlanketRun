import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 4000),
  dataProvider: process.env.DATA_PROVIDER || 'local', // 'local' | 'dynamodb'
  awsRegion: process.env.AWS_REGION || 'us-east-1',
  dynamoEndpoint: process.env.DYNAMODB_ENDPOINT || '',
  s3Bucket: process.env.S3_BUCKET || '',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'blanketrun-local-dev-only-secret-change-in-env'),
  jwtExpiresInSeconds: Number(process.env.JWT_EXPIRES_IN_SECONDS || 60 * 60 * 24 * 7),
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

if (!env.jwtSecret) {
  throw new Error('JWT_SECRET environment variable must be configured in production.');
}
