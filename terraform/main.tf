terraform {
  required_version = ">= 1.5.0"
  required_providers {
    aws = { source = "hashicorp/aws", version = "~> 5.31.0" }
  }
  backend "s3" {
    bucket = "lks-nusadispatch-tfstate-nganjuk"
    key    = "nusadispatch/terraform.tfstate"
    region = "us-east-1"
  }
}

provider "aws" {
  region = var.aws_region
  default_tags {
    tags = { Project = "lks-nusadispatch", ManagedBy = "terraform" }
  }
}
