terraform {
  backend "s3" {
    bucket       = "codestray-tfstate-259974370139"
    key          = "prod/CI/terraform.tfstate"
    region       = "ap-northeast-2"
    encrypt      = true
    use_lockfile = true
  }
}
