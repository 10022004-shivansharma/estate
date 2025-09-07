import bcrypt from 'bcryptjs';
import { connectDB } from './db.js';
import User from './models/User.js';
import Lead from './models/Lead.js';
import Customer from './models/Customer.js';
import Task from './models/Task.js';

await connectDB();

await Promise.all([User.deleteMany({}), Lead.deleteMany({}), Customer.deleteMany({}), Task.deleteMany({})]);

const [admin, agent1, agent2] = await User.insertMany([
  { email: 'admin@example.com', name: 'Admin', role: 'admin', password: await bcrypt.hash('Admin@123', 12) },
  { email: 'agent1@example.com', name: 'Agent One', role: 'agent', password: await bcrypt.hash('Agent@123', 12) },
  { email: 'agent2@example.com', name: 'Agent Two', role: 'agent', password: await bcrypt.hash('Agent@123', 12) },
]);

const leadsData = Array.from({ length: 10 }).map((_, i) => ({
  name: `Lead ${i+1}`,
  email: `lead${i+1}@example.com`,
  phone: `+91-99999${1000+i}`,
  status: ['New','In Progress','Closed Won','Closed Lost'][i%4],
  source: ['Web','Referral','Event'][i%3],
  assignedAgent: i%2 ? agent1._id : agent2._id,
}));
const leads = await Lead.insertMany(leadsData);

const customersData = Array.from({ length: 5 }).map((_, i) => ({
  name: `Customer ${i+1}`,
  company: `Company ${i+1}`,
  email: `customer${i+1}@example.com`,
  phone: `+91-88888${2000+i}`,
  owner: i%2 ? agent1._id : agent2._id,
  tags: ['priority']
}));
await Customer.insertMany(customersData);

await Task.insertMany([
  { title: 'Follow up call', dueDate: new Date(Date.now()+86400000), status: 'Open', priority: 'High', relatedType: 'Lead', relatedId: leads[0]._id, owner: agent1._id },
  { title: 'Demo meeting', dueDate: new Date(Date.now()-86400000), status: 'In Progress', priority: 'Medium', relatedType: 'Customer', relatedId: leads[1]._id, owner: agent2._id },
]);

console.log('✅ Seed complete');
process.exit(0);
