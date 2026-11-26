# Lab 01 (Módulo 03): EC2, Launch Templates, User Data, Golden AMI e IMDSv2

> **Módulo:** `03 - Cómputo, Balanceo y Alta Disponibilidad`  
> **Dominio SAA-C03:** Design Resilient Architectures (26%) + Design Secure Architectures (30%)  
> **Servicios usados:** `Amazon EC2`, `Launch Templates`, `User Data`, `AMI / EBS Snapshot`, `IMDSv2`, `SSM Parameter Store`  
> **Costo estimado:** \$0.00 USD (Free Tier)  
> **Herramientas:** Consola AWS + AWS CLI (PowerShell)  
> **Duración estimada:** 45 minutos

---

## 1. Escenario de Negocio y Objetivo

El equipo necesita estandarizar el despliegue de servidores web en instancias EC2 reutilizables, protegiendo las credenciales temporales de la instancia contra vulnerabilidades SSRF mediante **IMDSv2** obligatorio, y comparando el arranque con **User Data** frente a una **Golden AMI** preconfigurada.

Al terminar este laboratorio sabrás:
1. Consultar la última AMI oficial desde **SSM Parameter Store** sin hardcodear IDs obsoletos.
2. Crear un **Launch Template** exigiendo `HttpTokens=required` (**IMDSv2**).
3. Generar una **Golden AMI** y limpiar correctamente AMI + Snapshot EBS subyacente.

> **Regla de oro SAA-C03:** Para proteger metadatos y roles IAM en EC2 contra ataques SSRF, exige siempre **IMDSv2** (`HttpTokens=required`). Para escalar rápido en Auto Scaling Groups, preconfigura el software en una **Golden AMI**.

---

## 2. Arquitectura del Laboratorio

![Arquitectura del Laboratorio](assets/arquitectura.png)

Fuente editable: [arquitectura.drawio](assets/arquitectura.drawio)

---

## 3. Verificación de Costos y Prerrequisitos

| Servicio / Recurso | Tarifa AWS | Free Tier / Gratis | Costo estimado (sesión 1 h) |
| :--- | :--- | :--- | :---: |
| SSM Parameter público (AMI AL2023) y Launch Template | \$0.00 | Gratis permanente | \$0.00 USD |
| EC2 `t2.micro` / `t3.micro` + EBS `gp3` 8 GB (~30 min) | ~\$0.0116/h | 750 h/mes + 30 GB gratis (12 meses) | \$0.00 USD |
| IPv4 pública + Snapshot temporal Golden AMI | \$0.005/h / \$0.05/GB-mes | 750 h IPv4 / 1 GB snapshot Free Tier (< \$0.001 por 30 min) | \$0.00 USD |

- **Total estimado:** **\$0.00 USD** dentro de Free Tier (~USD 0.02 si tu cuenta superó los 12 meses de Free Tier).
- **Prerrequisitos:** Una VPC con subnet pública (puedes usar la default o la del Módulo 02) y perfil `lab-admin`.

---

## 4. Desarrollo del Laboratorio

Consulta todos los comandos listos en [comandos-cli.ps1](scripts/comandos-cli.ps1).

1. **Parte A:** Consultar la AMI oficial de Amazon Linux 2023 en SSM y crear el Security Group HTTP 80.
2. **Parte B:** Crear el **Launch Template** con User Data y `MetadataOptions: HttpTokens=required`.
3. **Parte C:** Lanzar la EC2, probar IMDSv1 (bloqueado) vs IMDSv2, y crear la **Golden AMI**.

---

## 5. Pruebas de Verificación

- [ ] **Caso feliz:** `http://<PUBLIC_IP>` responde con el Instance ID y la AZ obtenidos vía IMDSv2.
- [ ] **Caso de seguridad:** dentro de la EC2, `curl -i http://169.254.169.254/latest/meta-data/` (IMDSv1 sin token) devuelve `401 Unauthorized`.

---

## 6. Mini-Reto de Troubleshooting

**Escenario:** Un script antiguo de monitoreo dentro de la EC2 intenta consultar `http://169.254.169.254/latest/meta-data/instance-id` y comienza a fallar con `401 Unauthorized` tras aplicar un nuevo Launch Template.

<details>
<summary>Pista 1 — Dónde mirar primero</summary>

Revisa las `MetadataOptions` configuradas en el Launch Template o en la instancia (`describe-instances`).

</details>

<details>
<summary>Pista 2 — Qué exige IMDSv2</summary>

IMDSv2 (`HttpTokens=required`) rechaza peticiones `GET` directas sin cabecera de token de sesión generado por `PUT`.

</details>

<details>
<summary>Solución explicada</summary>

El Launch Template exige `HttpTokens=required` (IMDSv2). La solución segura es actualizar el script para obtener primero el token con `PUT http://169.254.169.254/latest/api/token` (con `X-aws-ec2-metadata-token-ttl-seconds`) y enviarlo en `X-aws-ec2-metadata-token`, en lugar de volver a IMDSv1 inseguro.

</details>

---

## 7. Limpieza de Recursos (Teardown)

- [ ] Instancia EC2 terminada
- [ ] Golden AMI deregistrada (`deregister-image`) **y** Snapshot EBS eliminado (`delete-snapshot`)
- [ ] Launch Template y Security Group eliminados

---

## 8. Mini-Quiz SAA-C03

**1. Un Auto Scaling Group tarda 7 minutos en dejar lista cada nueva instancia porque User Data compila dependencias desde cero. ¿Cómo reducir el tiempo de arranque a menos de 1 minuto?**
- A) Aumentar el tamaño del disco EBS a 500 GB.
- B) Preinstalar el software en una Golden AMI y referenciarla en el Launch Template.
- C) Cambiar el tipo de instancia a `t2.nano`.
- D) Desactivar los Health Checks del ASG.

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
Una Golden AMI ya contiene el sistema operativo y dependencias instaladas, reduciendo drásticamente el tiempo de boot del Auto Scaling Group.

</details>

**2. ¿Qué configuración en EC2 bloquea peticiones SSRF simples contra el servicio de metadatos y sus credenciales IAM?**
- A) Deshabilitar Security Groups de salida.
- B) Exigir IMDSv2 (`HttpTokens=required`).
- C) Habilitar Terminate Protection.
- D) Usar User Data en texto plano.

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
IMDSv2 requiere una petición `PUT` previa con cabecera especial para emitir un token de sesión, mitigando ataques SSRF basados en `GET` simples.

</details>
