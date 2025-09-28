import { registerAs } from '@nestjs/config';

export default registerAs('database', () => {
  const uri = process.env.DATABASE_URL || 'mongodb://localhost:27017/ecommerce';
  console.log('🔧 Database Config - DATABASE_URL from env:', process.env.DATABASE_URL);
  console.log('🔧 Database Config - Final URI:', uri);
  return { uri };
});
