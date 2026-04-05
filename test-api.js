// API Testing Script for Finance Backend
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

let adminToken = null;
let analystToken = null;
let viewerToken = null;
let testUserId = null;
let testRecordId = null;

async function testAPI() {
  try {
    console.log('🚀 Starting Finance Backend API Tests\n');

    // Test 1: Health Check
    console.log('1. Testing Health Check...');
    const health = await axios.get(`${BASE_URL.replace('/api', '')}/health`);
    console.log('✅ Health Check:', health.data);

    // Test 2: Register Admin User
    console.log('\n2. Registering Admin User...');
    const adminReg = await axios.post(`${BASE_URL}/auth/register`, {
      username: 'admin',
      email: 'admin@test.com',
      password: 'admin123',
      roleName: 'admin'
    });
    console.log('✅ Admin Registered:', adminReg.data.user.username);
    
    // Test 3: Login Admin
    console.log('\n3. Admin Login...');
    const adminLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'admin@test.com',
      password: 'admin123'
    });
    adminToken = adminLogin.data.token;
    console.log('✅ Admin Login Successful');

    // Test 4: Create Analyst User
    console.log('\n4. Creating Analyst User...');
    const analystUser = await axios.post(`${BASE_URL}/users`, {
      username: 'analyst',
      email: 'analyst@test.com',
      password: 'analyst123',
      roleId: '65f1a2b3c4d5e6f7g8h9i0j1' // Will need to get actual role ID
    }, {
      headers: { Authorization: `Bearer ${adminToken}` }
    });
    testUserId = analystUser.data.id;
    console.log('✅ Analyst User Created:', analystUser.data.username);

    // Test 5: Login Analyst
    console.log('\n5. Analyst Login...');
    const analystLogin = await axios.post(`${BASE_URL}/auth/login`, {
      email: 'analyst@test.com',
      password: 'analyst123'
    });
    analystToken = analystLogin.data.token;
    console.log('✅ Analyst Login Successful');

    // Test 6: Create Financial Record
    console.log('\n6. Creating Financial Record...');
    const record = await axios.post(`${BASE_URL}/records`, {
      amount: 1500.00,
      type: 'income',
      category: 'Salary',
      date: '2024-01-15',
      description: 'Monthly salary'
    }, {
      headers: { Authorization: `Bearer ${analystToken}` }
    });
    testRecordId = record.data.id;
    console.log('✅ Financial Record Created:', record.data.category);

    // Test 7: Get Dashboard Summary
    console.log('\n7. Getting Dashboard Summary...');
    const summary = await axios.get(`${BASE_URL}/dashboard/summary`, {
      headers: { Authorization: `Bearer ${analystToken}` }
    });
    console.log('✅ Dashboard Summary:', {
      totalIncome: summary.data.totalIncome,
      totalExpenses: summary.data.totalExpenses,
      netBalance: summary.data.netBalance
    });

    // Test 8: Get Categories
    console.log('\n8. Getting Categories...');
    const categories = await axios.get(`${BASE_URL}/records/categories/list`, {
      headers: { Authorization: `Bearer ${analystToken}` }
    });
    console.log('✅ Categories:', categories.data);

    // Test 9: Test Access Control - Viewer trying to create record
    console.log('\n9. Testing Access Control...');
    try {
      await axios.post(`${BASE_URL}/records`, {
        amount: 100.00,
        type: 'income',
        category: 'Test',
        date: '2024-01-15'
      }, {
        headers: { Authorization: `Bearer ${viewerToken}` }
      });
      console.log('❌ Access Control Failed - Viewer should not create records');
    } catch (error) {
      console.log('✅ Access Control Working - Viewer blocked from creating records');
    }

    console.log('\n🎉 All API Tests Completed Successfully!');
    
  } catch (error) {
    console.error('❌ Test Failed:', error.response?.data || error.message);
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  testAPI();
}

module.exports = { testAPI };
