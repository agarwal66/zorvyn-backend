const { MongoClient, ObjectId } = require('mongodb');

// Use local MongoDB for testing
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/finance_test';
const DB_NAME = 'finance_test';

let db;
let client;

async function getDatabase() {
  if (!db) {
    client = new MongoClient(MONGODB_URI);
    await client.connect();
    db = client.db(DB_NAME);
    console.log('Connected to MongoDB database');
  }
  return db;
}

async function initializeDatabase() {
  try {
    const database = await getDatabase();
    
    // Create collections with validation
    await database.createCollection('roles', {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["name", "permissions"],
          properties: {
            name: {
              bsonType: "string",
              description: "Role name must be a string"
            },
            permissions: {
              bsonType: "array",
              items: {
                bsonType: "string"
              },
              description: "Permissions must be an array of strings"
            },
            created_at: {
              bsonType: "date",
              description: "Creation timestamp"
            }
          }
        }
      }
    });
    
    await database.createCollection('users', {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["username", "email", "password_hash", "role_id"],
          properties: {
            username: { bsonType: "string" },
            email: { bsonType: "string" },
            password_hash: { bsonType: "string" },
            role_id: { bsonType: "objectId" },
            status: { bsonType: "string", enum: ["active", "inactive"] }
          }
        }
      }
    });
    
    await database.createCollection('financial_records', {
      validator: {
        $jsonSchema: {
          bsonType: "object",
          required: ["user_id", "amount", "type", "category", "date"],
          properties: {
            user_id: { bsonType: "objectId" },
            amount: { bsonType: "number", minimum: 0 },
            type: { bsonType: "string", enum: ["income", "expense"] },
            category: { bsonType: "string" },
            date: { bsonType: "date" },
            description: { bsonType: "string" }
          }
        }
      }
    });
    
    // Create indexes
    await database.collection('users').createIndex({ email: 1 }, { unique: true });
    await database.collection('financial_records').createIndex({ user_id: 1 });
    await database.collection('financial_records').createIndex({ date: -1 });
    
    // Insert default roles
    const rolesCollection = database.collection('roles');
    const existingRoles = await rolesCollection.countDocuments();
    
    if (existingRoles === 0) {
      const defaultRoles = [
        { 
          name: 'viewer', 
          permissions: ['read:dashboard', 'read:records'],
          created_at: new Date()
        },
        { 
          name: 'analyst', 
          permissions: ['read:dashboard', 'read:records', 'read:analytics'],
          created_at: new Date()
        },
        { 
          name: 'admin', 
          permissions: ['read:dashboard', 'read:records', 'read:analytics', 'write:records', 'manage:users'],
          created_at: new Date()
        }
      ];
      
      await rolesCollection.insertMany(defaultRoles);
      console.log('Default roles inserted');
    }
    
    console.log('Database initialized successfully');
    return true;
  } catch (error) {
    console.error('Database initialization error:', error);
    throw error;
  }
}

async function closeDatabase() {
  if (client) {
    await client.close();
    console.log('MongoDB connection closed');
  }
}

module.exports = {
  getDatabase,
  initializeDatabase,
  closeDatabase,
  ObjectId
};
