import bcrypt from 'bcrypt';
import mysql from 'mysql2/promise';

const DATABASE_URL = process.env.DATABASE_URL;

async function createSupervisor() {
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

    // Insert user
    const [userResult] = await connection.execute(
      'INSERT INTO users (name, email, role, loginMethod) VALUES (?, ?, ?, ?)',
      ['Supervisor', 'supervisor@example.com', 'supervisor', 'username']
    );
    
    const userId = userResult.insertId;
    console.log('✅ User created with ID:', userId);

    // Insert auth record
    await connection.execute(
      'INSERT INTO auth (userId, username, passwordHash) VALUES (?, ?, ?)',
      [userId, 'supervisor', passwordHash]
    );

    console.log('✅ Auth record created');
    console.log('✅ Supervisor user created successfully!');
    console.log('Username: supervisor');
    console.log('Password: 123456');

    await connection.end();
  } catch (error) {
    console.error('❌ Error:', error.message);
    process.exit(1);
  }
}

createSupervisor();
