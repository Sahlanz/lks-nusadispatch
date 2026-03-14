# NusaDispatch — Automated Government Document Dispatch System

Study Case 18 — LKS Jawa Timur 2026 — Serverless Automation

## Quick Setup

### 1. Before First Push — Create Terraform State Bucket Manually
```bash
aws s3api create-bucket \
  --bucket lks-nusadispatch-tfstate-<YOUR_NUMBER> \
  --region us-east-1

aws s3api put-bucket-versioning \
  --bucket lks-nusadispatch-tfstate-<YOUR_NUMBER> \
  --versioning-configuration Status=Enabled
```

### 2. Update Backend Bucket Name
Edit `terraform/main.tf` line 7:
```hcl
bucket = "lks-nusadispatch-tfstate-YOUR_NUMBER_HERE"
```

### 3. Add GitHub Secrets
Go to Settings → Secrets and variables → Actions → New repository secret

| Secret | Value |
|---|---|
| AWS_ACCESS_KEY_ID | From AWS Academy |
| AWS_SECRET_ACCESS_KEY | From AWS Academy |
| AWS_SESSION_TOKEN | From AWS Academy |
| PARTICIPANT_NUMBER | Your participant number |
| NOTIFICATION_EMAIL | Your email |
| LAB_ROLE_ARN | arn:aws:iam::\<account-id\>:role/LabRole |

### 4. Push to main
```bash
git add .
git commit -m "Initial commit"
git push origin main
```

GitHub Actions will:
1. Run `terraform apply` — provisions all AWS resources
2. Deploy all 8 Lambda functions

## Architecture

```
POST /documents → API Gateway → lks-submit-fn → SQS → lks-trigger-fn
                                                          │
                                                  Step Functions
                                         ValidateDocument (lks-validate-fn)
                                              │
                                         ClassifyDocument (lks-classify-fn)
                                              │
                                         DispatchDocument (lks-dispatch-fn)
                                              │
                                         ArchiveDocument  (lks-archive-fn)
                                              │
                                         NotifyStakeholder (lks-notify-fn)
                                              │
                                    DynamoDB + S3 + SNS

EventBridge (nightly cron) → lks-requeue-fn → re-queue stuck documents
CloudWatch Alarm → SNS alert on pipeline failures
```

## Test After Deployment

```bash
# Get API URL from terraform output
cd terraform && terraform output api_gateway_url

# Submit a document
curl -X POST <API_GATEWAY_URL>/documents \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Permit Application — Road Construction Zone A",
    "type": "permit",
    "content": "Request for permit to conduct road construction in Zone A.",
    "submitted_by": "Dept. of Public Works"
  }'

# Check status (use document_id from response above)
curl <API_GATEWAY_URL>/documents/<document_id>
```

## AWS Services Used
- **API Gateway** — REST API (POST /documents, GET /documents/{id})
- **Lambda** — 8 functions (submit, trigger, validate, classify, dispatch, archive, notify, requeue)
- **Step Functions** — 5-state dispatch pipeline
- **SQS** — decoupled queue + DLQ
- **DynamoDB** — document registry with status-index GSI
- **S3** — document archive (Glacier after 90 days)
- **SNS** — email notifications
- **EventBridge** — nightly requeue scheduler
- **CloudWatch** — pipeline error alarm
- **Terraform** — IaC for all resources
