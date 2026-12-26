data "aws_caller_identity" "current" {}

resource "aws_s3_bucket" "code_bucket" {
  bucket = "codestray-code-bucket-${data.aws_caller_identity.current.account_id}"
}
