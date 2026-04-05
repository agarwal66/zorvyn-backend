const { getDatabase, ObjectId } = require('../database/init');

class Role {
  static async findAll() {
    const database = await getDatabase();
    
    const roles = await database.collection('roles')
      .find({})
      .sort({ name: 1 })
      .toArray();
    
    return roles.map(role => ({
      id: role._id.toString(),
      name: role.name,
      permissions: role.permissions,
      created_at: role.created_at
    }));
  }
  
  static async findById(id) {
    const database = await getDatabase();
    
    const role = await database.collection('roles').findOne({ _id: new ObjectId(id) });
    
    if (!role) return null;
    
    return {
      id: role._id.toString(),
      name: role.name,
      permissions: role.permissions,
      created_at: role.created_at
    };
  }
  
  static async findByName(name) {
    const database = await getDatabase();
    
    const role = await database.collection('roles').findOne({ name });
    
    if (!role) return null;
    
    return {
      id: role._id.toString(),
      name: role.name,
      permissions: role.permissions,
      created_at: role.created_at
    };
  }
}

module.exports = Role;
