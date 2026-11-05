import { connectDB } from './src/config/db.js';
import { User } from './src/models/User.js';

try {
  await connectDB();
  const users = await User.find({}).lean();
  users.forEach(u => {
    console.log(JSON.stringify({
      _id: u._id,
      name: u.name,
      email: u.email,
      authProvider: u.authProvider,
      googleId: u.googleId || null,
      hasPassword: !!u.password,
      passwordLength: u.password ? u.password.length : 0,
      role: u.role,
      avatar: u.avatar ? u.avatar.substring(0, 80) : null,
      isEmailVerified: u.isEmailVerified,
      createdAt: u.createdAt,
    }, null, 2));
  });
  console.log(`\nTotal users: ${users.length}`);
  process.exit(0);
} catch (e) {
  console.error('Error:', e.message);
  process.exit(1);
}

