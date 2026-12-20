data "aws_region" "current" {}
data "aws_caller_identity" "current" {}
data "aws_partition" "current" {}

resource "aws_s3_bucket" "tfstate" {
  bucket = "codestray-tfstate-${data.aws_caller_identity.current.account_id}"

  tags = {
    Project = "codestray"
  }

  lifecycle {
    prevent_destroy = true
  }
}

resource "aws_s3_bucket_public_access_block" "tfstate" {
  bucket = aws_s3_bucket.tfstate.id

  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

resource "aws_s3_bucket_versioning" "tfstate" {
  bucket = aws_s3_bucket.tfstate.id

  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket" "trail_log" {
  bucket = "codestray-trail-log-${data.aws_caller_identity.current.account_id}"
  tags = {
    Project = "codestray"
  }
}

resource "aws_cloudtrail" "codestray_trail_log" {
  name                  = "codestray-trail-log"
  s3_bucket_name        = aws_s3_bucket.trail_log.id
  is_multi_region_trail = true

  depends_on = [aws_s3_bucket_policy.codestray_bucket_policy]
}

data "aws_iam_policy_document" "codestray_bucket_policy" {
  statement {
    sid    = "AWSCloudTrailAclcheck"
    effect = "Allow"

    principals {
      type        = "Service"
      identifiers = ["cloudtrail.amazonaws.com"]
    }

    actions   = ["s3:GetBucketAcl"]
    resources = [aws_s3_bucket.trail_log.arn]

    condition {
      test     = "StringEquals"
      variable = "aws:SourceArn"
      values   = ["arn:${data.aws_partition.current.partition}:cloudtrail:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:trail/codestray-trail-log"]
    }
  }

  statement {
    sid    = "AWSCloudTrailWrite"
    effect = "Allow"

    principals {
      type        = "Service"
      identifiers = ["cloudtrail.amazonaws.com"]
    }

    actions   = ["s3:PutObject"]
    resources = ["${aws_s3_bucket.trail_log.arn}/AWSLogs/${data.aws_caller_identity.current.account_id}/*"]

    condition {
      test     = "StringEquals"
      variable = "s3:x-amz-acl"
      values   = ["bucket-owner-full-control"]
    }

    condition {
      test     = "StringEquals"
      variable = "aws:SourceArn"
      values   = ["arn:${data.aws_partition.current.partition}:cloudtrail:${data.aws_region.current.region}:${data.aws_caller_identity.current.account_id}:trail/codestray-trail-log"]
    }
  }
}

resource "aws_s3_bucket_policy" "codestray_bucket_policy" {
  policy = data.aws_iam_policy_document.codestray_bucket_policy.json
  bucket = aws_s3_bucket.trail_log.id
}

resource "aws_iam_openid_connect_provider" "github_OIDC_provider" {
  url = "https://token.actions.githubusercontent.com"

  client_id_list = [
    "sts.amazonaws.com",
  ]
}

data "aws_iam_policy_document" "github_OIDC_role_policy" {
  statement {
    principals {
      type        = "Federated"
      identifiers = [aws_iam_openid_connect_provider.github_OIDC_provider.arn]
    }

    actions = ["sts:AssumeRoleWithWebIdentity"]

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:aud"
      values   = ["sts.amazonaws.com"]
    }

    condition {
      test     = "StringEquals"
      variable = "token.actions.githubusercontent.com:sub"
      values   = ["repo:robinkim93@93716368/devsecops@1493966211:ref:refs/heads/main"]
    }
  }
}

data "aws_iam_policy_document" "github_OIDC_role_permission" {
  statement {
    effect    = "Allow"
    actions   = ["s3:ListBucket", "s3:PutObjectTagging"]
    resources = [aws_s3_bucket.tfstate.arn]
  }

  statement {
    effect    = "Allow"
    actions   = ["s3:GetObject", "s3:PutObject"]
    resources = ["${aws_s3_bucket.tfstate.arn}/prod/terraform.tfstate"]
  }

  statement {
    effect    = "Allow"
    actions   = ["s3:GetObject", "s3:PutObject", "s3:DeleteObject"]
    resources = ["${aws_s3_bucket.tfstate.arn}/prod/terraform.tfstate.tflock"]
  }
}

resource "aws_iam_role" "github_OIDC_role" {
  name               = "GithubOIDCRole"
  assume_role_policy = data.aws_iam_policy_document.github_OIDC_role_policy.json
}

resource "aws_iam_role_policy" "github_OIDC_role_policy" {
  name   = "GithubOIDCRolePermission"
  role   = aws_iam_role.github_OIDC_role.name
  policy = data.aws_iam_policy_document.github_OIDC_role_permission.json
}

resource "aws_iam_role_policy_attachment" "github_OIDC_readonlyaccess_policy" {
  role       = aws_iam_role.github_OIDC_role.name
  policy_arn = "arn:aws:iam::aws:policy/ReadOnlyAccess"
}


