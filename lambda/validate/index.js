const { DynamoDBClient, UpdateItemCommand } = require('@aws-sdk/client-dynamodb');

const db = new DynamoDBClient({ region: 'us-east-1' });

const ALLOWED_TYPES = ['letter', 'report', 'permit', 'decree', 'memo', 'general'];

exports.handler = async (event) => {
  const { document_id, submitted_at, type, title, content } = event;

  if (!title || title.trim().length < 3)
    throw Object.assign(
      new Error('Document title is too short'),
      { name: 'ValidationError' }
    );

  if (!ALLOWED_TYPES.includes(type))
    throw Object.assign(
      new Error(`Document type '${type}' is not allowed`),
      { name: 'ValidationError' }
    );

  if (!content || content.trim().length === 0)
    throw Object.assign(
      new Error('Document content is empty'),
      { name: 'ValidationError' }
    );

  await db.send(new UpdateItemCommand({
    TableName: process.env.DYNAMODB_TABLE,
    Key: {
      document_id:  { S: document_id },
      submitted_at: { S: submitted_at }
    },
    UpdateExpression:          'SET #s = :s',
    ExpressionAttributeNames:  { '#s': 'status' },
    ExpressionAttributeValues: { ':s': { S: 'validated' } }
  }));

  return { ...event, status: 'validated' };
};
