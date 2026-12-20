locals {
  account_id = data.aws_caller_identity.current.account_id
  trail_name = "codestray-trail-log"
  trail_arn  = "arn:${data.aws_partition.current.partition}:cloudtrail:${data.aws_region.current.region}:${local.account_id}:trail/${local.trail_name}"
}
