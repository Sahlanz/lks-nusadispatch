const { DynamoDBClient, UpdateItemCommand } = require('@aws-sdk/client-dynamodb');

const db = new DynamoDBClient({ region: 'us-east-1' });

exports.handler = async (event) => {
  const dispatch_ref  = `DISPATCH-${Date.now()}-${event.document_id.slice(0, 8).toUpperCase()}`;
  const dispatched_at = new Date().toISOString();

  await db.send(new UpdateItemCommand({
    TableName: process.env.DYNAMODB_TABLE,
    Key: {
      document_id:  { S: event.document_id },
      submitted_at: { S: event.submitted_at }
    },
    UpdateExpression:          'SET #s = :s, dispatch_ref = :r, dispatched_at = :t',
    ExpressionAttributeNames:  { '#s': 'status' },
    ExpressionAttributeValues: {
      ':s': { S: 'dispatched'   },
      ':r': { S: dispatch_ref   },
      ':t': { S: dispatched_at  }
    }
  }));

  return {
    ...event,
    status:       'dispatched',
    dispatch_ref,
    dispatched_at
  };
};
