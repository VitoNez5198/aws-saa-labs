$REGION = "us-east-1"
$PROFILE = "lab-admin"

# 1. Obtener ultima AMI oficial de Amazon Linux 2023 via SSM Parameter Store (gratis)
$AMI_ID = aws ssm get-parameter `
  --name "/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64" `
  --region $REGION --profile $PROFILE `
  --query "Parameter.Value" --output text

# 2. Preparar User Data con servidor HTTP que consulta IMDSv2
$userDataRaw = @'
#!/bin/bash
dnf install -y httpd
TOKEN=$(curl -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")
IID=$(curl -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/instance-id)
AZ=$(curl -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/placement/availability-zone)
echo "<h1>EC2 $IID en $AZ (IMDSv2 OK)</h1>" > /var/www/html/index.html
systemctl enable --now httpd
'@
$USER_DATA_B64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($userDataRaw))

# 3. Crear Security Group web y Launch Template exigiendo IMDSv2 (HttpTokens=required)
$SG_WEB = aws ec2 create-security-group --group-name "lab07-sg-web" --description "HTTP 80 temporal" --vpc-id $VPC_ID --region $REGION --profile $PROFILE --query "GroupId" --output text
aws ec2 authorize-security-group-ingress --group-id $SG_WEB --protocol tcp --port 80 --cidr "0.0.0.0/0" --region $REGION --profile $PROFILE

$ltData = @{
  ImageId = $AMI_ID
  InstanceType = "t2.micro"
  UserData = $USER_DATA_B64
  MetadataOptions = @{ HttpEndpoint = "enabled"; HttpTokens = "required" }
  NetworkInterfaces = @(@{ DeviceIndex = 0; SubnetId = $SUBNET_ID; AssociatePublicIpAddress = $true; Groups = @($SG_WEB) })
} | ConvertTo-Json -Depth 5
$ltFile = Join-Path $env:TEMP "lab07-lt.json"
$ltData | Out-File -Encoding utf8 $ltFile

$LT_ID = aws ec2 create-launch-template --launch-template-name "lab07-web-lt" --launch-template-data "file://$ltFile" --region $REGION --profile $PROFILE --query "LaunchTemplate.LaunchTemplateId" --output text
Remove-Item $ltFile

# 4. Lanzar instancia desde Launch Template
$INSTANCE_ID = aws ec2 run-instances --launch-template "LaunchTemplateId=$LT_ID,Version=1" --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=lab07-web-imdsv2}]" --region $REGION --profile $PROFILE --query "Instances[0].InstanceId" --output text

# 5. Crear Golden AMI (solo para probar, luego deregistrar y borrar snapshot)
$GOLDEN_AMI = aws ec2 create-image --instance-id $INSTANCE_ID --name "lab07-golden-ami" --no-reboot --region $REGION --profile $PROFILE --query "ImageId" --output text

# 6. Teardown obligatorio
# aws ec2 terminate-instances --instance-ids $INSTANCE_ID --region $REGION --profile $PROFILE
# aws ec2 deregister-image --image-id $GOLDEN_AMI --region $REGION --profile $PROFILE
# aws ec2 delete-snapshot --snapshot-id $SNAPSHOT_ID --region $REGION --profile $PROFILE
# aws ec2 delete-launch-template --launch-template-id $LT_ID --region $REGION --profile $PROFILE
# aws ec2 delete-security-group --group-id $SG_WEB --region $REGION --profile $PROFILE
