output "api_gateway_url" {
  value = aws_api_gateway_stage.main.invoke_url
}

output "queue_url" {
  value = aws_sqs_queue.main.url
}

output "dynamodb_table" {
  value = aws_dynamodb_table.documents.name
}

output "state_machine_arn" {
  value = aws_sfn_state_machine.pipeline.arn
}

output "archive_bucket" {
  value = aws_s3_bucket.archive.id
}

output "sns_topic_arn" {
  value = aws_sns_topic.alerts.arn
}
