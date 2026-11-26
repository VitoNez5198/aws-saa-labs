$REGION = "us-east-1"
$PROFILE = "lab-admin"

# Aviso de costo: ALB cobra ~USD 0.0225/h fuera de Free Tier. Eliminalo apenas termines el lab.
# 1. Security Groups encadenados (SG-EC2 solo acepta desde SG-ALB)
$SG_ALB = aws ec2 create-security-group --group-name "lab08-sg-alb" --description "ALB HTTP 80 publico" --vpc-id $VPC_ID --region $REGION --profile $PROFILE --query "GroupId" --output text
aws ec2 authorize-security-group-ingress --group-id $SG_ALB --protocol tcp --port 80 --cidr "0.0.0.0/0" --region $REGION --profile $PROFILE

$SG_EC2 = aws ec2 create-security-group --group-name "lab08-sg-ec2" --description "Solo acepta trafico desde ALB" --vpc-id $VPC_ID --region $REGION --profile $PROFILE --query "GroupId" --output text
aws ec2 authorize-security-group-ingress --group-id $SG_EC2 --protocol tcp --port 80 --source-group $SG_ALB --region $REGION --profile $PROFILE

# 2. Target Group y Application Load Balancer Multi-AZ
$TG_ARN = aws elbv2 create-target-group --name "lab08-web-tg" --protocol HTTP --port 80 --vpc-id $VPC_ID --health-check-path "/" --region $REGION --profile $PROFILE --query "TargetGroups[0].TargetGroupArn" --output text
$ALB_ARN = aws elbv2 create-load-balancer --name "lab08-alb" --subnets $PUB_SUBNET_A $PUB_SUBNET_B --security-groups $SG_ALB --scheme internet-facing --type application --region $REGION --profile $PROFILE --query "LoadBalancers[0].LoadBalancerArn" --output text
$LISTENER_ARN = aws elbv2 create-listener --load-balancer-arn $ALB_ARN --protocol HTTP --port 80 --default-actions "Type=forward,TargetGroupArn=$TG_ARN" --region $REGION --profile $PROFILE --query "Listeners[0].ListenerArn" --output text

# 3. Auto Scaling Group Multi-AZ con ELB Health Check
aws autoscaling create-auto-scaling-group `
  --auto-scaling-group-name "lab08-web-asg" `
  --launch-template "LaunchTemplateId=$LT_ID,Version=1" `
  --min-size 2 --max-size 3 --desired-capacity 2 `
  --vpc-zone-identifier "$PUB_SUBNET_A,$PUB_SUBNET_B" `
  --target-group-arns $TG_ARN `
  --health-check-type ELB `
  --health-check-grace-period 180 `
  --region $REGION --profile $PROFILE

# 4. Verificar salud de targets en ALB
aws elbv2 describe-target-health --target-group-arn $TG_ARN --region $REGION --profile $PROFILE

# 5. Teardown estricto obligatorio (detener cobro horario de ALB y EC2)
# aws autoscaling delete-auto-scaling-group --auto-scaling-group-name "lab08-web-asg" --force-delete --region $REGION --profile $PROFILE
# aws elbv2 delete-listener --listener-arn $LISTENER_ARN --region $REGION --profile $PROFILE
# aws elbv2 delete-load-balancer --load-balancer-arn $ALB_ARN --region $REGION --profile $PROFILE
# aws elbv2 delete-target-group --target-group-arn $TG_ARN --region $REGION --profile $PROFILE
# aws ec2 delete-security-group --group-id $SG_EC2 --region $REGION --profile $PROFILE
# aws ec2 delete-security-group --group-id $SG_ALB --region $REGION --profile $PROFILE
