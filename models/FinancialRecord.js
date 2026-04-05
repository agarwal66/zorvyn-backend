const { getDatabase, ObjectId } = require('../database/init');

class FinancialRecord {
  static async create(recordData) {
    const database = await getDatabase();
    const { userId, amount, type, category, date, description } = recordData;
    
    const recordDocument = {
      user_id: new ObjectId(userId),
      amount: parseFloat(amount),
      type,
      category,
      date: new Date(date),
      description: description || '',
      created_at: new Date(),
      updated_at: new Date()
    };
    
    const result = await database.collection('financial_records').insertOne(recordDocument);
    return { id: result.insertedId.toString(), userId, amount, type, category, date, description };
  }
  
  static async findById(id) {
    const database = await getDatabase();
    
    const record = await database.collection('financial_records').aggregate([
      { $match: { _id: new ObjectId(id) } },
      {
        $lookup: {
          from: 'users',
          localField: 'user_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          id: { $toString: '$_id' },
          user_id: '$user_id',
          amount: 1,
          type: 1,
          category: 1,
          date: 1,
          description: 1,
          created_at: 1,
          updated_at: 1,
          created_by: '$user.username',
          _id: 0
        }
      }
    ]).toArray();
    
    return record[0] || null;
  }
  
  static async findAll(filters = {}, limit = 50, offset = 0) {
    const database = await getDatabase();
    
    const matchStage = {};
    
    if (filters.userId) {
      matchStage.user_id = new ObjectId(filters.userId);
    }
    
    if (filters.type) {
      matchStage.type = filters.type;
    }
    
    if (filters.category) {
      matchStage.category = filters.category;
    }
    
    if (filters.startDate || filters.endDate) {
      matchStage.date = {};
      if (filters.startDate) {
        matchStage.date.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        matchStage.date.$lte = new Date(filters.endDate);
      }
    }
    
    const pipeline = [
      { $match: matchStage },
      {
        $lookup: {
          from: 'users',
          localField: 'user_id',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' },
      {
        $project: {
          id: { $toString: '$_id' },
          user_id: '$user_id',
          amount: 1,
          type: 1,
          category: 1,
          date: 1,
          description: 1,
          created_at: 1,
          updated_at: 1,
          created_by: '$user.username',
          _id: 0
        }
      },
      { $sort: { date: -1, created_at: -1 } },
      { $skip: offset },
      { $limit: limit }
    ];
    
    const records = await database.collection('financial_records').aggregate(pipeline).toArray();
    return records;
  }
  
  static async update(id, recordData) {
    const database = await getDatabase();
    const { amount, type, category, date, description } = recordData;
    
    const updateData = {
      updated_at: new Date()
    };
    
    if (amount !== undefined) updateData.amount = parseFloat(amount);
    if (type) updateData.type = type;
    if (category) updateData.category = category;
    if (date) updateData.date = new Date(date);
    if (description !== undefined) updateData.description = description;
    
    const result = await database.collection('financial_records').updateOne(
      { _id: new ObjectId(id) },
      { $set: updateData }
    );
    
    return { changes: result.modifiedCount };
  }
  
  static async delete(id) {
    const database = await getDatabase();
    
    const result = await database.collection('financial_records').deleteOne({ _id: new ObjectId(id) });
    return { changes: result.deletedCount };
  }
  
  static async getSummary(filters = {}) {
    const database = await getDatabase();
    
    const matchStage = {};
    
    if (filters.userId) {
      matchStage.user_id = new ObjectId(filters.userId);
    }
    
    if (filters.startDate || filters.endDate) {
      matchStage.date = {};
      if (filters.startDate) {
        matchStage.date.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        matchStage.date.$lte = new Date(filters.endDate);
      }
    }
    
    const pipeline = [
      { $match: matchStage },
      {
        $group: {
          _id: { type: '$type', category: '$category' },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          type: '$_id.type',
          category: '$_id.category',
          total: 1,
          count: 1,
          _id: 0
        }
      },
      { $sort: { total: -1 } }
    ];
    
    const summary = await database.collection('financial_records').aggregate(pipeline).toArray();
    return summary;
  }
  
  static async getMonthlyTrends(filters = {}) {
    const database = await getDatabase();
    
    const matchStage = {};
    
    if (filters.userId) {
      matchStage.user_id = new ObjectId(filters.userId);
    }
    
    if (filters.startDate || filters.endDate) {
      matchStage.date = {};
      if (filters.startDate) {
        matchStage.date.$gte = new Date(filters.startDate);
      }
      if (filters.endDate) {
        matchStage.date.$lte = new Date(filters.endDate);
      }
    }
    
    const pipeline = [
      { $match: matchStage },
      {
        $group: {
          _id: {
            month: { $dateToString: { format: "%Y-%m", date: "$date" } },
            type: '$type'
          },
          total: { $sum: '$amount' },
          count: { $sum: 1 }
        }
      },
      {
        $project: {
          month: '$_id.month',
          type: '$_id.type',
          total: 1,
          count: 1,
          _id: 0
        }
      },
      { $sort: { month: -1 } }
    ];
    
    const trends = await database.collection('financial_records').aggregate(pipeline).toArray();
    return trends;
  }
}

module.exports = FinancialRecord;
