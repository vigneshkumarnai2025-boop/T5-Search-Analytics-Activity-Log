import mongoose from 'mongoose';
import { connectDB } from '../config/db.js';
import { env } from '../config/env.js';
import Mentor from '../models/Mentor.js';

const SAMPLE_MENTORS = [
  {
    name: 'Priya Menon',
    email: 'priya.menon@megthiran.edu',
    domain: 'Web Development',
    title: 'Senior Full-Stack Engineer',
    company: 'Megthiran Labs',
    bio: 'Leads MERN architecture reviews, REST API design, and deployment readiness.',
    linkedinUrl: 'https://linkedin.com/in/priya-menon-example',
    maxInterns: 6,
    isActive: true,
  },
  {
    name: 'Karthik Sundaram',
    email: 'karthik.s@megthiran.edu',
    domain: 'Data Science & AI',
    title: 'Lead ML Engineer',
    company: 'Megthiran Labs',
    bio: 'Mentors interns in Python pipelines, EDA, and production ML workflows.',
    linkedinUrl: 'https://linkedin.com/in/karthik-s-example',
    maxInterns: 5,
    isActive: true,
  },
  {
    name: 'Ananya Rao',
    email: 'ananya.rao@megthiran.edu',
    domain: 'UI/UX Design',
    title: 'Staff Product Designer',
    company: 'Megthiran Studio',
    bio: 'Guides design systems, usability testing, and Figma prototyping.',
    linkedinUrl: 'https://linkedin.com/in/ananya-rao-example',
    maxInterns: 5,
    isActive: true,
  },
  {
    name: 'Vikram Deshmukh',
    email: 'vikram.d@megthiran.edu',
    domain: 'Cloud & DevOps',
    title: 'Principal Cloud Architect',
    company: 'Megthiran Infra',
    bio: 'Focuses on CI/CD pipelines, Docker containers, and cloud observability.',
    linkedinUrl: 'https://linkedin.com/in/vikram-d-example',
    maxInterns: 4,
    isActive: true,
  },
  {
    name: 'Meera Krishnan',
    email: 'meera.k@megthiran.edu',
    domain: 'Cybersecurity',
    title: 'Security Engineering Lead',
    company: 'Megthiran Sec',
    bio: 'Mentors on OWASP hardening, auth security, and incident fundamentals.',
    linkedinUrl: 'https://linkedin.com/in/meera-k-example',
    maxInterns: 4,
    isActive: true,
  },
  {
    name: 'Rohan Kulkarni',
    email: 'rohan.k@megthiran.edu',
    domain: 'Mobile Development',
    title: 'Senior Mobile Engineer',
    company: 'Megthiran Labs',
    bio: 'Specializes in React Native, Expo, performance tuning, and offline sync.',
    linkedinUrl: 'https://linkedin.com/in/rohan-k-example',
    maxInterns: 5,
    isActive: true,
  },
];

async function seedMentors() {
  if (!env.mongoUri) {
    throw new Error('MONGO_URI is required in server/.env');
  }

  await connectDB();

  let created = 0;
  let skipped = 0;

  for (const data of SAMPLE_MENTORS) {
    const existing = await Mentor.findOne({ email: data.email });
    if (existing) {
      skipped += 1;
      continue;
    }
    await Mentor.create(data);
    created += 1;
  }

  console.log(`Mentor seed complete: ${created} created, ${skipped} already existed.`);
}

seedMentors()
  .catch((err) => {
    console.error('Seed mentors failed:', err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
