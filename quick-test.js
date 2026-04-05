// Quick test to debug the 500 error
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function quickTest() {
    try {
        console.log('🔍 Testing login endpoint...');
        
        const response = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'admin@test.com',
            password: 'admin123'
        }, {
            headers: {
                'Content-Type': 'application/json'
            }
        });
        
        console.log('✅ Login successful!');
        console.log('Response:', JSON.stringify(response.data, null, 2));
        
        // Test dashboard with token
        console.log('\n🔍 Testing dashboard...');
        const dashboardResponse = await axios.get(`${BASE_URL}/dashboard/summary`, {
            headers: {
                'Authorization': `Bearer ${response.data.token}`
            }
        });
        
        console.log('✅ Dashboard working!');
        console.log('Dashboard data:', JSON.stringify(dashboardResponse.data, null, 2));
        
    } catch (error) {
        console.error('❌ Error details:');
        console.error('Status:', error.response?.status);
        console.error('Error:', error.response?.data || error.message);
        console.error('Full error:', error);
    }
}

quickTest();
