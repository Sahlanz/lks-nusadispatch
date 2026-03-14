resource "aws_s3_bucket" "archive" {
  bucket = "lks-nusadispatch-archive-${var.participant_number}"
}

resource "aws_s3_bucket_versioning" "archive" {
  bucket = aws_s3_bucket.archive.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_lifecycle_configuration" "archive" {
  bucket = aws_s3_bucket.archive.id
  rule {
    id     = "glacier-documents"
    status = "Enabled"
    filter { prefix = "documents/" }
    transition {
      days          = 90
      storage_class = "GLACIER"
    }
  }
}
