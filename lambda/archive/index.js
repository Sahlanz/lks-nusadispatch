const { S3Client, PutObjectCommand }        = require('@aws-sdk/client-s3');
const { DynamoDBClient, UpdateItemCommand } = require('@aws-sdk/client-dynamodb');

const s3 = new S3Client({ region: 'us-east-1' });
const db = new DynamoDBClient({ region: 'us-east-1' });

exports.handler = async (event) => {
  const archived_at = new Date().toISOString();
  const archive_key = `documents/${event.document_id}.json`;

  await s3.send(new PutObjectCommand({
    Bucket:      process.env.ARCHIVE_BUCKET,
    Key:         archive_key,
    Body:        JSON.stringify({ ...event, archived_at }),
    ContentType: 'application/json'
  }));

  await db.send(new UpdateItemCommand({
    TableName: process.env.DYNAMODB_TABLE,
    Key: {
      document_id:  { S: event.document_id },
      submitted_at: { S: event.submitted_at }
    },
    UpdateExpression:          'SET #s = :s, archive_key = :k, archived_at = :t',
    ExpressionAttributeNames:  { '#s': 'status' },
    ExpressionAttributeValues: {
      ':s': { S: 'archived'   },
      ':k': { S: archive_key  },
      ':t': { S: archived_at  }
    }
  }));

  return { ...event, status: 'archived', archive_key, archived_at };
};
