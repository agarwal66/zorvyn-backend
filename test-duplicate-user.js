// Test duplicate user creation
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testDuplicateUser() {
    try {
        console.log('Testing duplicate user creation...');
        
        // First, login as admin
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'admin@test.com',
            password: 'admin123'
        });
        
        const adminToken = loginResponse.data.token;
        console.log('Admin login successful');
        
        // Get roles
        const rolesResponse = await axios.get(`${BASE_URL}/users/roles/list`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        
        const analystRole = rolesResponse.data.find(r => r.name === 'analyst');
        
        if (!analystRole) {
            console.log('Analyst role not found');
            return;
        }
        
        console.log('Analyst role ID:', analystRole.id);
        
        // Try to create a user that already exists
        console.log('Attempting to create duplicate user...');
        try {
            const createResponse = await axios.post(`${BASE_URL}/users`, {
                username: 'analyst',
                email: 'analyst@test.com',
                password: 'analyst123',
                roleId: analystRole.id
            }, {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            
            console.log('Unexpected success:', createResponse.data);
        } catch (error) {
            if (error.response?.status === 409) {
                console.log('✅ Correctly handled duplicate user error:', error.response.data.error);
            } else {
                console.log('❌ Unexpected error:', error.response?.data || error.message);
            }
        }
        
        // Try to create a new user with different email
        console.log('\nAttempting to create new user...');
        try {
            const createResponse = await axios.post(`${BASE_URL}/users`, {
                username: 'newuser',
                email: 'newuser@test.com',
                password: 'newuser123',
                roleId: analystRole.id
            }, {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            
            console.log('✅ New user created successfully:', createResponse.data.username);
        } catch (error) {
            console.log('❌ Failed to create new user:', error.response?.data || error.message);
        }
        
    } catch (error) {
        console.error('Test failed:', error.response?.data || error.message);
    }
}

testDuplicateUser();
