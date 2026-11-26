# Lab 02: IAM Roles para EC2, AWS STS (AssumeRole) y Políticas JSON de Menor Privilegio

> **Módulo:** `01 - IAM, Seguridad y Control de Costos`  
> **Dominio SAA-C03:** Design Secure Architectures (30%)  
> **Servicios usados:** `IAM (Roles, Policies, Instance Profile)`, `AWS STS`, `EC2`, `S3`  
> **Costo estimado:** \$0.00 USD (Free Tier)  
> **Herramientas:** Consola AWS + AWS CLI (PowerShell)  
> **Duración estimada:** 45–60 minutos

---

## 1. Escenario de Negocio y Objetivo

Una aplicación desplegada en Amazon EC2 necesita leer archivos de configuración desde un bucket S3 privado. El equipo de seguridad prohíbe guardar `AWS_ACCESS_KEY_ID` y `AWS_SECRET_ACCESS_KEY` en archivos o variables de entorno dentro del servidor.

Al terminar este laboratorio sabrás:
1. Diferenciar entre **Trust Policy** (*quién puede asumir el rol*) y **Permissions Policy** (*qué acciones permite*).
2. Escribir una política JSON con ARNs distintos para bucket (`ListBucket`) y objetos (`GetObject` con `/*`).
3. Adjuntar un **IAM Role** a una instancia **EC2** en ejecución y comprobar las credenciales temporales de **AWS STS** vía IMDSv2.

> **Regla de oro SAA-C03:** Cuando una aplicación en EC2, Lambda o ECS necesita acceder a otro servicio AWS, la respuesta es siempre un **IAM Role** con credenciales temporales vía STS, nunca Access Keys estáticas.

---

## 2. Arquitectura del Laboratorio

![Arquitectura del Laboratorio](assets/arquitectura.png)

Fuente editable: [arquitectura.drawio](assets/arquitectura.drawio)

### Flujo y rol de cada servicio
1. **EC2 Instance:** solicita credenciales temporales al endpoint local IMDSv2 (`169.254.169.254`).
2. **AWS STS + IAM Role:** validan la Trust Policy de `ec2.amazonaws.com` y entregan credenciales temporales rotadas automáticamente.
3. **Amazon S3:** permite listar y descargar objetos del bucket específico, mientras rechaza escrituras (`PutObject`) por `Implicit Deny`.

---

## 3. Verificación de Costos y Prerrequisitos

| Servicio / Recurso | Tarifa AWS | Free Tier / Gratis | Costo estimado (sesión 1 h) |
| :--- | :--- | :--- | :---: |
| IAM Roles, Policies, Instance Profiles y STS | \$0.00 | Gratis permanente | \$0.00 USD |
| Amazon S3 (1 bucket + 1 archivo < 1 KB) | \$0.023/GB-mes | 5 GB gratis (12 meses) / < \$0.001 | \$0.00 USD |
| EC2 `t2.micro` / `t3.micro` (~30 min) | ~\$0.0116/h | 750 h/mes gratis (12 meses) | \$0.00 USD |
| IPv4 pública en EC2 | \$0.005/h | 750 h/mes gratis (12 meses) | \$0.00 USD (~\$0.005 sin Free Tier) |

- **Total estimado:** **\$0.00 USD** dentro de Free Tier (o ~\$0.01 USD si la cuenta superó los 12 meses de Free Tier).
- **Prerrequisitos:** Perfil `lab-admin` en región `us-east-1`.

---

## 4. Desarrollo del Laboratorio

Consulta todos los comandos listos en [comandos-cli.ps1](scripts/comandos-cli.ps1) y la política base en [s3-readonly-bucket.json](policies/s3-readonly-bucket.json).

1. **Parte A:** Crear el bucket S3 privado y subir `nota.txt`.
2. **Parte B:** Crear la política personalizada (`s3:ListBucket` sobre el bucket y `s3:GetObject` sobre `/*`), crear el rol `Lab02-EC2-S3ReadOnly-Role` para `ec2.amazonaws.com` y asociar el Instance Profile.
3. **Parte C:** Lanzar una EC2 `t2.micro` / `t3.micro` **sin rol** (usando EC2 Instance Connect para no crear llaves `.pem`), comprobar el fallo `Unable to locate credentials`, y luego adjuntar el rol en caliente sin reiniciar la instancia.

---

## 5. Pruebas de Verificación

- [ ] **Caso feliz:** dentro de la EC2, `aws sts get-caller-identity` devuelve `assumed-role/Lab02-EC2-S3ReadOnly-Role` y `aws s3 cp s3://<BUCKET>/nota.txt -` muestra el contenido.
- [ ] **Caso negativo:** intentar escribir en el bucket (`aws s3 cp ... s3://<BUCKET>/prueba.txt`) devuelve `AccessDenied`.

---

## 6. Mini-Reto de Troubleshooting

**Escenario:** El ingeniero adjuntó el rol a la EC2; `aws s3 ls s3://<BUCKET>` funciona, pero `aws s3 cp s3://<BUCKET>/nota.txt .` falla con `AccessDenied`.

<details>
<summary>Pista 1 — Dónde mirar primero</summary>

Revisa la sección `Resource` de la declaración que concede `s3:GetObject` dentro de la política JSON adjunta al rol.

</details>

<details>
<summary>Pista 2 — Qué revisar en la configuración</summary>

En S3, `ListBucket` apunta al ARN del bucket (`arn:aws:s3:::mi-bucket`), pero `GetObject` actúa sobre objetos dentro del bucket (`/*`).

</details>

<details>
<summary>Solución explicada</summary>

Falta el sufijo `/*` en el ARN del recurso para `s3:GetObject` (`arn:aws:s3:::mi-bucket/*`). Sin `/*`, la acción aplica al nivel bucket y no a los objetos individuales.

</details>

---

## 7. Limpieza de Recursos (Teardown)

- [ ] Instancia EC2 terminada (`terminate-instances`)
- [ ] Objetos y bucket S3 eliminados (`aws s3 rm --recursive` + `aws s3 rb`)
- [ ] Instance Profile, IAM Role y Policy eliminados
- [ ] Verificado en Consola que no quedan instancias ni volúmenes EBS activos

---

## 8. Mini-Quiz SAA-C03

**1. Una app en EC2 lee datos de DynamoDB usando Access Keys guardadas en `/home/ec2-user/.aws/credentials`. ¿Cómo mejorar la seguridad sin cambiar el código de la app?**
- A) Mover las llaves a una variable de entorno del sistema operativo.
- B) Asignar un IAM Role a la instancia EC2 mediante un Instance Profile y eliminar las Access Keys locales.
- C) Cifrar el archivo de credenciales con KMS y dejarlo en la instancia.
- D) Usar la cuenta Root para generar Access Keys nuevas cada semana.

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
Los SDKs de AWS consultan automáticamente el endpoint IMDSv2 de la EC2 cuando no hay llaves locales, obteniendo credenciales temporales vía STS sin cambios de código.

</details>

**2. ¿Qué parte de un IAM Role define qué servicio o cuenta de AWS tiene permiso para ejecutar `sts:AssumeRole`?**
- A) Permissions Policy
- B) Trust Policy
- C) Resource Policy de S3
- D) Permission Boundary

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
La **Trust Policy** define el `Principal` confiable (ej. `ec2.amazonaws.com`) autorizado para asumir el rol; la Permissions Policy define qué puede hacer el rol una vez asumido.

</details>

---

## 9. Aprendizajes y Registro

- **Fecha de ejecución:** YYYY-MM-DD
- **Errores encontrados y solución:**
