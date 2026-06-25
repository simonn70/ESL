// Quick admin registration script
// Start the app locally, then run this once with: node scripts/register-admin.js

const registerAdmin = async () => {
  const email = 'admin@stempass.io';
  const password = 'StemPass2026!';

  try {
    const response = await fetch('http://localhost:3000/api/admin/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'StemPass Super Admin',
        email,
        password,
        superAdminKey: 'ELEVEN-ROSES-SUPER-ADMIN-KEY-2026-SECURE',
        role: 'super_admin',
      }),
    });

    const data = await response.json();

    if (response.ok) {
      console.log('Admin registered successfully:', data.admin);
      console.log('Login credentials:');
      console.log(`  Email: ${email}`);
      console.log(`  Password: ${password}`);
      console.log('Go to: http://localhost:3000/admin/login');
    } else {
      console.error('Registration failed:', data.error);
    }
  } catch (error) {
    console.error('Network error:', error);
  }
};

registerAdmin();
