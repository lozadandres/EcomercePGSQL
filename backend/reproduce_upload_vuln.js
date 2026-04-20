const request = require('supertest');
const { app, sequelize } = require('./index');
const fs = require('fs');
const path = require('path');

async function run() {
  try {
    // Set up test environment
    process.env.NODE_ENV = 'test';
    await sequelize.sync({ force: true });

    const uploadsDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadsDir)) {
      fs.mkdirSync(uploadsDir);
    }

    // Clean uploads directory before test
    const initialFiles = fs.readdirSync(uploadsDir);
    for (const file of initialFiles) {
      if (file !== '.gitkeep') {
        fs.unlinkSync(path.join(uploadsDir, file));
      }
    }

    console.log('Attempting unauthorized upload to /productos...');

    // Try to upload without X-User-ID
    const response = await request(app)
      .post('/productos')
      .attach('images', Buffer.from('fake image content'), 'test.jpg');

    console.log('Response status:', response.status);
    console.log('Response body:', response.body);

    // Check if file exists in uploads/
    const files = fs.readdirSync(uploadsDir).filter(f => f !== '.gitkeep');
    console.log('Files in uploads/ after request:', files);

    if (files.length > 0) {
      console.log('VULNERABILITY CONFIRMED: File uploaded despite unauthorized request (401/403).');
    } else {
      console.log('SUCCESS: No files were uploaded during unauthorized request.');
    }
  } catch (error) {
    console.error('Error during reproduction:', error);
  } finally {
    await sequelize.close();
  }
}

run();
