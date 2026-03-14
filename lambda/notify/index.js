const { SNSClient, PublishCommand }         = require('@aws-sdk/client-sns');
const { DynamoDBClient, UpdateItemCommand } = require('@aws-sdk/client-dynamodb');

const sns = new SNSClient({ region: 'us-east-1' });
const db  = new DynamoDBClient({ region: 'us-east-1' });

exports.handler = async (event) => {
  const completed_at = new Date().toISOString();
  const final_status = event.error ? 'failed' : 'completed';

  await sns.send(new PublishCommand({
    TopicArn: process.env.SNS_TOPIC_ARN,
    Subject:  `[NusaDispatch] Document ${final_status}: ${event.title || event.document_id}`,
    Message:  [
      `Document ID:   ${event.document_id}`,
      `Title:         ${event.title        || '—'}`,
      `Type:          ${event.type         || '—'}`,
      `Department:    ${event.department   || '—'}`,
      `Priority:      ${event.priority     || '—'}`,
      `Dispatch Ref:  ${event.dispatch_ref || '—'}`,
      `Status:        ${final_status}`,
      `Completed:     ${completed_at}`,
      event.error ? `\nError: ${JSON.stringify(event.error)}` : ''
    ].join('\n')
  }));

  await db.send(new UpdateItemCommand({
    TableName: process.env.DYNAMODB_TABLE,
    Key: {
      document_id:  { S: event.document_id },
      submitted_at: { S: event.submitted_at }
    },
    UpdateExpression:          'SET #s = :s, completed_at = :t',
    ExpressionAttributeNames:  { '#s': 'status' },
    ExpressionAttributeValues: {
      ':s': { S: final_status },
      ':t': { S: completed_at }
    }
  }));

  return { ...event, status: final_status, completed_at };
};
