import type { LabDefinition, ModuleCatalogEntry } from '../../types/lab';
import { lab01GobiernoCuenta } from './lab-01-gobierno-cuenta';

export const LABS: LabDefinition[] = [lab01GobiernoCuenta];

export const MODULES_CATALOG: ModuleCatalogEntry[] = [
  {
    moduleNumber: '01',
    title: 'IAM, Seguridad y Control de Costos',
    domain: 'Secure + Cost-Optimized',
    labs: [
      {
        id: 'lab-01-gobierno-cuenta',
        labNumber: 'Lab 01',
        title: 'Gobierno de Cuenta, Budgets, CLI y Evaluación IAM',
        costLabel: 'USD 0.00',
        ready: true,
      },
      {
        id: 'lab-02-iam-roles-sts',
        labNumber: 'Lab 02',
        title: 'IAM Roles para EC2, STS AssumeRole y Políticas JSON',
        costLabel: 'USD 0.00 (Free Tier)',
        ready: false,
      },
      {
        id: 'lab-03-secretos-cifrado',
        labNumber: 'Lab 03',
        title: 'SSM Parameter Store, KMS y Secrets Manager',
        costLabel: 'USD 0.00 / Aprobación',
        ready: false,
      },
    ],
  },
  {
    moduleNumber: '02',
    title: 'Networking y VPC',
    domain: 'Secure + Resilient',
    labs: [
      {
        id: 'lab-04-vpc-multi-az',
        labNumber: 'Lab 01',
        title: 'Diseño de VPC Multi-AZ (Subnets, IGW, Route Tables)',
        costLabel: 'USD 0.00',
        ready: false,
      },
      {
        id: 'lab-05-sg-nacl-endpoints',
        labNumber: 'Lab 02',
        title: 'Security Groups vs NACLs y VPC Gateway Endpoint S3',
        costLabel: 'USD 0.00',
        ready: false,
      },
    ],
  },
  {
    moduleNumber: '03',
    title: 'Cómputo, Balanceo y Alta Disponibilidad',
    domain: 'Resilient + High-Performing',
    labs: [
      {
        id: 'lab-06-ec2-imdsv2',
        labNumber: 'Lab 01',
        title: 'EC2, User Data, AMIs e IMDSv2',
        costLabel: 'USD 0.00 (Free Tier)',
        ready: false,
      },
      {
        id: 'lab-07-alb-asg',
        labNumber: 'Lab 02',
        title: 'Application Load Balancer + Auto Scaling Group Multi-AZ',
        costLabel: 'Requiere aprobación',
        ready: false,
      },
    ],
  },
  {
    moduleNumber: '04',
    title: 'Almacenamiento y CDN',
    domain: 'High-Performing + Cost-Optimized',
    labs: [
      {
        id: 'lab-08-s3-lifecycle',
        labNumber: 'Lab 01',
        title: 'Amazon S3: Policies, Versionado, Lifecycle y Presigned URLs',
        costLabel: 'USD 0.00 (Free Tier)',
        ready: false,
      },
    ],
  },
  {
    moduleNumber: '05',
    title: 'Bases de Datos y Caché',
    domain: 'Resilient + High-Performing',
    labs: [
      {
        id: 'lab-09-dynamodb',
        labNumber: 'Lab 01',
        title: 'DynamoDB: Partition/Sort Keys, GSI, Query vs Scan y TTL',
        costLabel: 'USD 0.00 (Free Tier)',
        ready: false,
      },
    ],
  },
  {
    moduleNumber: '06',
    title: 'Serverless e Integración',
    domain: 'Resilient + High-Performing',
    labs: [
      {
        id: 'lab-10-apigw-lambda',
        labNumber: 'Lab 01',
        title: 'API Gateway HTTP + AWS Lambda + DynamoDB',
        costLabel: 'USD 0.00 (Free Tier)',
        ready: false,
      },
    ],
  },
  {
    moduleNumber: '07',
    title: 'Observabilidad y Gobernanza',
    domain: 'Secure + Operational',
    labs: [
      {
        id: 'lab-11-cw-cloudtrail',
        labNumber: 'Lab 01',
        title: 'CloudWatch Alarms + CloudTrail Event History',
        costLabel: 'USD 0.00 (Free Tier)',
        ready: false,
      },
    ],
  },
  {
    moduleNumber: '08',
    title: 'Infraestructura como Código (IaC)',
    domain: 'Operational + Resilient',
    labs: [
      {
        id: 'lab-12-cloudformation-terraform',
        labNumber: 'Lab 01',
        title: 'CloudFormation y Terraform sobre VPC',
        costLabel: 'USD 0.00',
        ready: false,
      },
    ],
  },
];

export function findLabById(labId: string): LabDefinition {
  return LABS.find((lab) => lab.id === labId) ?? LABS[0];
}
