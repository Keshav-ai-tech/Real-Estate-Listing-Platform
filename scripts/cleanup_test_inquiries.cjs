const mongoose = require('mongoose');
const Inquiry = require('../server/models/Inquiry');
const connectDB = require('../server/config/db');

async function cleanup() {
  try {
    await connectDB();
    console.log('Connected to MongoDB Atlas...');
    
    // Find all test inquiries matching penetration test signatures
    const testFilter = {
      $or: [
        { email: 'xss@test.com' },
        { email: 'breaker@test.com' },
        { name: /<script|&lt;script/i },
        { message: /XSS_PWNED|alert\(/i }
      ]
    };

    const count = await Inquiry.countDocuments(testFilter);
    console.log(`Found ${count} penetration test inquiry records to clean up.`);

    if (count > 0) {
      const result = await Inquiry.deleteMany(testFilter);
      console.log(`Successfully deleted ${result.deletedCount} test inquiry records.`);
    } else {
      console.log('No test inquiry records found.');
    }

    const remaining = await Inquiry.countDocuments();
    console.log(`Remaining valid inquiries in database: ${remaining}`);

    await mongoose.connection.close();
    console.log('Database connection closed cleanly.');
  } catch (err) {
    console.error('Error cleaning up test inquiries:', err.message);
    process.exit(1);
  }
}

cleanup();

