import { createUser } from './server/auth-service.ts';

async function main() {
  try {
    const result = await createUser(
      'supervisor',
      '123456',
      'Supervisor',
      'supervisor@example.com',
      'supervisor'
    );
    console.log('✅ Usuario supervisor creado:', result);
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

main();
