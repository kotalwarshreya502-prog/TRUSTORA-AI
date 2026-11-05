import dotenv from 'dotenv';
import { connectDB } from '../config/db.js';
import { seedTechNovaDemo } from '../controllers/demoController.js';

dotenv.config();

const runSeed = async () => {
  console.log('[TRUSTORA Seed Script] Initializing connection...');
  await connectDB();
  
  // Create mock res object
  const mockRes = {
    json: (data) => {
      console.log('✅ Seed Completed Successfully:');
      console.log(JSON.stringify(data, null, 2));
      process.exit(0);
    },
    status: (code) => ({
      json: (err) => {
        console.error('❌ Seed Failed with Status', code, err);
        process.exit(1);
      }
    })
  };

  await seedTechNovaDemo({}, mockRes);
};

runSeed();

