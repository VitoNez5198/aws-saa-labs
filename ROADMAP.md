# Roadmap SAA-C03 (Ordenado y con Control de Costos)

Alineado a los 4 dominios oficiales de **AWS Certified Solutions Architect – Associate (SAA-C03)**:

| Dominio Oficial SAA-C03 | Peso | Módulos principales |
| :--- | :---: | :--- |
| **1. Design Secure Architectures** | 30% | Módulos 01, 02, 04, 07 |
| **2. Design Resilient Architectures** | 26% | Módulos 02, 03, 05, 06 |
| **3. Design High-Performing Architectures** | 24% | Módulos 03, 04, 05, 06 |
| **4. Design Cost-Optimized Architectures** | 20% | Transversal en todos |

---

## Módulo 01 — IAM, Seguridad y Control de Costos
- **Lab 01:** [Gobierno de Cuenta, AWS Budgets, CLI y Evaluación de Políticas IAM](modulos/01-iam-y-seguridad/labs/lab-01-gobierno-cuenta-iam-budgets-cli/README.md) — Costo: \$0.00 USD
- **Lab 02:** IAM Roles para EC2, STS `AssumeRole` y políticas JSON de menor privilegio — Costo estimado: \$0.00 USD (Free Tier `t2.micro`/`t3.micro`)
- **Lab 03:** Secretos y cifrado (SSM Parameter Store estándar vs KMS / Secrets Manager) — Costo estimado: \$0.00 USD (variante SSM + AWS Managed Key) o ~\$0.25 USD con aprobación previa

## Módulo 02 — Networking y VPC
- **Lab 01:** Diseño de VPC Multi-AZ (subnets públicas/privadas, IGW, tablas de rutas) — Costo: \$0.00 USD
- **Lab 02:** Security Groups vs NACLs y VPC Gateway Endpoint a S3 — Costo: \$0.00 USD
- **Lab 03:** Acceso privado y salida a internet (SSM Session Manager / NAT Gateway bajo aprobación de costo)

## Módulo 03 — Cómputo, Balanceo y Alta Disponibilidad
- **Lab 01:** EC2, User Data, AMIs e IMDSv2 — Costo estimado: \$0.00 USD (Free Tier)
- **Lab 02:** Application Load Balancer + Auto Scaling Group Multi-AZ — Requiere aprobación de costo (ALB ~\$0.0225/h)

## Módulo 04 — Almacenamiento y CDN
- **Lab 01:** Amazon S3 (Bucket Policies, Versionado, Lifecycle y Presigned URLs) — Costo: \$0.00 USD (Free Tier)
- **Lab 02:** S3 privado detrás de CloudFront (OAC) — Costo: \$0.00 USD (Free Tier)
- **Lab 03:** EBS (`gp3`, snapshots, cifrado) y EFS compartido Multi-AZ

## Módulo 05 — Bases de Datos y Caché
- **Lab 01:** RDS en subnet privada con Security Groups encadenados — Requiere verificación Free Tier/costo
- **Lab 02:** DynamoDB (Partition/Sort Keys, GSI, `Query` vs `Scan`, TTL) — Costo: \$0.00 USD (Free Tier)

## Módulo 06 — Serverless e Integración
- **Lab 01:** API Gateway HTTP + Lambda + DynamoDB — Costo: \$0.00 USD (Free Tier)
- **Lab 02:** Desacoplamiento con SQS (DLQ, Visibility Timeout) + SNS Fan-out — Costo: \$0.00 USD (Free Tier)

## Módulo 07 — Observabilidad y Gobernanza
- **Lab 01:** CloudWatch (Metrics, Logs, Alarms) + CloudTrail Event History — Costo: \$0.00 USD (Free Tier)

## Módulo 08 — Infraestructura como Código (IaC)
- **Lab 01:** Fundamentos de CloudFormation (stack YAML y drift detection)
- **Lab 02:** Reconstrucción de arquitectura VPC + cómputo con Terraform
