import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { KnowledgeBase } from '../models/KnowledgeBase.js';
import { Campaign } from '../models/Campaign.js';
import { ComplianceScan } from '../models/ComplianceScan.js';
import { AuditLog } from '../models/AuditLog.js';
import { Notification } from '../models/Notification.js';

export const ensureBaselineSeeded = async () => {
  try {
    const userCount = await User.countDocuments();
    if (userCount > 0) {
      console.log(`[AutoSeed] Database already has ${userCount} users. Preserving existing records.`);
      return;
    }

    console.log('[AutoSeed] Database is empty. Seeding baseline users and data...');
    const passwordHash = await bcrypt.hash('password123', 10);

    const users = [
      {
        _id: new mongoose.Types.ObjectId('674011111111111111111101'),
        name: 'Shreya Kotalwar',
        email: 'admin@technova.io',
        password: passwordHash,
        role: 'Admin',
        title: 'Brand Governance Lead & Team Lead',
        organization: 'TechNova Global (Demo Workspace)',
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('674011111111111111111102'),
        name: 'Dhanashri Dilip Bhakare',
        email: 'reviewer@technova.io',
        password: passwordHash,
        role: 'Reviewer',
        title: 'Senior Brand Compliance Reviewer',
        organization: 'TechNova Global (Demo Workspace)',
        avatar: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=150',
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('674011111111111111111103'),
        name: 'Pooja Kankhar',
        email: 'creator@technova.io',
        password: passwordHash,
        role: 'Creator',
        title: 'Creative Campaign Director & AI Engineer',
        organization: 'TechNova Global (Demo Workspace)',
        avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
        isActive: true,
      },
      {
        _id: new mongoose.Types.ObjectId('674011111111111111111104'),
        name: 'Dr. Evelyn Reed',
        email: 'manager@technova.io',
        password: passwordHash,
        role: 'Manager',
        title: 'Chief Brand Governance Manager & Legal Signatory',
        organization: 'TechNova Global (Demo Workspace)',
        avatar: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150',
        isActive: true,
      }
    ];

    for (const u of users) {
      await User.findOneAndUpdate({ email: u.email }, { $set: u }, { upsert: true });
    }

    console.log('[AutoSeed] Baseline seeding complete.');
  } catch (err) {
    console.error('[AutoSeed Error]:', err.message);
  }
};
