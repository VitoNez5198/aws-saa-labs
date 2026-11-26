$REGION = "us-east-1"
$PROFILE = "lab-admin"

# 1. Crear dos VPCs con CIDRs no superpuestos (gratis)
$VPC_A = aws ec2 create-vpc --cidr-block "10.30.0.0/16" --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=lab06-vpc-a}]" --region $REGION --profile $PROFILE --query "Vpc.VpcId" --output text
$VPC_B = aws ec2 create-vpc --cidr-block "10.40.0.0/16" --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=lab06-vpc-b}]" --region $REGION --profile $PROFILE --query "Vpc.VpcId" --output text

$RT_A = aws ec2 describe-route-tables --filters "Name=vpc-id,Values=$VPC_A" --region $REGION --profile $PROFILE --query "RouteTables[0].RouteTableId" --output text
$RT_B = aws ec2 describe-route-tables --filters "Name=vpc-id,Values=$VPC_B" --region $REGION --profile $PROFILE --query "RouteTables[0].RouteTableId" --output text

# 2. Crear y aceptar VPC Peering en la misma cuenta/region ($0.00/h)
$PCX_ID = aws ec2 create-vpc-peering-connection --vpc-id $VPC_A --peer-vpc-id $VPC_B --region $REGION --profile $PROFILE --query "VpcPeeringConnection.VpcPeeringConnectionId" --output text
aws ec2 accept-vpc-peering-connection --vpc-peering-connection-id $PCX_ID --region $REGION --profile $PROFILE

# 3. Agregar rutas simetricas en ambas Route Tables
aws ec2 create-route --route-table-id $RT_A --destination-cidr-block "10.40.0.0/16" --vpc-peering-connection-id $PCX_ID --region $REGION --profile $PROFILE
aws ec2 create-route --route-table-id $RT_B --destination-cidr-block "10.30.0.0/16" --vpc-peering-connection-id $PCX_ID --region $REGION --profile $PROFILE

# 4. Verificar estado activo del peering y rutas
aws ec2 describe-vpc-peering-connections --vpc-peering-connection-ids $PCX_ID --region $REGION --profile $PROFILE --query "VpcPeeringConnections[0].Status"

# 5. Teardown obligatorio
# aws ec2 delete-vpc-peering-connection --vpc-peering-connection-id $PCX_ID --region $REGION --profile $PROFILE
# aws ec2 delete-vpc --vpc-id $VPC_A --region $REGION --profile $PROFILE
# aws ec2 delete-vpc --vpc-id $VPC_B --region $REGION --profile $PROFILE
