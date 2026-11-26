$REGION = "us-east-1"
$PROFILE_ADMIN = "lab-admin"
$PROFILE_AUDIT = "lab-audit"
$TEST_USER = "lab01-audit-user"
$DENY_POLICY_NAME = "Lab01-Deny-EC2-Run"
$POLICY_FILE = Join-Path $PSScriptRoot "..\policies\deny-ec2-run.json"

# 1. Verificar identidad administrativa y Account ID
$ACCOUNT_ID = aws sts get-caller-identity --profile $PROFILE_ADMIN --query "Account" --output text
Write-Output "Cuenta activa: $ACCOUNT_ID"

# 2. Listar presupuestos configurados en AWS Budgets (sin costo)
aws budgets describe-budgets --account-id $ACCOUNT_ID --profile $PROFILE_ADMIN

# 3. Crear usuario temporal y politica de Explicit Deny
aws iam create-user --user-name $TEST_USER --profile $PROFILE_ADMIN
aws iam attach-user-policy --user-name $TEST_USER --policy-arn "arn:aws:iam::aws:policy/ReadOnlyAccess" --profile $PROFILE_ADMIN

$DENY_ARN = aws iam create-policy `
  --policy-name $DENY_POLICY_NAME `
  --policy-document "file://$POLICY_FILE" `
  --profile $PROFILE_ADMIN `
  --query "Policy.Arn" --output text

aws iam attach-user-policy --user-name $TEST_USER --policy-arn $DENY_ARN --profile $PROFILE_ADMIN

# 4. Crear Access Key temporal y perfil CLI para pruebas
$KEY_JSON = aws iam create-access-key --user-name $TEST_USER --profile $PROFILE_ADMIN | ConvertFrom-Json
$AK = $KEY_JSON.AccessKey.AccessKeyId
$SK = $KEY_JSON.AccessKey.SecretAccessKey

aws configure set aws_access_key_id $AK --profile $PROFILE_AUDIT
aws configure set aws_secret_access_key $SK --profile $PROFILE_AUDIT
aws configure set region $REGION --profile $PROFILE_AUDIT
aws configure set output json --profile $PROFILE_AUDIT

# 5. Pruebas de verificacion
# Caso feliz: lectura permitida
aws sts get-caller-identity --profile $PROFILE_AUDIT
aws s3 ls --profile $PROFILE_AUDIT

# Caso negativo 1 (Implicit Deny): intentar crear otro usuario IAM con ReadOnlyAccess
aws iam create-user --user-name "no-deberia-existir" --profile $PROFILE_AUDIT

# Caso negativo 2 (Explicit Deny): simular o intentar RunInstances con dry-run
# Incluso agregando AmazonEC2FullAccess temporalmente, Explicit Deny gana
aws ec2 run-instances --image-id ami-0c02fb55956c7d316 --instance-type t2.micro --dry-run --profile $PROFILE_AUDIT

# 6. Teardown obligatorio (eliminar usuario temporal, llaves y politica)
# aws iam delete-access-key --user-name $TEST_USER --access-key-id $AK --profile $PROFILE_ADMIN
# aws iam detach-user-policy --user-name $TEST_USER --policy-arn "arn:aws:iam::aws:policy/ReadOnlyAccess" --profile $PROFILE_ADMIN
# aws iam detach-user-policy --user-name $TEST_USER --policy-arn $DENY_ARN --profile $PROFILE_ADMIN
# aws iam delete-user --user-name $TEST_USER --profile $PROFILE_ADMIN
# aws iam delete-policy --policy-arn $DENY_ARN --profile $PROFILE_ADMIN
