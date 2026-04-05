// Debug Authentication
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function testAuth() {
    try {
        console.log('Testing login directly...');
        
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'admin@test.com',
            password: 'admin123'
        }, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        console.log('Login successful:', loginResponse.data);
        console.log('Token:', loginResponse.data.token);
        
        // Test dashboard with token
        console.log('\nTesting dashboard...');
        const dashboardResponse = await axios.get(`${BASE_URL}/dashboard/summary`, {
            headers: {
                'Authorization': `Bearer ${loginResponse.data.token}`
            }
        });
        
        console.log('Dashboard successful:', dashboardResponse.data);
        
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
        console.error('Status:', error.response?.status);
    }
}

testAuth();
