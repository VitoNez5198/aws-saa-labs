# Lab 03: Gestión de Secretos y Cifrado (SSM Parameter Store, KMS y Secrets Manager)

> **Módulo:** `01 - IAM, Seguridad y Control de Costos`  
> **Dominio SAA-C03:** Design Secure Architectures (30%) + Design Cost-Optimized Architectures (20%)  
> **Servicios usados:** `AWS Systems Manager Parameter Store`, `AWS KMS (alias/aws/ssm)`, `AWS IAM`  
> **Costo estimado:** \$0.00 USD (100% gratuito)  
> **Herramientas:** Consola AWS + AWS CLI (PowerShell)  
> **Duración estimada:** 35–45 minutos

---

## 1. Escenario de Negocio y Objetivo

Una aplicación en producción necesita almacenar su endpoint de base de datos y su contraseña sin exponerlos en código ni pagar sobrecostos innecesarios cuando aún no requiere rotación automática de credenciales.

Al terminar este laboratorio sabrás:
1. Diferenciar cuándo usar **SSM Parameter Store** (\$0.00) frente a **AWS Secrets Manager** (\$0.40/secreto/mes).
2. Almacenar configuraciones jerárquicas (`String` y `SecureString`) cifradas en reposo con la AWS Managed Key `alias/aws/ssm` sin crear una CMK pagada.
3. Entender por qué leer un `SecureString` requiere tanto `ssm:GetParameter` como `kms:Decrypt`.

> **Regla de oro SAA-C03:** Elige **Secrets Manager** cuando el enunciado exija **rotación automática de credenciales** (especialmente RDS/Aurora/Redshift); elige **SSM Parameter Store** para configuraciones jerárquicas o secretos simples al **menor costo**.

---

## 2. Arquitectura del Laboratorio

![Arquitectura del Laboratorio](assets/arquitectura.png)

Fuente editable: [arquitectura.drawio](assets/arquitectura.drawio)

### Flujo y rol de cada servicio
1. **SSM Parameter Store (Estándar):** almacena hasta 10,000 parámetros gratis por región organizados por ruta (`/prod/app/...`).
2. **AWS KMS (`alias/aws/ssm`):** llave administrada por AWS (gratuita) que cifra automáticamente los parámetros de tipo `SecureString`.
3. **Secrets Manager + KMS CMK (comparativa):** mostrados como referencia de arquitectura cuando se necesita rotación nativa (\$0.40/secreto/mes) o Key Policy personalizada (\$1.00/mes por CMK).

---

## 3. Verificación de Costos y Prerrequisitos

| Servicio / Recurso | Tarifa AWS | Free Tier / Gratis | Costo estimado (sesión 1 h) |
| :--- | :--- | :--- | :---: |
| SSM Parameter Store (nivel estándar) | \$0.00 | Gratis hasta 10,000 parámetros | \$0.00 USD |
| AWS Managed Key (`alias/aws/ssm`) | \$0.00 | Gratis permanente | \$0.00 USD |
| Secrets Manager / KMS CMK | \$0.40 / \$1.00 mes | No se crean en este lab | \$0.00 USD |

- **Total estimado:** **\$0.00 USD**
- **Prerrequisitos:** Perfil `lab-admin` en región `us-east-1`.

---

## 4. Desarrollo del Laboratorio

Consulta los comandos en [comandos-cli.ps1](scripts/comandos-cli.ps1).

1. **Parte A:** Crear `/prod/app/db-host` (`String`) y `/prod/app/db-password` (`SecureString`) sin especificar una CMK propia (AWS usa `alias/aws/ssm` gratis).
2. **Parte B:** Consultar el secreto sin `--with-decryption` (ver el texto cifrado) y con `--with-decryption` (ver el valor descifrado).
3. **Parte C:** Recuperar toda la jerarquía de configuración en una sola llamada con `get-parameters-by-path --recursive`.

---

## 5. Pruebas de Verificación

- [ ] **Caso feliz:** `get-parameter --with-decryption` devuelve el valor real de `db-password` y `get-parameters-by-path` lista ambos parámetros.
- [ ] **Caso negativo:** `get-parameter` sin `--with-decryption` nunca entrega el secreto en texto plano.

---

## 6. Mini-Reto de Troubleshooting

**Escenario:** Una instancia EC2 tiene un rol con `ssm:GetParameter` permitido sobre `/prod/app/*`, pero al leer `/prod/app/db-password` con `--with-decryption` recibe `AccessDeniedException`.

<details>
<summary>Pista 1 — Dónde mirar primero</summary>

El parámetro es de tipo `SecureString`, por lo que SSM no solo verifica permisos sobre Parameter Store.

</details>

<details>
<summary>Pista 2 — Qué revisar en la configuración</summary>

Revisa si el IAM Role tiene permiso `kms:Decrypt` sobre la llave KMS utilizada para cifrar el parámetro (y si fuera una CMK propia, revisa también la Key Policy).

</details>

<details>
<summary>Solución explicada</summary>

Para descifrar un `SecureString`, el IAM Role necesita `ssm:GetParameter` **y además** `kms:Decrypt` sobre la clave KMS asociada. Agregar `kms:Decrypt` al rol resuelve el error.

</details>

---

## 7. Limpieza de Recursos (Teardown)

- [ ] Parámetros `/prod/app/db-host` y `/prod/app/db-password` eliminados (`aws ssm delete-parameters`)

---

## 8. Mini-Quiz SAA-C03

**1. Un equipo necesita rotar automáticamente cada 30 días la contraseña de una base Amazon RDS PostgreSQL sin intervención manual. ¿Qué servicio elegir?**
- A) SSM Parameter Store estándar
- B) AWS Secrets Manager
- C) Variables de entorno en EC2 User Data
- D) S3 con SSE-S3

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
Secrets Manager incluye rotación automática nativa integrada con RDS/Aurora mediante Lambda. Parameter Store no rota contraseñas nativamente.

</details>

**2. ¿Cuál es el límite gratuito de parámetros estándar en AWS SSM Parameter Store?**
- A) 100 parámetros por cuenta
- B) 1,000 parámetros globales
- C) 10,000 parámetros estándar por región
- D) Solo es gratis los primeros 12 meses

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** C  
Parameter Store estándar permite hasta 10,000 parámetros gratuitos por región de forma permanente (a diferencia de *Advanced Parameters*, que cobran \$0.05/mes).

</details>

---

## 9. Aprendizajes y Registro

- **Fecha de ejecución:** YYYY-MM-DD
- **Errores encontrados y solución:**
