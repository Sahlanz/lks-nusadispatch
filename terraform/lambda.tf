locals {
  functions = toset(["submit", "trigger", "validate", "classify", "dispatch", "archive", "notify", "requeue"])
}

data "archive_file" "zips" {
  for_each    = local.functions
  type        = "zip"
  source_dir  = "${path.module}/../lambda/${each.key}"
  output_path = "${path.module}/../lambda/${each.key}.zip"
}

resource "aws_lambda_function" "submit" {
  function_name    = "lks-submit-fn"
  filename         = data.archive_file.zips["submit"].output_path
  source_code_hash = data.archive_file.zips["submit"].output_base64sha256
  handler          = "index.handler"
  runtime          = "nodejs20.x"
  timeout          = 30
  memory_size      = 256
  role             = var.lab_role_arn
  environment {
    variables = {
      QUEUE_URL      = aws_sqs_queue.main.url
      DYNAMODB_TABLE = aws_dynamodb_table.documents.name
    }
  }
}

resource "aws_lambda_function" "trigger" {
  function_name    = "lks-trigger-fn"
  filename         = data.archive_file.zips["trigger"].output_path
  source_code_hash = data.archive_file.zips["trigger"].output_base64sha256
  handler          = "index.handler"
  runtime          = "nodejs20.x"
  timeout          = 30
  memory_size      = 256
  role             = var.lab_role_arn
  environment {
    variables = {
      STATE_MACHINE_ARN = aws_sfn_state_machine.pipeline.arn
    }
  }
}

resource "aws_lambda_function" "validate" {
  function_name    = "lks-validate-fn"
  filename         = data.archive_file.zips["validate"].output_path
  source_code_hash = data.archive_file.zips["validate"].output_base64sha256
  handler          = "index.handler"
  runtime          = "nodejs20.x"
  timeout          = 30
  memory_size      = 256
  role             = var.lab_role_arn
  environment {
    variables = {
      DYNAMODB_TABLE = aws_dynamodb_table.documents.name
    }
  }
}

resource "aws_lambda_function" "classify" {
  function_name    = "lks-classify-fn"
  filename         = data.archive_file.zips["classify"].output_path
  source_code_hash = data.archive_file.zips["classify"].output_base64sha256
  handler          = "index.handler"
  runtime          = "nodejs20.x"
  timeout          = 30
  memory_size      = 256
  role             = var.lab_role_arn
  environment {
    variables = {
      DYNAMODB_TABLE = aws_dynamodb_table.documents.name
    }
  }
}

resource "aws_lambda_function" "dispatch" {
  function_name    = "lks-dispatch-fn"
  filename         = data.archive_file.zips["dispatch"].output_path
  source_code_hash = data.archive_file.zips["dispatch"].output_base64sha256
  handler          = "index.handler"
  runtime          = "nodejs20.x"
  timeout          = 30
  memory_size      = 256
  role             = var.lab_role_arn
  environment {
    variables = {
      DYNAMODB_TABLE = aws_dynamodb_table.documents.name
    }
  }
}

resource "aws_lambda_function" "archive" {
  function_name    = "lks-archive-fn"
  filename         = data.archive_file.zips["archive"].output_path
  source_code_hash = data.archive_file.zips["archive"].output_base64sha256
  handler          = "index.handler"
  runtime          = "nodejs20.x"
  timeout          = 60
  memory_size      = 256
  role             = var.lab_role_arn
  environment {
    variables = {
      DYNAMODB_TABLE = aws_dynamodb_table.documents.name
      ARCHIVE_BUCKET = aws_s3_bucket.archive.id
    }
  }
}

resource "aws_lambda_function" "notify" {
  function_name    = "lks-notify-fn"
  filename         = data.archive_file.zips["notify"].output_path
  source_code_hash = data.archive_file.zips["notify"].output_base64sha256
  handler          = "index.handler"
  runtime          = "nodejs20.x"
  timeout          = 30
  memory_size      = 256
  role             = var.lab_role_arn
  environment {
    variables = {
      DYNAMODB_TABLE = aws_dynamodb_table.documents.name
      SNS_TOPIC_ARN  = aws_sns_topic.alerts.arn
    }
  }
}

resource "aws_lambda_function" "requeue" {
  function_name    = "lks-requeue-fn"
  filename         = data.archive_file.zips["requeue"].output_path
  source_code_hash = data.archive_file.zips["requeue"].output_base64sha256
  handler          = "index.handler"
  runtime          = "nodejs20.x"
  timeout          = 60
  memory_size      = 256
  role             = var.lab_role_arn
  environment {
    variables = {
      DYNAMODB_TABLE = aws_dynamodb_table.documents.name
      QUEUE_URL      = aws_sqs_queue.main.url
    }
  }
}
