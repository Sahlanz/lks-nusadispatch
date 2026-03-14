const { DynamoDBClient, QueryCommand }  = require('@aws-sdk/client-dynamodb');
const { SQSClient, SendMessageCommand } = require('@aws-sdk/client-sqs');
const { unmarshall }                    = require('@aws-sdk/util-dynamodb');

const db  = new DynamoDBClient({ region: 'us-east-1' });
const sqs = new SQSClient({ region: 'us-east-1' });

exports.handler = async () => {
  const one_hour_ago = new Date(Date.now() - 60 * 60 * 1000).toISOString();

  const r = await db.send(new QueryCommand({
    TableName:              process.env.DYNAMODB_TABLE,
    IndexName:              'status-index',
    KeyConditionExpression: '#s = :s AND submitted_at < :t',
    ExpressionAttributeNames:  { '#s': 'status' },
    ExpressionAttributeValues: {
      ':s': { S: 'pending'     },
      ':t': { S: one_hour_ago  }
    }
  }));

  const docs = (r.Items || []).map(unmarshall);
  console.log(`[Requeue] Found ${docs.length} stuck documents`);

  for (const doc of docs) {
    await sqs.send(new SendMessageCommand({
      QueueUrl:    process.env.QUEUE_URL,
      MessageBody: JSON.stringify(doc)
    }));
    console.log(`[Requeue] Re-queued: ${doc.document_id}`);
  }

  return { requeued: docs.length };
};
