// Quick admin registration script
// Start the app locally, then run this once with: node scripts/register-admin.js

const registerAdmin = async () => {
  const email = process.env.BOOTSTRAP_ADMIN_EMAIL;
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD;
  if (!email || !password || !process.env.SUPER_ADMIN_KEY) throw new Error('BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_PASSWORD, and SUPER_ADMIN_KEY are required');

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
        superAdminKey: process.env.SUPER_ADMIN_KEY,
        role: 'super_admin',
      }),
    });

    const data = await response.json();

    if (response.ok) {
      console.log('Admin registered successfully:', data.admin);
      console.log('Login credentials:');
      console.log(`  Email: ${email}`);
      console.log('  Password: supplied through BOOTSTRAP_ADMIN_PASSWORD');
      console.log('Go to: http://localhost:3000/admin/login');
    } else {
      console.error('Registration failed:', data.error);
    }
  } catch (error) {
    console.error('Network error:', error);
  }
};

registerAdmin();
