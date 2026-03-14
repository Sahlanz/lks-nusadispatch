resource "aws_cloudwatch_event_rule" "requeue_schedule" {
  name                = "lks-nusadispatch-scheduler"
  description         = "Nightly requeue of unprocessed documents"
  schedule_expression = "cron(0 23 * * ? *)"
}

resource "aws_cloudwatch_event_target" "requeue_lambda" {
  rule      = aws_cloudwatch_event_rule.requeue_schedule.name
  target_id = "RequeueLambda"
  arn       = aws_lambda_function.requeue.arn
}

resource "aws_lambda_permission" "eventbridge_requeue" {
  action        = "lambda:InvokeFunction"
  function_name = aws_lambda_function.requeue.function_name
  principal     = "events.amazonaws.com"
  source_arn    = aws_cloudwatch_event_rule.requeue_schedule.arn
}
