// Creates the Ghostfolio admin from GHOSTFOLIO_ADMIN_TOKEN before the API serves
// (STANDARD 8.37) and closes public sign-up on a fresh install.
// The token is never logged. Ghostfolio stores HMAC-SHA512(salt, token), the
// same as its own createAccessToken().
const { createHmac, randomBytes } = require('node:crypto');
const { PrismaClient } = require('@prisma/client');
const { PrismaPg } = require('@prisma/adapter-pg');

const log = (m) => console.log(`railway-bootstrap: ${m}`);
const VERSION_KEY = 'RAILWAY_ADMIN_TOKEN_VERSION';

async function main() {
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  const salt = process.env.ACCESS_TOKEN_SALT || '';
  let token = process.env.GHOSTFOLIO_ADMIN_TOKEN || '';
  const version = String(process.env.GHOSTFOLIO_ADMIN_TOKEN_VERSION || '1');
  const valid = token.length >= 16 && token.length <= 256;
  if (!valid) {
    log('WARNING: GHOSTFOLIO_ADMIN_TOKEN must be 16-256 characters; it was not applied.');
    log('Set a valid token and raise GHOSTFOLIO_ADMIN_TOKEN_VERSION by 1 to apply it.');
  }
  if (!salt) {
    log('ACCESS_TOKEN_SALT is empty; Ghostfolio cannot verify tokens.');
  }
  const hash = (t) => createHmac('sha512', salt).update(t).digest('hex');

  try {
    const admin = await prisma.user.findFirst({ where: { role: 'ADMIN' }, orderBy: { createdAt: 'asc' } });
    if (!admin) {
      if (!valid) {
        token = randomBytes(32).toString('hex'); // locked: nobody knows it
        log('the admin gets a random token nobody knows until the variable is fixed');
      }
      const currency = process.env.GHOSTFOLIO_BASE_CURRENCY || 'USD';
      await prisma.user.create({
        data: {
          role: 'ADMIN',
          provider: 'ANONYMOUS',
          accessToken: hash(token),
          accounts: { create: { currency, name: 'My Account' } },
          settings: { create: { settings: { currency } } }
        }
      });
      const signup = (process.env.GHOSTFOLIO_USER_SIGNUP || 'false').toLowerCase() === 'true';
      await prisma.property.upsert({
        create: { key: 'IS_USER_SIGNUP_ENABLED', value: JSON.stringify(signup) },
        update: { value: JSON.stringify(signup) },
        where: { key: 'IS_USER_SIGNUP_ENABLED' }
      });
      await prisma.property.upsert({
        create: { key: VERSION_KEY, value: version }, update: { value: version }, where: { key: VERSION_KEY }
      });
      log(`admin created; public sign-up ${signup ? 'enabled' : 'disabled'}`);
    } else if (valid) {
      const stored = await prisma.property.findUnique({ where: { key: VERSION_KEY } });
      if (!stored || stored.value !== version) {
        await prisma.user.update({ where: { id: admin.id }, data: { accessToken: hash(token) } });
        await prisma.property.upsert({
          create: { key: VERSION_KEY, value: version }, update: { value: version }, where: { key: VERSION_KEY }
        });
        log(`admin token re-applied (version ${version})`);
      } else {
        log('admin exists; token unchanged');
      }
    }
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(`railway-bootstrap: failed: ${err.message}`);
  process.exit(1);
});
