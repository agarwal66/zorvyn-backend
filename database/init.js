const { MongoClient, ObjectId } = require('mongodb');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb+srv://finance66:0IP03Kn45Ul8U49H@finance.5p3dbbu.mongodb.net/?appName=Finance';
const DB_NAME = 'finance';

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
            username: {
              bsonType: "string",
              description: "Username must be a string"
            },
            email: {
              bsonType: "string",
              pattern: "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$",
              description: "Email must be a valid email address"
            },
            password_hash: {
              bsonType: "string",
              description: "Password hash must be a string"
            },
            role_id: {
              bsonType: "objectId",
              description: "Role ID must be a valid ObjectId"
            },
            status: {
              bsonType: "string",
              enum: ["active", "inactive"],
              description: "Status must be active or inactive"
            },
            created_at: {
              bsonType: "date",
              description: "Creation timestamp"
            },
            updated_at: {
              bsonType: "date",
              description: "Last update timestamp"
            }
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
            user_id: {
              bsonType: "objectId",
              description: "User ID must be a valid ObjectId"
            },
            amount: {
              bsonType: "number",
              minimum: 0,
              description: "Amount must be a positive number"
            },
            type: {
              bsonType: "string",
              enum: ["income", "expense"],
              description: "Type must be income or expense"
            },
            category: {
              bsonType: "string",
              description: "Category must be a string"
            },
            date: {
              bsonType: "date",
              description: "Date must be a valid date"
            },
            description: {
              bsonType: "string",
              description: "Description must be a string"
            },
            created_at: {
              bsonType: "date",
              description: "Creation timestamp"
            },
            updated_at: {
              bsonType: "date",
              description: "Last update timestamp"
            }
          }
        }
      }
    });
    
    // Create indexes for better performance and uniqueness
    await database.collection('roles').createIndex({ name: 1 }, { unique: true });
    await database.collection('users').createIndex({ email: 1 }, { unique: true });
    await database.collection('users').createIndex({ username: 1 }, { unique: true });
    await database.collection('financial_records').createIndex({ user_id: 1 });
    await database.collection('financial_records').createIndex({ date: -1 });
    await database.collection('financial_records').createIndex({ type: 1 });
    await database.collection('financial_records').createIndex({ category: 1 });
    
    // Insert default roles if they don't exist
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
