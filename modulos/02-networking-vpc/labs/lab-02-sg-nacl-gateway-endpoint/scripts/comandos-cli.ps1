$REGION = "us-east-1"
$PROFILE = "lab-admin"

# Prerrequisito: tener una VPC ($VPC_ID), una subnet privada ($PRIV_SUBNET) y su route table ($PRIV_RT)
# 1. Security Groups encadenados (Stateful)
$SG_WEB = aws ec2 create-security-group --group-name "lab05-sg-web" --description "Acceso HTTP publico" --vpc-id $VPC_ID --region $REGION --profile $PROFILE --query "GroupId" --output text
aws ec2 authorize-security-group-ingress --group-id $SG_WEB --protocol tcp --port 80 --cidr "0.0.0.0/0" --region $REGION --profile $PROFILE

$SG_APP = aws ec2 create-security-group --group-name "lab05-sg-app" --description "Acepta 8080 solo desde SG-Web" --vpc-id $VPC_ID --region $REGION --profile $PROFILE --query "GroupId" --output text
aws ec2 authorize-security-group-ingress --group-id $SG_APP --protocol tcp --port 8080 --source-group $SG_WEB --region $REGION --profile $PROFILE

# 2. Network ACL personalizada (Stateless: requiere regla de retorno en puertos efimeros 1024-65535)
$NACL_ID = aws ec2 create-network-acl --vpc-id $VPC_ID --tag-specifications "ResourceType=network-acl,Tags=[{Key=Name,Value=lab05-nacl}]" --region $REGION --profile $PROFILE --query "NetworkAcl.NetworkAclId" --output text
aws ec2 create-network-acl-entry --network-acl-id $NACL_ID --rule-number 90 --protocol tcp --port-range "From=22,To=22" --cidr-block "0.0.0.0/0" --rule-action deny --ingress --region $REGION --profile $PROFILE
aws ec2 create-network-acl-entry --network-acl-id $NACL_ID --rule-number 100 --protocol tcp --port-range "From=80,To=80" --cidr-block "0.0.0.0/0" --rule-action allow --ingress --region $REGION --profile $PROFILE
aws ec2 create-network-acl-entry --network-acl-id $NACL_ID --rule-number 100 --protocol tcp --port-range "From=1024,To=65535" --cidr-block "0.0.0.0/0" --rule-action allow --egress --region $REGION --profile $PROFILE

# 3. VPC Gateway Endpoint para Amazon S3 (100% gratis)
$VPCE_ID = aws ec2 create-vpc-endpoint `
  --vpc-id $VPC_ID `
  --vpc-endpoint-type Gateway `
  --service-name "com.amazonaws.${REGION}.s3" `
  --route-table-ids $PRIV_RT `
  --region $REGION --profile $PROFILE `
  --query "VpcEndpoint.VpcEndpointId" --output text

# Verificar inyeccion automatica del Prefix List de S3 (pl-...) en la tabla de rutas privada
aws ec2 describe-route-tables --route-table-ids $PRIV_RT --region $REGION --profile $PROFILE

# 4. Teardown obligatorio
# aws ec2 delete-vpc-endpoints --vpc-endpoint-ids $VPCE_ID --region $REGION --profile $PROFILE
# aws ec2 delete-network-acl --network-acl-id $NACL_ID --region $REGION --profile $PROFILE
# aws ec2 delete-security-group --group-id $SG_APP --region $REGION --profile $PROFILE
# aws ec2 delete-security-group --group-id $SG_WEB --region $REGION --profile $PROFILE
