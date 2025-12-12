const bcrypt = require('bcryptjs');

const email = process.argv[2];
const newPassword = process.argv[3];

if (!email || !newPassword) {
  console.log('Usage: node reset-password.js <email> <newpassword>');
  console.log('Example: node reset-password.js juju.zivkovic@gmail.com newpassword123!');
  process.exit(1);
}

bcrypt.hash(newPassword, 12).then(hash => {
  console.log('\n✅ Password hash generated!\n');
  console.log('Run this SQL command in MySQL:\n');
  console.log(`UPDATE users SET password_hash = '${hash}' WHERE email = '${email}';`);
  console.log(`\nUser ${email} can now login with password: ${newPassword}\n`);
}).catch(error => {
  console.error('Error generating password hash:', error);
  process.exit(1);
});



