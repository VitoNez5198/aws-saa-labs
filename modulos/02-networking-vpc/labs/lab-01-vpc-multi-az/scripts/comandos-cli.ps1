$REGION = "us-east-1"
$PROFILE = "lab-admin"

# 1. Crear VPC 10.20.0.0/16 y habilitar DNS Hostnames (gratis)
$VPC_ID = aws ec2 create-vpc --cidr-block "10.20.0.0/16" --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=lab04-vpc-saa}]" --region $REGION --profile $PROFILE --query "Vpc.VpcId" --output text
aws ec2 modify-vpc-attribute --vpc-id $VPC_ID --enable-dns-hostnames '{"Value":true}' --region $REGION --profile $PROFILE

# 2. Crear 4 subnets en 2 AZs (2 publicas, 2 privadas)
$PUB_A = aws ec2 create-subnet --vpc-id $VPC_ID --cidr-block "10.20.1.0/24" --availability-zone "${REGION}a" --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=lab04-pub-a}]" --region $REGION --profile $PROFILE --query "Subnet.SubnetId" --output text
$PUB_B = aws ec2 create-subnet --vpc-id $VPC_ID --cidr-block "10.20.2.0/24" --availability-zone "${REGION}b" --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=lab04-pub-b}]" --region $REGION --profile $PROFILE --query "Subnet.SubnetId" --output text
$PRIV_A = aws ec2 create-subnet --vpc-id $VPC_ID --cidr-block "10.20.11.0/24" --availability-zone "${REGION}a" --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=lab04-priv-a}]" --region $REGION --profile $PROFILE --query "Subnet.SubnetId" --output text
$PRIV_B = aws ec2 create-subnet --vpc-id $VPC_ID --cidr-block "10.20.12.0/24" --availability-zone "${REGION}b" --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=lab04-priv-b}]" --region $REGION --profile $PROFILE --query "Subnet.SubnetId" --output text

aws ec2 modify-subnet-attribute --subnet-id $PUB_A --map-public-ip-on-launch --region $REGION --profile $PROFILE
aws ec2 modify-subnet-attribute --subnet-id $PUB_B --map-public-ip-on-launch --region $REGION --profile $PROFILE

# 3. Crear y adjuntar Internet Gateway (gratis)
$IGW_ID = aws ec2 create-internet-gateway --tag-specifications "ResourceType=internet-gateway,Tags=[{Key=Name,Value=lab04-igw}]" --region $REGION --profile $PROFILE --query "InternetGateway.InternetGatewayId" --output text
aws ec2 attach-internet-gateway --internet-gateway-id $IGW_ID --vpc-id $VPC_ID --region $REGION --profile $PROFILE

# 4. Route Tables (Publica -> IGW, Privada -> solo local)
$PUB_RT = aws ec2 create-route-table --vpc-id $VPC_ID --tag-specifications "ResourceType=route-table,Tags=[{Key=Name,Value=lab04-public-rt}]" --region $REGION --profile $PROFILE --query "RouteTable.RouteTableId" --output text
aws ec2 create-route --route-table-id $PUB_RT --destination-cidr-block "0.0.0.0/0" --gateway-id $IGW_ID --region $REGION --profile $PROFILE
aws ec2 associate-route-table --subnet-id $PUB_A --route-table-id $PUB_RT --region $REGION --profile $PROFILE
aws ec2 associate-route-table --subnet-id $PUB_B --route-table-id $PUB_RT --region $REGION --profile $PROFILE

$PRIV_RT = aws ec2 create-route-table --vpc-id $VPC_ID --tag-specifications "ResourceType=route-table,Tags=[{Key=Name,Value=lab04-private-rt}]" --region $REGION --profile $PROFILE --query "RouteTable.RouteTableId" --output text
aws ec2 associate-route-table --subnet-id $PRIV_A --route-table-id $PRIV_RT --region $REGION --profile $PROFILE
aws ec2 associate-route-table --subnet-id $PRIV_B --route-table-id $PRIV_RT --region $REGION --profile $PROFILE

# 5. Verificar rutas y subnets
aws ec2 describe-route-tables --filters "Name=vpc-id,Values=$VPC_ID" --region $REGION --profile $PROFILE

# 6. Teardown obligatorio (en orden inverso)
# aws ec2 detach-internet-gateway --internet-gateway-id $IGW_ID --vpc-id $VPC_ID --region $REGION --profile $PROFILE
# aws ec2 delete-internet-gateway --internet-gateway-id $IGW_ID --region $REGION --profile $PROFILE
# (desasociar y borrar $PUB_RT, $PRIV_RT, las 4 subnets y finalmente $VPC_ID)
