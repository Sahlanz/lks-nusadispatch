resource "aws_sfn_state_machine" "pipeline" {
  name     = "lks-nusadispatch-pipeline"
  role_arn = var.lab_role_arn
  definition = jsonencode({
    Comment = "NusaDispatch automated document dispatch pipeline"
    StartAt = "ValidateDocument"
    States = {
      ValidateDocument = {
        Type     = "Task"
        Resource = aws_lambda_function.validate.arn
        Next     = "ClassifyDocument"
        Catch = [{
          ErrorEquals = ["ValidationError"]
          Next        = "NotifyStakeholder"
          ResultPath  = "$.error"
        }]
      }
      ClassifyDocument = {
        Type     = "Task"
        Resource = aws_lambda_function.classify.arn
        Next     = "DispatchDocument"
      }
      DispatchDocument = {
        Type     = "Task"
        Resource = aws_lambda_function.dispatch.arn
        Next     = "ArchiveDocument"
      }
      ArchiveDocument = {
        Type     = "Task"
        Resource = aws_lambda_function.archive.arn
        Next     = "NotifyStakeholder"
      }
      NotifyStakeholder = {
        Type     = "Task"
        Resource = aws_lambda_function.notify.arn
        End      = true
      }
    }
  })
}
