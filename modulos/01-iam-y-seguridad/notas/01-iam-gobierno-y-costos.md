# IAM, Gobierno de Cuenta y Control de Costos (SAA-C03)

## 1. Identidades en AWS: qué elegir según el escenario

| Opción | Uso recomendado | Criterio SAA-C03 |
| :--- | :--- | :--- |
| **Cuenta Root** | Crear cuenta, configurar Billing, tareas puntuales irremplazables | Activar MFA, eliminar Access Keys y no usar en operación diaria. |
| **IAM Users** | Uso excepcional en cuentas individuales o integraciones legacy sin federación | Evitar credenciales de larga duración cuando exista alternativa con roles o SSO. |
| **IAM Identity Center (SSO)** | Acceso humano multi-cuenta o integrado con IdP corporativo | Respuesta preferida en exámenes cuando preguntan por acceso centralizado de empleados a varias cuentas. |
| **IAM Roles + AWS STS** | Servicios AWS (EC2, Lambda), acceso cross-account y federación | Entregar credenciales temporales (`AssumeRole`) en vez de llaves estáticas. |

## 2. Orden de evaluación de políticas IAM (en una sola cuenta)

Cuando una identidad hace una llamada a la API de AWS, la decisión sigue esta jerarquía estricta:

1. **Explicit Deny:** cualquier `Effect: "Deny"` aplicable gana siempre, sin excepciones.
2. **Organizations SCP / Permission Boundary:** actúan como techo máximo permitido (si no lo permiten, se deniega aunque la política IAM diga `Allow`).
3. **Explicit Allow:** debe existir al menos un `Effect: "Allow"` en la política de identidad o de recurso (en la misma cuenta basta cualquiera de los dos; en cross-account deben permitir ambos).
4. **Implicit Deny:** si ninguna regla aplica, AWS deniega por defecto.

## 3. Control de costos: AWS Budgets vs Cost Explorer vs Billing Alarms

| Herramienta | Función principal | Costo |
| :--- | :--- | :--- |
| **AWS Budgets** | Define umbrales de gasto o uso (real o *forecasted*) y envía alertas por email/SNS | Alertas por email/SNS: **gratis** (acciones automáticas cobran después de 2/día). |
| **AWS Cost Explorer** | Analiza histórico de gasto (hasta 12–13 meses) y proyecta tendencia futura | Consulta visual en consola: **gratis** (API `GetCostAndUsage` cobra \$0.01 por petición). |
| **CloudWatch Billing Alarms** | Alarma basada en métrica `EstimatedCharges` (disponible en `us-east-1`) | Gratis dentro de las 10 alarmas estándar de Free Tier. |
| **Free Tier Usage Alerts** | Notificación automática al acercarse al 85% y 100% de límites Free Tier | **Gratis**. |

## 4. Trampas típicas en el examen SAA-C03

1. **Usuario con `AdministratorAccess` que recibe `AccessDenied`:** revisar si existe un `Explicit Deny` en otra política adjunta, un Permission Boundary restrictivo o una SCP en AWS Organizations.
2. **Notificaciones de presupuesto vs corte automático de recursos:** AWS Budgets avisa por defecto, no apaga instancias EC2 automáticamente a menos que se configuren *Budget Actions* explícitas.
3. **Métrica de Billing en CloudWatch:** las métricas de facturación consolidada viven únicamente en la región `us-east-1` (N. Virginia).
