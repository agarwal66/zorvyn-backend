// Get available roles with correct IDs
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function getRoles() {
    try {
        console.log('🔍 Getting Available Roles\n');
        
        // Login as admin
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'admin@test.com',
            password: 'admin123'
        });
        
        const adminToken = loginResponse.data.token;
        
        // Get roles
        const rolesResponse = await axios.get(`${BASE_URL}/users/roles/list`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        
        console.log('✅ Available Roles:');
        console.log('==================');
        rolesResponse.data.forEach(role => {
            console.log(`📋 Role: ${role.name}`);
            console.log(`   ID: ${role.id}`);
            console.log(`   Permissions: ${role.permissions.join(', ')}`);
            console.log('------------------');
        });
        
        console.log('\n🎯 Use these Role IDs when creating users:');
        console.log('• Analyst ID:', rolesResponse.data.find(r => r.name === 'analyst')?.id);
        console.log('• Viewer ID:', rolesResponse.data.find(r => r.name === 'viewer')?.id);
        console.log('• Admin ID:', rolesResponse.data.find(r => r.name === 'admin')?.id);
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

getRoles();
