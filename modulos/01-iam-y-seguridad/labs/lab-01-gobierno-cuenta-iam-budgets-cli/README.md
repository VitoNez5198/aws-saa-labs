# Lab 01: Gobierno de Cuenta, AWS Budgets, CLI y Evaluación de Políticas IAM

> **Módulo:** `01 - IAM, Seguridad y Control de Costos`  
> **Dominio SAA-C03:** Design Secure Architectures + Design Cost-Optimized Architectures  
> **Servicios usados:** `IAM`, `AWS STS`, `AWS Budgets`, `AWS CLI v2`  
> **Costo estimado:** \$0.00 USD (100% gratuito)  
> **Herramientas:** Consola AWS + AWS CLI (PowerShell)  
> **Duración estimada:** 45–60 minutos

---

## 1. Escenario de Negocio y Objetivo

Una startup inicia operaciones en una cuenta AWS nueva y necesita aplicar gobierno mínimo desde el día 1: aislar la cuenta Root, evitar consumos inesperados de créditos mediante alertas tempranas, operar desde terminal con perfiles dedicados y demostrar con pruebas reales que un guardrail (`Explicit Deny`) bloquea acciones críticas incluso cuando existen permisos amplios.

Al terminar este laboratorio sabrás:
1. Auditar o asegurar la cuenta **Root**, activar **MFA** y habilitar acceso a **Billing** para usuarios IAM.
2. Configurar alertas de costo cero y presupuesto mensual en **AWS Budgets**.
3. Operar **AWS CLI v2** en PowerShell mediante perfiles separados (`lab-admin` y `lab-audit`).
4. Comprobar en vivo la regla de evaluación de IAM: `Explicit Deny > Explicit Allow > Implicit Deny`.

> **Regla de oro SAA-C03:** Un `Explicit Deny` en cualquier política aplicable anula siempre cualquier `Allow`, incluso `AdministratorAccess`.

---

## 2. Arquitectura del Laboratorio

![Arquitectura del Laboratorio](assets/arquitectura.png)

Fuente editable: [arquitectura.drawio](assets/arquitectura.drawio)

### Flujo y rol de cada servicio
1. **Cuenta Root:** se usa solo para asegurar Billing, activar MFA y crear el primer usuario administrativo (`lab-admin`).
2. **AWS Budgets y Free Tier Alerts:** vigilan el gasto real y proyectado (*forecasted*) enviando alertas por correo sin ejecutar acciones pagadas.
3. **AWS IAM + STS:** validan la identidad (`get-caller-identity`) y aplican las políticas adjuntas a `lab01-audit-user`.
4. **Evaluación de políticas:** la lectura en S3 pasa por `Explicit Allow` (`ReadOnlyAccess`), mientras `ec2:RunInstances` queda bloqueado por `Explicit Deny` (`Lab01-Deny-EC2-Run`).

---

## 3. Verificación de Costos y Prerrequisitos

| Servicio / Recurso | Tarifa AWS | Free Tier / Gratis | Costo estimado (sesión 1 h) |
| :--- | :--- | :--- | :---: |
| AWS IAM (usuarios, grupos, políticas, llaves) | \$0.00 | Gratis permanente | \$0.00 USD |
| AWS STS (`get-caller-identity`) | \$0.00 | Gratis permanente | \$0.00 USD |
| AWS Budgets (alertas por email) | \$0.00 | Gratis (sin *Budget Actions* automáticas) | \$0.00 USD |
| AWS Cost Explorer (consola) y Free Tier Alerts | \$0.00 | Gratis permanente | \$0.00 USD |
| `ec2:RunInstances --dry-run` (y bloqueado por IAM) | \$0.00 | No crea instancias ni volúmenes | \$0.00 USD |

- **Total estimado:** \$0.00 USD
- **Aprobación requerida:** No (costo \$0.00 USD). Nota: no configurar *Budget Actions* automáticas para mantener el lab en \$0.00 USD.
- **Prerrequisitos:** Cuenta AWS activa y **AWS CLI v2** instalado en Windows (`aws --version`).

---

## 4. Desarrollo del Laboratorio

### Parte A — Auditoría o Configuración Inicial (Root, MFA y AWS Budgets)

*(Si ya completaste estos puntos previamente en tu cuenta, úsalos como checklist rápido de verificación).*

1. Inicia sesión como **Root user** y verifica en **IAM → Dashboard**:
   - MFA activado en Root.
   - Cero Access Keys activas en Root.
2. Ve a **Account** (menú superior derecho) → **IAM User and Role Access to Billing Information** → verifica que esté en **Activated**.
3. Ve a **Billing and Cost Management → Budgets** y verifica o crea:
   - Un presupuesto con plantilla **Zero spend budget** (alerta desde \$0.01 USD).
   - Un **Monthly cost budget** acorde a tus créditos (ej. \$5.00 USD) con alertas por email al 80% real y 100% *forecasted* (sin *Budget Actions*).
4. En **Billing Preferences**, confirma activos **Receive AWS Free Tier alerts** y **Receive CloudWatch billing alerts**.
5. En **IAM**, confirma que tienes un grupo `Admins` (`AdministratorAccess`) y tu usuario diario `lab-admin` con **MFA** activo. **Cierra sesión de Root** e inicia sesión como `lab-admin`.

### Parte B — Perfiles en AWS CLI v2 (`lab-admin`)

En PowerShell, verifica tu instalación y configura o valida tu perfil administrativo:

```powershell
aws --version
aws configure --profile lab-admin
# Region: us-east-1 | Output: json
```

Comprueba tu identidad y los presupuestos de tu cuenta (consulta el script completo en [comandos-cli.ps1](scripts/comandos-cli.ps1)):

```powershell
$ACCOUNT_ID = aws sts get-caller-identity --profile lab-admin --query "Account" --output text
Write-Output "Cuenta activa: $ACCOUNT_ID"
aws budgets describe-budgets --account-id $ACCOUNT_ID --profile lab-admin
```

### Parte C — Práctica de Evaluación IAM (`Explicit Deny > Explicit Allow`)

Crearemos un usuario temporal (`lab01-audit-user`) con `ReadOnlyAccess` más una política de denegación explícita ([deny-ec2-run.json](policies/deny-ec2-run.json)) para probar los tres resultados posibles de IAM sin crear ninguna instancia real.

```powershell
$REGION = "us-east-1"
$PROFILE_ADMIN = "lab-admin"
$PROFILE_AUDIT = "lab-audit"
$TEST_USER = "lab01-audit-user"
$POLICY_FILE = ".\policies\deny-ec2-run.json"

aws iam create-user --user-name $TEST_USER --profile $PROFILE_ADMIN
aws iam attach-user-policy --user-name $TEST_USER --policy-arn "arn:aws:iam::aws:policy/ReadOnlyAccess" --profile $PROFILE_ADMIN

$DENY_ARN = aws iam create-policy `
  --policy-name "Lab01-Deny-EC2-Run" `
  --policy-document "file://$POLICY_FILE" `
  --profile $PROFILE_ADMIN `
  --query "Policy.Arn" --output text

aws iam attach-user-policy --user-name $TEST_USER --policy-arn $DENY_ARN --profile $PROFILE_ADMIN

$KEY_JSON = aws iam create-access-key --user-name $TEST_USER --profile $PROFILE_ADMIN | ConvertFrom-Json
aws configure set aws_access_key_id $KEY_JSON.AccessKey.AccessKeyId --profile $PROFILE_AUDIT
aws configure set aws_secret_access_key $KEY_JSON.AccessKey.SecretAccessKey --profile $PROFILE_AUDIT
aws configure set region $REGION --profile $PROFILE_AUDIT
aws configure set output json --profile $PROFILE_AUDIT
```

---

## 5. Pruebas de Verificación

Ejecuta estas pruebas usando `--profile lab-audit`:

- [ ] **Caso feliz (`Explicit Allow`):** listar buckets con lectura permitida.
  ```powershell
  aws sts get-caller-identity --profile lab-audit
  aws s3 ls --profile lab-audit
  ```
- [ ] **Caso negativo 1 (`Implicit Deny`):** intentar crear un usuario IAM (no está en `ReadOnlyAccess`).
  ```powershell
  aws iam create-user --user-name "no-deberia-existir" --profile lab-audit
  ```
  *Esperado:* `AccessDenied` porque ninguna política concede `iam:CreateUser`.
- [ ] **Caso negativo 2 (`Explicit Deny`):** adjunta temporalmente `AmazonEC2FullAccess` a `lab01-audit-user` y ejecuta `--dry-run`:
  ```powershell
  aws iam attach-user-policy --user-name lab01-audit-user --policy-arn "arn:aws:iam::aws:policy/AmazonEC2FullAccess" --profile lab-admin
  aws ec2 run-instances --image-id ami-0c02fb55956c7d316 --instance-type t2.micro --dry-run --profile lab-audit
  ```
  *Esperado:* `UnauthorizedOperation` indicando explícitamente que la acción fue denegada por una política (`explicit deny`), aunque tenga `AmazonEC2FullAccess`.

---

## 6. Mini-Reto de Troubleshooting

**Escenario:** Un desarrollador necesita probar el lanzamiento de una instancia EC2 de desarrollo. Un compañero le asignó `AdministratorAccess` al usuario `lab01-audit-user` para desbloquearlo rápido, pero al ejecutar `aws ec2 run-instances --dry-run` sigue recibiendo `AccessDenied / UnauthorizedOperation` con mención a *explicit deny in an identity-based policy*.

**Tu tarea:** Diagnosticar por qué falla teniendo `AdministratorAccess` y describir qué cambio mínimo lo corrige.

<details>
<summary>Pista 1 — Dónde mirar primero</summary>

Revisa todas las políticas adjuntas al usuario (y a los grupos a los que pertenezca) con `aws iam list-attached-user-policies --user-name lab01-audit-user --profile lab-admin`.

</details>

<details>
<summary>Pista 2 — Qué revisar en la configuración</summary>

Inspecciona el JSON de la política personalizada adjunta (`aws iam get-policy-version ...`) buscando declaraciones con `"Effect": "Deny"`. Recuerda que `AdministratorAccess` nunca anula un `Deny`.

</details>

<details>
<summary>Solución explicada</summary>

La causa raíz es que `Lab01-Deny-EC2-Run` contiene `"Effect": "Deny"` sobre `"ec2:RunInstances"`. En la evaluación de IAM, **Explicit Deny siempre vence a Explicit Allow** (incluido `AdministratorAccess`).  
Para corregirlo sin sobre-privilegiar, hay que desadjuntar `Lab01-Deny-EC2-Run` (o acotarla con una `Condition` específica) y dejar únicamente los permisos mínimos necesarios en lugar de `AdministratorAccess`.

</details>

---

## 7. Limpieza de Recursos (Teardown)

> **No omitir este paso.** Elimina el usuario temporal, sus llaves y la política creada.

```powershell
# Reemplaza <ACCESS_KEY_ID> si cerraste la variable de sesion
aws iam delete-access-key --user-name lab01-audit-user --access-key-id $KEY_JSON.AccessKey.AccessKeyId --profile lab-admin
aws iam detach-user-policy --user-name lab01-audit-user --policy-arn "arn:aws:iam::aws:policy/ReadOnlyAccess" --profile lab-admin
aws iam detach-user-policy --user-name lab01-audit-user --policy-arn $DENY_ARN --profile lab-admin
# Si adjuntaste AmazonEC2FullAccess en la verificacion, desadjuntala tambien:
aws iam detach-user-policy --user-name lab01-audit-user --policy-arn "arn:aws:iam::aws:policy/AmazonEC2FullAccess" --profile lab-admin
aws iam delete-user --user-name lab01-audit-user --profile $PROFILE_ADMIN
aws iam delete-policy --policy-arn $DENY_ARN --profile $PROFILE_ADMIN
```

- [ ] Access key de `lab01-audit-user` eliminada
- [ ] Usuario `lab01-audit-user` eliminado
- [ ] Política `Lab01-Deny-EC2-Run` eliminada
- [ ] Verificado en **IAM → Users** que solo permanece `lab-admin` (y en **Billing** que no hay cargos)

---

## 8. Mini-Quiz SAA-C03

**1. Un usuario IAM pertenece a un grupo con `PowerUserAccess`, pero también tiene adjunta una política inline que incluye `"Effect": "Deny"` para `s3:DeleteBucket`. ¿Qué ocurre cuando intenta borrar un bucket vacío?**
- A) Puede borrarlo porque `PowerUserAccess` permite todas las acciones de S3.
- B) Falla por `Explicit Deny`, ya que un Deny explícito anula cualquier Allow.
- C) Depende de si el bucket tiene una Bucket Policy con `Allow`.
- D) Solo falla si existe además una SCP en Organizations.

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
En AWS IAM, cualquier `Explicit Deny` en políticas aplicables anula por completo cualquier `Allow` en políticas de identidad o de recurso. Las opciones A, C y D ignoran esa precedencia absoluta.

</details>

**2. Una empresa con 15 cuentas AWS quiere centralizar el inicio de sesión de sus arquitectos y desarrolladores usando su proveedor de identidad corporativo sin crear usuarios IAM en cada cuenta. ¿Qué debe recomendar el arquitecto?**
- A) Crear usuarios IAM idénticos en las 15 cuentas con MFA obligatorio.
- B) Compartir Access Keys del usuario administrativo entre equipos usando Secrets Manager.
- C) Configurar **AWS IAM Identity Center** integrado con el IdP y asignar *Permission Sets*.
- D) Usar la cuenta Root de la organización para asignar permisos diarios.

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** C  
IAM Identity Center es la solución estándar de AWS para acceso humano centralizado multi-cuenta con credenciales temporales. Crear usuarios en 15 cuentas (A) no escala, compartir llaves (B) viola buenas prácticas y usar Root (D) es un riesgo crítico.

</details>

**3. Un equipo necesita recibir un correo electrónico apenas el gasto mensual proyectado de desarrollo supere los \$20 USD, con el menor costo operativo posible. ¿Qué solución cumple el requisito?**
- A) Configurar una alarma de AWS Budgets de tipo costo con umbral *Forecasted* a \$20 USD y notificación por email.
- B) Consultar la API `GetCostAndUsage` de Cost Explorer cada hora desde una función Lambda.
- C) Activar AWS Trusted Advisor Business Support solo para alertas de gasto.
- D) Crear un presupuesto con *Budget Actions* automáticas que detengan todas las instancias cada hora.

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** A  
Las alertas por email/SNS de AWS Budgets soportan gasto real y *forecasted* sin costo. Consultar la API de Cost Explorer cada hora (B) genera cobros por petición, Business Support (C) tiene costo mensual alto y las acciones automáticas cada hora (D) son innecesarias para solo notificar.

</details>

**4. Al intentar crear una alarma de facturación en CloudWatch desde la consola en `sa-east-1` (São Paulo), el ingeniero no encuentra la métrica `EstimatedCharges`. ¿Cuál es la causa?**
- A) Las métricas de facturación de CloudWatch solo están disponibles en `us-east-1` (N. Virginia).
- B) `EstimatedCharges` requiere contratar AWS Enterprise Support.
- C) CloudWatch no registra costos estimados; solo AWS Budgets lo hace.
- D) Debe activar primero AWS CloudTrail en todas las regiones.

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** A  
Las métricas de facturación consolidada de AWS se publican únicamente en `us-east-1`, además de requerir tener habilitadas las alertas de facturación en *Billing Preferences*.

</details>

---

## 9. Aprendizajes y Registro

- **Fecha de ejecución:** YYYY-MM-DD
- **Qué costó más entender o falló en la práctica:**
- **Errores reales encontrados y cómo se resolvieron:**
