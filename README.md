# AWS SAA-C03 Labs — Práctica Estructurada desde Cero

Repositorio personal de estudio y laboratorios prácticos para **AWS Certified Solutions Architect – Associate (SAA-C03)**, estructurado por módulos con enfoque de arquitectura, control estricto de costos, diagramas formales en Draw.io y frontend interactivo.

## Reglas de Trabajo

1. **Verificación de costos primero:** ningún laboratorio se despliega sin desglose previo de costos en USD y aprobación si supera \$0.00.
2. **Orden del roadmap:** avanzar módulo por módulo construyendo base sólida de diseño.
3. **Diagramas en Draw.io:** cada laboratorio incluye su arquitectura editable (`.drawio`) y exportada (`.png`).
4. **Teardown obligatorio:** todo recurso temporal se elimina al cerrar el laboratorio.
5. **Cero secretos en Git:** nunca subir llaves, credenciales ni Account IDs reales.

## Progreso por Módulos

| Módulo | Dominio principal SAA-C03 | Labs listos | Estado |
| :---: | :--- | :---: | :---: |
| 01 | [IAM, Seguridad y Control de Costos](modulos/01-iam-y-seguridad/README.md) | 3/3 | Listo para practicar |
| 02 | [Networking y VPC](modulos/02-networking-vpc/README.md) | 3/3 | Listo para practicar |
| 03 | [Cómputo, Balanceo y Alta Disponibilidad](modulos/03-compute-ec2-asg-elb/README.md) | 3/3 | Listo para practicar |
| 04 | Almacenamiento y CDN | 0/1 | Pendiente |
| 05 | Bases de Datos y Caché | 0/1 | Pendiente |
| 06 | Serverless e Integración | 0/1 | Pendiente |
| 07 | Observabilidad y Gobernanza | 0/1 | Pendiente |
| 08 | Infraestructura como Código (CloudFormation y Terraform) | 0/1 | Pendiente |

## Frontend Interactivo

- **Sitio en línea:** https://vitonez5198.github.io/aws-saa-labs/
- **Uso local:** `npm install && npm run dev`
