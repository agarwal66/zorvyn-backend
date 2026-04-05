// View all users
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function viewUsers() {
    try {
        console.log('👥 Viewing All Users\n');
        
        // Login as admin
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'admin@test.com',
            password: 'admin123'
        });
        
        const adminToken = loginResponse.data.token;
        console.log('✅ Admin login successful');
        
        // Get all users
        console.log('\n📋 All Users in System:');
        console.log('====================');
        
        const usersResponse = await axios.get(`${BASE_URL}/users`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        
        if (usersResponse.data.length === 0) {
            console.log('No users found');
            return;
        }
        
        usersResponse.data.forEach((user, index) => {
            console.log(`👤 User ${index + 1}:`);
            console.log(`   ID: ${user.id}`);
            console.log(`   Username: ${user.username}`);
            console.log(`   Email: ${user.email}`);
            console.log(`   Role: ${user.role_name}`);
            console.log(`   Status: ${user.status}`);
            console.log(`   Created: ${user.created_at}`);
            console.log('------------------');
        });
        
        console.log(`\n📊 Total Users: ${usersResponse.data.length}`);
        
        console.log('\n🎯 Test Individual User:');
        console.log('You can test individual user by ID:');
        console.log('GET http://localhost:3000/api/users/{user_id}');
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

viewUsers();
