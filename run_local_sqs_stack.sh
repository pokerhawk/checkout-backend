# Spin up the localstack
docker compose -f sqs.docker-compose.yml up -d

# Create SQS queue locally and return a URL
aws --endpoint-url=http://localhost:4566/ sqs create-queue --queue-name user-login-email-queue

# Verify email to be used (no-reply@example.com)
aws --endpoint-url=http://localhost:4566 ses verify-email-identity --email-address no-reply@example.com

# List queues
aws --endpoint-url=http://localhost:4566 sqs list-queues

# List queue messages
aws --endpoint-url=http://localhost:4566 sqs receive-message --queue-url http://localhost:4566/000000000000/user-login-email-queue --max-number-of-messages 10

# If "aws" command don't work/exists, install aws:
# curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
# unzip awscliv2.zip
# sudo ./aws/install
# Example return:
# http://sqs.us-east-1.localhost.localstack.cloud:4566/000000000000/user-login-email-queue
