data "aws_caller_identity" "current" {}

resource "aws_s3_bucket" "code_bucket" {
  bucket = "codestray-code-bucket-${data.aws_caller_identity.current.account_id}"
}

resource "aws_s3_bucket_public_access_block" "code_bucket" {
  bucket = aws_s3_bucket.code_bucket.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_lifecycle_configuration" "code_bucket" {
  bucket = aws_s3_bucket.code_bucket.id

  rule {
    id = "code"
    expiration {
      days = 1
    }
    status = "Enabled"
  }
}

resource "aws_dynamodb_table" "code_stray_result_db" {
  name         = "Results"
  billing_mode = "PAY_PER_REQUEST"
  hash_key     = "scan_id"

  attribute {
    name = "scan_id"
    type = "S"
  }
}
