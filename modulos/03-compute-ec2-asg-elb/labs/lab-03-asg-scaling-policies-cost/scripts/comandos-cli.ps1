$REGION = "us-east-1"
$PROFILE = "lab-admin"

# 1. Crear ASG ligero sin ALB ($0.00 Free Tier)
aws autoscaling create-auto-scaling-group `
  --auto-scaling-group-name "lab09-scaling-asg" `
  --launch-template "LaunchTemplateId=$LT_ID,Version=1" `
  --min-size 1 --max-size 2 --desired-capacity 1 `
  --vpc-zone-identifier "$SUBNET_A,$SUBNET_B" `
  --health-check-type EC2 `
  --health-check-grace-period 120 `
  --region $REGION --profile $PROFILE

# 2. Adjuntar politica Target Tracking (CPU promedio objetivo 50%)
$ttConfig = '{"TargetValue":50.0,"PredefinedMetricSpecification":{"PredefinedMetricType":"ASGAverageCPUUtilization"}}'
$ttFile = Join-Path $env:TEMP "lab09-tt.json"
$ttConfig | Out-File -Encoding utf8 $ttFile

aws autoscaling put-scaling-policy `
  --auto-scaling-group-name "lab09-scaling-asg" `
  --policy-name "lab09-cpu-50-target" `
  --policy-type "TargetTrackingScaling" `
  --target-tracking-configuration "file://$ttFile" `
  --region $REGION --profile $PROFILE
Remove-Item $ttFile

# 3. Verificar alarmas de CloudWatch creadas automaticamente
aws cloudwatch describe-alarms --alarm-name-prefix "TargetTracking-lab09-scaling-asg" --region $REGION --profile $PROFILE

# 4. Simulacion de fallo sin costo extra (marcar instancia Unhealthy y observar auto-healing)
# aws autoscaling set-instance-health --instance-id $INSTANCE_ID --health-status Unhealthy --region $REGION --profile $PROFILE
# aws autoscaling describe-scaling-activities --auto-scaling-group-name "lab09-scaling-asg" --max-items 5 --region $REGION --profile $PROFILE

# 5. Teardown obligatorio
# aws autoscaling delete-auto-scaling-group --auto-scaling-group-name "lab09-scaling-asg" --force-delete --region $REGION --profile $PROFILE
