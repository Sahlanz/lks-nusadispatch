variable "aws_region" {
  default = "us-east-1"
}

variable "participant_number" {
  type = string
}

variable "notification_email" {
  type = string
}

variable "lab_role_arn" {
  type = string
}
