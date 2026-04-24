const request = require('supertest');
const { app, sequelize, Usuario } = require('./index');
const fs = require('fs');
const path = require('path');

async function reproduce() {
  console.log('--- Reproduction Script Started ---');

  // Setup in-memory DB
  process.env.NODE_ENV = 'test';
  await sequelize.sync({ force: true });

  // Create a regular (non-admin) user
  const user = await Usuario.create({
      name: 'Regular User',
      email: 'user@example.com',
      password: 'password',
      isAdmin: false,
      isActive: true
  });

  const uploadsDir = path.join(__dirname, 'uploads');
  if (!fs.existsSync(uploadsDir)){
      fs.mkdirSync(uploadsDir);
  }
  const filesBefore = fs.readdirSync(uploadsDir);
  console.log('Files in uploads/ before:', filesBefore.length);

  // Attempt to upload as a regular user
  console.log(`Sending unauthorized POST /productos request as User ${user.id}...`);
  try {
    const response = await request(app)
        .post('/productos')
        .set('X-User-ID', user.id.toString())
        .field('name', 'Hacker Product')
        .field('price', '99.99')
        .attach('images', Buffer.from('fake image content'), 'hacker.jpg');

    console.log('Response Status:', response.status);
    console.log('Response Body:', response.body);
  } catch (err) {
    console.log('Request failed as expected:', err.message);
  }

  const filesAfter = fs.readdirSync(uploadsDir);
  console.log('Files in uploads/ after:', filesAfter.length);

  const newFiles = filesAfter.filter(f => !filesBefore.includes(f));

  if (newFiles.length > 0) {
    console.log('❌ VULNERABILITY CONFIRMED: Unauthorized request saved files to disk:', newFiles);
    // Cleanup the uploaded file
    newFiles.forEach(f => fs.unlinkSync(path.join(uploadsDir, f)));
  } else {
    console.log('✅ Vulnerability not detected: No new files saved.');
  }

  await sequelize.close();
  console.log('--- Reproduction Script Finished ---');
}

reproduce().catch(err => {
  console.error('Error in reproduction script:', err);
  process.exit(1);
});
