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
- **Lab 02:** [IAM Roles para EC2, AWS STS (AssumeRole) y Políticas JSON](modulos/01-iam-y-seguridad/labs/lab-02-iam-roles-ec2-sts/README.md) — Costo: \$0.00 USD (Free Tier)
- **Lab 03:** [Secretos y Cifrado: SSM Parameter Store, KMS y Secrets Manager](modulos/01-iam-y-seguridad/labs/lab-03-secretos-ssm-kms/README.md) — Costo: \$0.00 USD

## Módulo 02 — Networking y VPC
- **Lab 01:** [Diseño de VPC Multi-AZ (Subnets públicas/privadas, IGW y Route Tables)](modulos/02-networking-vpc/labs/lab-01-vpc-multi-az/README.md) — Costo: \$0.00 USD
- **Lab 02:** [Security Groups vs NACLs y VPC Gateway Endpoint a S3](modulos/02-networking-vpc/labs/lab-02-sg-nacl-gateway-endpoint/README.md) — Costo: \$0.00 USD
- **Lab 03:** [VPC Peering (No-Transitividad) y Acceso sin SSH con SSM Session Manager](modulos/02-networking-vpc/labs/lab-03-vpc-peering-ssm/README.md) — Costo: \$0.00 USD

## Módulo 03 — Cómputo, Balanceo y Alta Disponibilidad
- **Lab 01:** [EC2, Launch Templates, User Data, Golden AMI e IMDSv2](modulos/03-compute-ec2-asg-elb/labs/lab-01-ec2-launch-template-imdsv2/README.md) — Costo: \$0.00 USD (Free Tier)
- **Lab 02:** [Application Load Balancer, Target Groups y ASG Multi-AZ](modulos/03-compute-ec2-asg-elb/labs/lab-02-alb-target-group-asg/README.md) — Costo: \$0.00 USD Free Tier (~\$0.03 USD/h sin Free Tier — requiere aprobación)
- **Lab 03:** [Políticas de Auto Scaling, Simulación de Fallo y Costos EC2](modulos/03-compute-ec2-asg-elb/labs/lab-03-asg-scaling-policies-cost/README.md) — Costo: \$0.00 USD (Free Tier)

## Módulo 04 — Almacenamiento y CDN
- **Lab 01:** Amazon S3 (Bucket Policies, Versionado, Lifecycle y Presigned URLs) — Costo: \$0.00 USD (Free Tier)

## Módulo 05 — Bases de Datos y Caché
- **Lab 01:** DynamoDB (Partition/Sort Keys, GSI, `Query` vs `Scan`, TTL) — Costo: \$0.00 USD (Free Tier)

## Módulo 06 — Serverless e Integración
- **Lab 01:** API Gateway HTTP + Lambda + DynamoDB — Costo: \$0.00 USD (Free Tier)

## Módulo 07 — Observabilidad y Gobernanza
- **Lab 01:** CloudWatch (Metrics, Logs, Alarms) + CloudTrail Event History — Costo: \$0.00 USD (Free Tier)

## Módulo 08 — Infraestructura como Código (IaC)
- **Lab 01:** CloudFormation y Terraform sobre VPC — Costo: \$0.00 USD
