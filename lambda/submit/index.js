const { SQSClient, SendMessageCommand }                         = require('@aws-sdk/client-sqs');
const { DynamoDBClient, PutItemCommand, GetItemCommand }         = require('@aws-sdk/client-dynamodb');
const { unmarshall }                                             = require('@aws-sdk/util-dynamodb');
const { v4: uuidv4 }                                             = require('uuid');

const sqs = new SQSClient({ region: 'us-east-1' });
const db  = new DynamoDBClient({ region: 'us-east-1' });

const QUEUE_URL      = process.env.QUEUE_URL;
const DYNAMODB_TABLE = process.env.DYNAMODB_TABLE;
const HEADERS        = {
  'Content-Type': 'application/json',
  'Access-Control-Allow-Origin': '*'
};

exports.handler = async (event) => {
  // GET /documents/{id} — status check
  if (event.httpMethod === 'GET') {
    const id = event.pathParameters?.id;
    if (!id) {
      return {
        statusCode: 400,
        headers: HEADERS,
        body: JSON.stringify({ error: 'document_id is required' })
      };
    }
    try {
      const r = await db.send(new GetItemCommand({
        TableName: DYNAMODB_TABLE,
        Key: { document_id: { S: id } }
      }));
      if (!r.Item) {
        return {
          statusCode: 404,
          headers: HEADERS,
          body: JSON.stringify({ error: 'Document not found' })
        };
      }
      return {
        statusCode: 200,
        headers: HEADERS,
        body: JSON.stringify({ success: true, data: unmarshall(r.Item) })
      };
    } catch (e) {
      return {
        statusCode: 500,
        headers: HEADERS,
        body: JSON.stringify({ error: e.message })
      };
    }
  }

  // POST /documents — submit new document
  try {
    const body         = JSON.parse(event.body || '{}');
    const document_id  = uuidv4();
    const submitted_at = new Date().toISOString();

    await db.send(new PutItemCommand({
      TableName: DYNAMODB_TABLE,
      Item: {
        document_id:  { S: document_id },
        submitted_at: { S: submitted_at },
        title:        { S: body.title        || 'Untitled' },
        type:         { S: body.type         || 'general' },
        content:      { S: body.content      || '' },
        submitted_by: { S: body.submitted_by || 'anonymous' },
        status:       { S: 'pending' }
      }
    }));

    await sqs.send(new SendMessageCommand({
      QueueUrl:    QUEUE_URL,
      MessageBody: JSON.stringify({ document_id, submitted_at, ...body })
    }));

    return {
      statusCode: 202,
      headers: HEADERS,
      body: JSON.stringify({
        success:      true,
        document_id,
        submitted_at,
        status:       'pending'
      })
    };
  } catch (e) {
    return {
      statusCode: 500,
      headers: HEADERS,
      body: JSON.stringify({ error: e.message })
    };
  }
};
