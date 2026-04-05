// Create users with correct role IDs
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function createUsers() {
    try {
        console.log('👤 Creating Users with Correct Role IDs\n');
        
        // Login as admin
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'admin@test.com',
            password: 'admin123'
        });
        
        const adminToken = loginResponse.data.token;
        console.log('✅ Admin login successful');
        
        // Correct Role IDs from previous step
        const analystRoleId = '69d23cfa10199d6da5eb8e58';
        const viewerRoleId = '69d23cfa10199d6da5eb8e57';
        
        // Create Analyst User
        console.log('\n📝 Creating Analyst User...');
        try {
            const analystResponse = await axios.post(`${BASE_URL}/users`, {
                username: 'analyst',
                email: 'analyst@test.com',
                password: 'analyst123',
                roleId: analystRoleId
            }, {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            
            console.log('✅ Analyst User Created:');
            console.log('   Username:', analystResponse.data.username);
            console.log('   Email:', analystResponse.data.email);
            console.log('   Role:', analystResponse.data.role);
            console.log('   Status:', analystResponse.data.status);
        } catch (error) {
            if (error.response?.status === 409) {
                console.log('ℹ️  Analyst user already exists');
            } else {
                console.log('❌ Analyst creation failed:', error.response?.data);
            }
        }
        
        // Create Viewer User
        console.log('\n📝 Creating Viewer User...');
        try {
            const viewerResponse = await axios.post(`${BASE_URL}/users`, {
                username: 'viewer',
                email: 'viewer@test.com',
                password: 'viewer123',
                roleId: viewerRoleId
            }, {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            
            console.log('✅ Viewer User Created:');
            console.log('   Username:', viewerResponse.data.username);
            console.log('   Email:', viewerResponse.data.email);
            console.log('   Role:', viewerResponse.data.role);
            console.log('   Status:', viewerResponse.data.status);
        } catch (error) {
            if (error.response?.status === 409) {
                console.log('ℹ️  Viewer user already exists');
            } else {
                console.log('❌ Viewer creation failed:', error.response?.data);
            }
        }
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

createUsers();
