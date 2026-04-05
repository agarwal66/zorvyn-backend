// Check analyst permissions and fix if needed
const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function checkAndFixPermissions() {
    try {
        console.log('🔍 Checking Analyst Permissions\n');
        
        // Login as admin
        const loginResponse = await axios.post(`${BASE_URL}/auth/login`, {
            email: 'admin@test.com',
            password: 'admin123'
        });
        
        const adminToken = loginResponse.data.token;
        
        // Get roles to check analyst permissions
        const rolesResponse = await axios.get(`${BASE_URL}/users/roles/list`, {
            headers: { Authorization: `Bearer ${adminToken}` }
        });
        
        const analystRole = rolesResponse.data.find(r => r.name === 'analyst');
        
        if (!analystRole) {
            console.log('❌ Analyst role not found');
            return;
        }
        
        console.log('Current Analyst Role Permissions:');
        analystRole.permissions.forEach(perm => {
            console.log(`  - ${perm}`);
        });
        
        // Check if analyst has write:records permission
        if (!analystRole.permissions.includes('write:records')) {
            console.log('\n❌ Analyst role missing write:records permission');
            console.log('This is why analyst cannot create financial records');
            
            console.log('\n📝 Expected Analyst Permissions:');
            console.log('  - read:dashboard');
            console.log('  - read:records');
            console.log('  - read:analytics');
            console.log('  - write:records (missing!)');
        } else {
            console.log('\n✅ Analyst has write:records permission');
        }
        
        // Test analyst login again
        console.log('\n🔍 Testing Analyst Login...');
        try {
            const analystLoginResponse = await axios.post(`${BASE_URL}/auth/login`, {
                email: 'analyst@test.com',
                password: 'analyst123'
            });
            
            console.log('✅ Analyst login successful');
            
            // Test dashboard access
            console.log('\n🔍 Testing Dashboard Access...');
            const dashboardResponse = await axios.get(`${BASE_URL}/dashboard/summary`, {
                headers: { Authorization: `Bearer ${analystLoginResponse.data.token}` }
            });
            
            console.log('✅ Dashboard access successful');
            console.log('   Total Income:', dashboardResponse.data.totalIncome);
            console.log('   Total Expenses:', dashboardResponse.data.totalExpenses);
            console.log('   Net Balance:', dashboardResponse.data.netBalance);
            
        } catch (error) {
            console.log('❌ Analyst login failed:', error.response?.data);
        }
        
    } catch (error) {
        console.error('❌ Error:', error.response?.data || error.message);
    }
}

checkAndFixPermissions();
