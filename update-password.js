import bcrypt from 'bcrypt';
import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

async function updatePassword() {
  try {
    // Parse DATABASE_URL
    const url = new URL(DATABASE_URL);
    const connection = await mysql.createConnection({
      host: url.hostname,
      user: url.username,
      password: url.password,
      database: url.pathname.slice(1),
      port: parseInt(url.port || '3306'),
      ssl: {
        rejectUnauthorized: true,
      },
    });

    console.log('✅ Connected to database');

    // Hash password
    const passwordHash = await bcrypt.hash('123456', 10);
    console.log('✅ Password hashed');

    // Update auth record
    const [result] = await connection.execute(
      'UPDATE auth SET passwordHash = ? WHERE username = ?',
      [passwordHash, 'supervisor']
    );

    console.log('✅ Password updated');
    console.log('✅ Supervisor password reset successfully!');
    console.log('Username: supervisor');
    console.log('Password: 123456');

    await connection.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

updatePassword();
