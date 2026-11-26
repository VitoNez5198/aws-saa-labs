$REGION = "us-east-1"
$PROFILE = "lab-admin"
$BUCKET = "lab02-roles-saa-CAMBIAR"
$ROLE_NAME = "Lab02-EC2-S3ReadOnly-Role"
$PROFILE_NAME = "Lab02-EC2-S3ReadOnly-Profile"
$POLICY_NAME = "Lab02-S3-ReadOnly-Bucket"

# 1. Crear bucket S3 y archivo de prueba
aws s3 mb "s3://$BUCKET" --region $REGION --profile $PROFILE
"Secreto legible solo mediante IAM Role" | Out-File -Encoding utf8 nota.txt
aws s3 cp nota.txt "s3://$BUCKET/nota.txt" --profile $PROFILE
Remove-Item nota.txt

# 2. Crear politica personalizada con el bucket real y rol EC2
$policyJson = (Get-Content (Join-Path $PSScriptRoot "..\policies\s3-readonly-bucket.json") -Raw).Replace("REEMPLAZAR_BUCKET", $BUCKET)
$tempPolicy = Join-Path $env:TEMP "lab02-policy.json"
$policyJson | Out-File -Encoding utf8 $tempPolicy

$POLICY_ARN = aws iam create-policy --policy-name $POLICY_NAME --policy-document "file://$tempPolicy" --profile $PROFILE --query "Policy.Arn" --output text
Remove-Item $tempPolicy

$trustJson = '{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}'
$tempTrust = Join-Path $env:TEMP "lab02-trust.json"
$trustJson | Out-File -Encoding utf8 $tempTrust

aws iam create-role --role-name $ROLE_NAME --assume-role-policy-document "file://$tempTrust" --profile $PROFILE
Remove-Item $tempTrust
aws iam attach-role-policy --role-name $ROLE_NAME --policy-arn $POLICY_ARN --profile $PROFILE
aws iam create-instance-profile --instance-profile-name $PROFILE_NAME --profile $PROFILE
aws iam add-role-to-instance-profile --instance-profile-name $PROFILE_NAME --role-name $ROLE_NAME --profile $PROFILE

# 3. Adjuntar rol a una EC2 existente (sin reiniciar)
# aws ec2 associate-iam-instance-profile --instance-id $INSTANCE_ID --iam-instance-profile Name=$PROFILE_NAME --region $REGION --profile $PROFILE

# 4. Teardown obligatorio
# aws ec2 terminate-instances --instance-ids $INSTANCE_ID --region $REGION --profile $PROFILE
# aws s3 rm "s3://$BUCKET" --recursive --profile $PROFILE
# aws s3 rb "s3://$BUCKET" --profile $PROFILE
# aws iam remove-role-from-instance-profile --instance-profile-name $PROFILE_NAME --role-name $ROLE_NAME --profile $PROFILE
# aws iam delete-instance-profile --instance-profile-name $PROFILE_NAME --profile $PROFILE
# aws iam detach-role-policy --role-name $ROLE_NAME --policy-arn $POLICY_ARN --profile $PROFILE
# aws iam delete-role --role-name $ROLE_NAME --profile $PROFILE
# aws iam delete-policy --policy-arn $POLICY_ARN --profile $PROFILE
