// Simple Debug Test
const Role = require('./models/Role');

async function debugTest() {
    try {
        console.log('Testing Role.findByName...');
        const role = await Role.findByName('admin');
        console.log('Role found:', role);
        
        if (role) {
            console.log('Role ID:', role.id);
            console.log('Role name:', role.name);
        } else {
            console.log('Role not found');
        }
    } catch (error) {
        console.error('Error:', error);
    }
}

debugTest();
