const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Customer = require('./models/Customer');
const User = require('./models/User');

dotenv.config();

const customers = [
  { name: 'Ahmed Khan', email: 'ahmed.khan@techpk.com', phone: '0300-1234567', company: 'TechPK Solutions', address: 'Blue Area, Islamabad', status: 'Active', services: ['Web Development', 'SEO'], totalBilled: 85000 },
  { name: 'Sara Malik', email: 'sara.malik@digitaledge.pk', phone: '0321-9876543', company: 'Digital Edge', address: 'DHA Phase 2, Lahore', status: 'Active', services: ['App Development', 'UI/UX'], totalBilled: 120000 },
  { name: 'Usman Ali', email: 'usman@nexsolutions.pk', phone: '0333-4567890', company: 'Nex Solutions', address: 'Clifton, Karachi', status: 'Lead', services: ['Cloud Services'], totalBilled: 0 },
  { name: 'Fatima Zahra', email: 'fatima@mediahouse.pk', phone: '0311-2345678', company: 'Media House', address: 'Gulberg, Lahore', status: 'Active', services: ['Content Marketing', 'Social Media'], totalBilled: 45000 },
  { name: 'Bilal Chaudhry', email: 'bilal.c@smartech.io', phone: '0345-6789012', company: 'SmarTech IO', address: 'E-11, Islamabad', status: 'Inactive', services: ['IT Consulting'], totalBilled: 30000 },
  { name: 'Zara Hussain', email: 'zara.h@creativelab.pk', phone: '0312-8901234', company: 'Creative Lab', address: 'F-7, Islamabad', status: 'Lead', services: ['Branding', 'Graphic Design'], totalBilled: 0 },
  { name: 'Kamran Iqbal', email: 'kamran@databridge.pk', phone: '0323-3456789', company: 'DataBridge Analytics', address: 'Gulshan-e-Iqbal, Karachi', status: 'Active', services: ['Data Analytics', 'BI Dashboards'], totalBilled: 200000 },
  { name: 'Nadia Siddiqui', email: 'nadia.s@ecomplus.pk', phone: '0335-5678901', company: 'EcomPlus', address: 'PECHS, Karachi', status: 'Active', services: ['E-Commerce', 'SEO'], totalBilled: 95000 },
  { name: 'Tariq Mehmood', email: 'tariq.m@cloudsync.pk', phone: '0302-7890123', company: 'CloudSync', address: 'Garden Town, Lahore', status: 'Lead', services: ['Cloud Migration'], totalBilled: 0 },
  { name: 'Hira Baig', email: 'hira.baig@webcraft.pk', phone: '0344-9012345', company: 'WebCraft Studio', address: 'Bahria Town, Rawalpindi', status: 'Active', services: ['Website Design', 'Maintenance'], totalBilled: 60000 },
  { name: 'Imran Butt', email: 'imran.b@innotech.pk', phone: '0316-1234567', company: 'InnoTech Labs', address: 'Cantt, Peshawar', status: 'Inactive', services: ['Software Development'], totalBilled: 15000 },
  { name: 'Sana Rao', email: 'sana.rao@pixelcraft.pk', phone: '0328-2345678', company: 'PixelCraft', address: 'DHA, Karachi', status: 'Active', services: ['UI/UX Design', 'Mobile Apps'], totalBilled: 175000 },
  { name: 'Asad Raza', email: 'asad.raza@fintech360.pk', phone: '0337-3456789', company: 'FinTech360', address: 'I-8, Islamabad', status: 'Lead', services: ['FinTech Consulting'], totalBilled: 0 },
  { name: 'Mariam Khalid', email: 'mariam.k@healthtech.pk', phone: '0309-4567890', company: 'HealthTech PK', address: 'Wapda Town, Lahore', status: 'Active', services: ['Healthcare Software', 'Telemedicine'], totalBilled: 320000 },
  { name: 'Faisal Nasir', email: 'faisal.n@logixpro.pk', phone: '0341-5678901', company: 'LogixPro Systems', address: 'Saddar, Rawalpindi', status: 'Active', services: ['ERP Systems', 'IT Support'], totalBilled: 250000 },
  { name: 'Amna Sheikh', email: 'amna.s@digitalbloom.pk', phone: '0322-6789012', company: 'Digital Bloom', address: 'Model Town, Lahore', status: 'Lead', services: ['Digital Marketing'], totalBilled: 0 },
];

async function seed() {
  try {
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/crm_db';
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Create default admin user
    await User.deleteMany({});
    const user = await User.create({
      name: 'Admin User',
      email: 'admin@crm.com',
      password: 'admin123',
    });
    console.log('✅ Admin user created: admin@crm.com / admin123');

    // Seed customers
    await Customer.deleteMany({});
    const seeded = await Customer.insertMany(
      customers.map((c) => ({ ...c, createdBy: user._id }))
    );
    console.log(`✅ ${seeded.length} customers seeded successfully`);

    console.log('\n🎉 Database seeded! You can now login with:');
    console.log('   Email: admin@crm.com');
    console.log('   Password: admin123');

    process.exit(0);
  } catch (err) {
    console.error('❌ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
