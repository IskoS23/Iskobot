import 'dotenv/config';

/** @type {import('drizzle-kit').Config} */
export default {
  schema: './src/database/schema.js',
  out: './src/database/migrations',
  dialect: 'sqlite',
  dbCredentials: {
    url: process.env.DATABASE_PATH || './database/isko-bot.sqlite',
  },
};
