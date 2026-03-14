resource "aws_dynamodb_table" "documents" {
  name         = "lks-nusadispatch-documents"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "document_id"
  range_key    = "submitted_at"

  attribute {
    name = "document_id"
    type = "S"
  }
  attribute {
    name = "submitted_at"
    type = "S"
  }
  attribute {
    name = "status"
    type = "S"
  }

  global_secondary_index {
    name            = "status-index"
    hash_key        = "status"
    range_key       = "submitted_at"
    projection_type = "ALL"
  }
}
