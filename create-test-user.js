// Create a new test user
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function createTestUser() {
    try {
        console.log('👤 Creating New Test User\n');
        
        // Login as admin
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'admin@test.com',
            password: 'admin123'
        });
        
        const adminToken = loginResponse.data.token;
        console.log('✅ Admin login successful');
        
        // Create a new test user
        console.log('\n📝 Creating Test User...');
        const testUserResponse = await axios.post(`${BASE_URL}/users`, {
            username: 'testuser',
            email: 'testuser@example.com',
            password: 'testuser123',
            roleId: '69d23cfa10199d6da5eb8e58' // Analyst role ID
        }, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        
        console.log('✅ Test User Created Successfully:');
        console.log('   ID:', testUserResponse.data.id);
        console.log('   Username:', testUserResponse.data.username);
        console.log('   Email:', testUserResponse.data.email);
        console.log('   Role:', testUserResponse.data.role);
        console.log('   Status:', testUserResponse.data.status);
        
        console.log('\n🎯 Now you can test this user:');
        console.log('1. Login as testuser@example.com / testuser123');
        console.log('2. View user details: GET http://localhost:3000/api/users/' + testUserResponse.data.id);
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

createTestUser();
