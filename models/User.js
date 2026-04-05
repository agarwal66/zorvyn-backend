const { getDatabase, ObjectId } = require('../database/init');
const bcrypt = require('bcryptjs');

class User {
  static async create(userData) {
    const database = await getDatabase();
    const { username, email, password, roleId } = userData;
    
    const hashedPassword = await bcrypt.hash(password, 10);
    
    const userDocument = {
      username,
      email,
      password_hash: hashedPassword,
      role_id: new ObjectId(roleId),
      status: 'active',
      created_at: new Date(),
      updated_at: new Date()
    };
    
    try {
      const result = await database.collection('users').insertOne(userDocument);
      return { id: result.insertedId.toString(), username, email, roleId };
    } catch (error) {
      // Re-throw duplicate key errors for handling at route level
      if (error.code === 11000) {
        throw error;
      }
      throw new Error('Failed to create user');
    }
  }
  
  static async findById(id) {
    const database = await getDatabase();
    
    const user = await database.collection('users').aggregate([
      { $match: { _id: new ObjectId(id) } },
      {
        $lookup: {
          from: 'roles',
          localField: 'role_id',
          foreignField: '_id',
          as: 'role'
        }
      },
      { $unwind: '$role' },
      {
        $project: {
          id: { $toString: '$_id' },
          username: 1,
          email: 1,
          role_id: '$role_id',
          status: 1,
          created_at: 1,
          updated_at: 1,
          role_name: '$role.name',
          role_permissions: '$role.permissions',
          _id: 0
        }
      }
    ]).toArray();
    
    return user[0] || null;
  }
  
  static async findByEmail(email) {
    const database = await getDatabase();
    
    const user = await database.collection('users').aggregate([
      { $match: { email } },
      {
        $lookup: {
          from: 'roles',
          localField: 'role_id',
          foreignField: '_id',
          as: 'role'
        }
      },
      { $unwind: '$role' },
      {
        $project: {
          id: { $toString: '$_id' },
          username: 1,
          email: 1,
          password_hash: 1,
          role_id: '$role_id',
          status: 1,
          created_at: 1,
          role_name: '$role.name',
          role_permissions: '$role.permissions',
          _id: 0
        }
      }
    ]).toArray();
    
    return user[0] || null;
  }
  
  static async findAll(limit = 50, offset = 0) {
    const database = await getDatabase();
    
    const users = await database.collection('users').aggregate([
      {
        $lookup: {
          from: 'roles',
          localField: 'role_id',
          foreignField: '_id',
          as: 'role'
        }
      },
      { $unwind: '$role' },
      {
        $project: {
          id: { $toString: '$_id' },
          username: 1,
          email: 1,
          role_id: '$role_id',
          status: 1,
          created_at: 1,
          updated_at: 1,
          role_name: '$role.name',
          _id: 0
        }
      },
      { $sort: { created_at: -1 } },
      { $skip: offset },
      { $limit: limit }
    ]).toArray();
    
    return users;
  }
  
  static async update(id, userData) {
    const database = await getDatabase();
    const { username, email, roleId, status } = userData;
    
    const updateData = {
      updated_at: new Date()
    };
    
    if (username) updateData.username = username;
    if (email) updateData.email = email;
    if (roleId) updateData.role_id = new ObjectId(roleId);
    if (status) updateData.status = status;
    
    const result = await database.collection('users').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );
    
    return { changes: result.modifiedCount };
  }
  
  static async delete(id) {
    const database = await getDatabase();
    
    const result = await database.collection('users').deleteOne({ _id: new ObjectId(id) });
    return { changes: result.deletedCount };
  }
  
  static async validatePassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }
}

module.exports = User;
