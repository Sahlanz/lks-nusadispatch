const { DynamoDBClient, UpdateItemCommand } = require('@aws-sdk/client-dynamodb');

const db = new DynamoDBClient({ region: 'us-east-1' });

const CLASSIFICATION_MAP = {
  letter:  { department: 'General Affairs',   priority: 'normal' },
  report:  { department: 'Planning Division', priority: 'normal' },
  permit:  { department: 'Licensing Bureau',  priority: 'high'   },
  decree:  { department: 'Executive Office',  priority: 'urgent' },
  memo:    { department: 'Internal Affairs',  priority: 'normal' },
  general: { department: 'General Affairs',   priority: 'normal' }
};

exports.handler = async (event) => {
  const cls = CLASSIFICATION_MAP[event.type] || CLASSIFICATION_MAP.general;

  await db.send(new UpdateItemCommand({
    TableName: process.env.DYNAMODB_TABLE,
    Key: {
      document_id:  { S: event.document_id },
      submitted_at: { S: event.submitted_at }
    },
    UpdateExpression:          'SET #s = :s, department = :d, priority = :p',
    ExpressionAttributeNames:  { '#s': 'status' },
    ExpressionAttributeValues: {
      ':s': { S: 'classified'    },
      ':d': { S: cls.department  },
      ':p': { S: cls.priority    }
    }
  }));

  return {
    ...event,
    status:     'classified',
    department: cls.department,
    priority:   cls.priority
  };
};
