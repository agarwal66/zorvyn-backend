// Guide to create users with correct role IDs
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function createUsersWithCorrectRoles() {
    try {
        console.log('🚀 Creating Users with Correct Role IDs\n');
        
        // Step 1: Login as admin
        console.log('1. Logging in as admin...');
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'admin@test.com',
            password: 'admin123'
        });
        
        const adminToken = loginResponse.data.token;
        console.log('✅ Admin login successful');
        
        // Step 2: Get available roles
        console.log('\n2. Getting available roles...');
        const rolesResponse = await axios.get(`${BASE_URL}/users/roles/list`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        
        console.log('Available roles:');
        rolesResponse.data.forEach(role => {
            console.log(`  - ${role.name}: ${role.id}`);
        });
        
        // Find role IDs
        const analystRole = rolesResponse.data.find(r => r.name === 'analyst');
        const viewerRole = rolesResponse.data.find(r => r.name === 'viewer');
        
        if (!analystRole || !viewerRole) {
            console.log('❌ Could not find analyst or viewer roles');
            return;
        }
        
        console.log('\n3. Creating Analyst User...');
        try {
            const analystResponse = await axios.post(`${BASE_URL}/users`, {
                username: 'analyst',
                email: 'analyst@test.com',
                password: 'analyst123',
                roleId: analystRole.id
            }, {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            
            console.log('✅ Analyst user created successfully');
            console.log('   Username:', analystResponse.data.username);
            console.log('   Email:', analystResponse.data.email);
            console.log('   Role:', analystResponse.data.role);
        } catch (error) {
            if (error.response?.status === 409) {
                console.log('ℹ️  Analyst user already exists');
            } else {
                console.log('❌ Failed to create analyst:', error.response?.data);
            }
        }
        
        console.log('\n4. Creating Viewer User...');
        try {
            const viewerResponse = await axios.post(`${BASE_URL}/users`, {
                username: 'viewer',
                email: 'viewer@test.com',
                password: 'viewer123',
                roleId: viewerRole.id
            }, {
                headers: { Authorization: `Bearer ${adminToken}` }
            });
            
            console.log('✅ Viewer user created successfully');
            console.log('   Username:', viewerResponse.data.username);
            console.log('   Email:', viewerResponse.data.email);
            console.log('   Role:', viewerResponse.data.role);
        } catch (error) {
            if (error.response?.status === 409) {
                console.log('ℹ️  Viewer user already exists');
            } else {
                console.log('❌ Failed to create viewer:', error.response?.data);
            }
        }
        
        console.log('\n5. Testing Analyst Login...');
        try {
            const analystLoginResponse = await axios.post(`${BASE_URL}/auth/login`, {
                email: 'analyst@test.com',
                password: 'analyst123'
            });
            
            console.log('✅ Analyst login successful');
            console.log('   Token:', analystLoginResponse.data.token.substring(0, 50) + '...');
            
            // Test creating a financial record
            console.log('\n6. Creating Financial Record as Analyst...');
            const recordResponse = await axios.post(`${BASE_URL}/records`, {
                amount: 1500.00,
                type: 'income',
                category: 'Salary',
                date: '2024-01-15',
                description: 'Monthly salary'
            }, {
                headers: { Authorization: `Bearer ${analystLoginResponse.data.token}` }
            });
            
            console.log('✅ Financial record created successfully');
            console.log('   Amount:', recordResponse.data.amount);
            console.log('   Type:', recordResponse.data.type);
            console.log('   Category:', recordResponse.data.category);
            
        } catch (error) {
            console.log('❌ Analyst login failed:', error.response?.data);
        }
        
        console.log('\n🎉 User creation and testing complete!');
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

createUsersWithCorrectRoles();
