const { SFNClient, StartExecutionCommand } = require('@aws-sdk/client-sfn');

const sfn = new SFNClient({ region: 'us-east-1' });

exports.handler = async (event) => {
  for (const record of event.Records) {
    const body = JSON.parse(record.body);

    await sfn.send(new StartExecutionCommand({
      stateMachineArn: process.env.STATE_MACHINE_ARN,
      name:            `dispatch-${body.document_id}-${Date.now()}`,
      input:           JSON.stringify(body)
    }));

    console.log(`[Trigger] Started pipeline for document: ${body.document_id}`);
  }
};
