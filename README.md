# AWS SAA-C03 Labs — Práctica Estructurada desde Cero

Repositorio personal de estudio y laboratorios prácticos para **AWS Certified Solutions Architect – Associate (SAA-C03)**, estructurado por módulos con enfoque de arquitectura, control estricto de costos y diagramas formales en Draw.io.

## Reglas de Trabajo

1. **Verificación de costos primero:** ningún laboratorio se despliega sin desglose previo de costos en USD y aprobación si supera \$0.00.
2. **Orden del roadmap:** avanzar módulo por módulo construyendo base sólida de diseño.
3. **Diagramas en Draw.io:** cada laboratorio incluye su arquitectura editable (`.drawio`) y exportada (`.png`).
4. **Teardown obligatorio:** todo recurso temporal se elimina al cerrar el laboratorio.
5. **Cero secretos en Git:** nunca subir llaves, credenciales ni Account IDs reales.

## Progreso por Módulos

| Módulo | Dominio principal SAA-C03 | Estado |
| :---: | :--- | :---: |
| 01 | [IAM, Seguridad y Control de Costos](modulos/01-iam-y-seguridad/README.md) | En curso |
| 02 | Networking y VPC | Pendiente |
| 03 | Cómputo, Balanceo y Alta Disponibilidad | Pendiente |
| 04 | Almacenamiento y CDN | Pendiente |
| 05 | Bases de Datos y Caché | Pendiente |
| 06 | Serverless e Integración | Pendiente |
| 07 | Observabilidad y Gobernanza | Pendiente |
| 08 | Infraestructura como Código (CloudFormation y Terraform) | Pendiente |

## Estructura

```text
aws-saa-labs/
├── README.md
├── ROADMAP.md
├── bitacora/
│   └── 2026-11.md
└── modulos/
    └── 01-iam-y-seguridad/
        ├── README.md
        ├── notas/
        └── labs/
```
