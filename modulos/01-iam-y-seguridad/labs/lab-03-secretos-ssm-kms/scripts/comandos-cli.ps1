$REGION = "us-east-1"
$PROFILE = "lab-admin"
$PREFIX = "/prod/app"

# 1. Crear parametro estandar String (gratis)
aws ssm put-parameter `
  --name "$PREFIX/db-host" `
  --value "db-prod.internal.local" `
  --type "String" `
  --region $REGION --profile $PROFILE

# 2. Crear secreto SecureString cifrado con AWS Managed Key alias/aws/ssm (gratis)
aws ssm put-parameter `
  --name "$PREFIX/db-password" `
  --value "ClaveLabTemporal2026!" `
  --type "SecureString" `
  --region $REGION --profile $PROFILE

# 3. Comparar lectura sin descifrar vs --with-decryption
aws ssm get-parameter --name "$PREFIX/db-password" --region $REGION --profile $PROFILE
aws ssm get-parameter --name "$PREFIX/db-password" --with-decryption --region $REGION --profile $PROFILE

# 4. Consultar toda la jerarquia por ruta
aws ssm get-parameters-by-path --path $PREFIX --recursive --with-decryption --region $REGION --profile $PROFILE

# 5. Teardown obligatorio
# aws ssm delete-parameters --names "$PREFIX/db-host" "$PREFIX/db-password" --region $REGION --profile $PROFILE
