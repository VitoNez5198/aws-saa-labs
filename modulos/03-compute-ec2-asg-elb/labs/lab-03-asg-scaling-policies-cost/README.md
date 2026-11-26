# Lab 03 (Módulo 03): Políticas de Auto Scaling, Simulación de Fallo y Costos EC2

> **Módulo:** `03 - Cómputo, Balanceo y Alta Disponibilidad`  
> **Dominio SAA-C03:** Design Cost-Optimized Architectures (20%) + Design Resilient Architectures (26%)  
> **Servicios usados:** `EC2 Auto Scaling`, `Target Tracking`, `CloudWatch Alarms`, `EC2 Modelos de Compra`  
> **Costo estimado:** \$0.00 USD (Free Tier)  
> **Herramientas:** Consola AWS + AWS CLI (PowerShell)  
> **Duración estimada:** 40 minutos

---

## 1. Escenario de Negocio y Objetivo

La plataforma debe escalar automáticamente ante picos de CPU manteniendo el consumo bajo control. Además, el arquitecto debe saber cómo simular un fallo de salud en un Auto Scaling Group sin generar tráfico artificial caro y elegir el modelo de compra EC2 óptimo (On-Demand, Savings Plans, Reserved, Spot o Dedicated Host).

Al terminar este laboratorio sabrás:
1. Configurar una política **Target Tracking** (`ASGAverageCPUUtilization`) y observar las alarmas creadas en CloudWatch.
2. Simular un fallo de instancia con `set-instance-health Unhealthy` y verificar el reemplazo automático.
3. Aplicar el árbol de decisión de precios EC2 en preguntas SAA-C03.

> **Regla de oro SAA-C03:** Prefiere **Target Tracking** por su simplicidad (como un termostato), **Spot** para cargas *stateless/batch* tolerantes a interrupciones (hasta 90% ahorro), y **Compute Savings Plans** para cargas estables flexibles.

---

## 2. Arquitectura del Laboratorio

![Arquitectura del Laboratorio](assets/arquitectura.png)

Fuente editable: [arquitectura.drawio](assets/arquitectura.drawio)

---

## 3. Verificación de Costos y Prerrequisitos

| Servicio / Recurso | Tarifa AWS | Free Tier / Gratis | Costo estimado (sesión 1 h) |
| :--- | :--- | :--- | :---: |
| EC2 Auto Scaling + Target Tracking Policy | \$0.00 | Gratis permanente | \$0.00 USD |
| 2 Alarmas estándar de CloudWatch (auto-creadas) | \$0.00 | 10 alarmas estándar gratis | \$0.00 USD |
| 1x EC2 `t2.micro` / `t3.micro` en ASG (sin ALB) | ~\$0.0116/h | 750 h/mes gratis (12 meses) | \$0.00 USD |

- **Total estimado:** **\$0.00 USD** dentro de Free Tier.
- **Prerrequisitos:** Launch Template del Lab 01 y 2 subnets de tu VPC.

---

## 4. Desarrollo del Laboratorio

Consulta los comandos en [comandos-cli.ps1](scripts/comandos-cli.ps1).

1. **Parte A:** Crear ASG ligero (`Min 1, Desired 1, Max 2`) sin ALB.
2. **Parte B:** Adjuntar política **Target Tracking** al 50% de CPU promedio e inspeccionar las alarmas creadas automáticamente en CloudWatch.
3. **Parte C:** Simular fallo marcando la instancia como `Unhealthy` (`aws autoscaling set-instance-health`) y observar el evento de reemplazo en `describe-scaling-activities`.

---

## 5. Pruebas de Verificación

- [ ] **Caso feliz:** `describe-alarms` muestra las alarmas High/Low creadas automáticamente por Target Tracking.
- [ ] **Caso de resiliencia:** tras marcar `Unhealthy`, `describe-scaling-activities` registra la terminación de la instancia fallida y el lanzamiento del reemplazo.

---

## 6. Mini-Reto de Troubleshooting

**Escenario:** Un ASG lanza y termina instancias continuamente en pocos minutos (*flapping*) y las nuevas instancias son marcadas `Unhealthy` antes de terminar su script de inicio.

<details>
<summary>Pista 1 — Dónde mirar primero</summary>

Revisa el tiempo que tarda en arrancar tu app frente al `HealthCheckGracePeriod` y el `InstanceWarmup` del ASG.

</details>

<details>
<summary>Pista 2 — Qué revisar en la política</summary>

Si el `HealthCheckGracePeriod` (ej. 30 s) es menor que el tiempo real de arranque (ej. 120 s), el ASG mata instancias sanas que aún están iniciando.

</details>

<details>
<summary>Solución explicada</summary>

Aumenta `HealthCheckGracePeriod` para cubrir el arranque completo de la app y configura el warmup de Target Tracking (o usa una Golden AMI para arrancar en segundos).

</details>

---

## 7. Limpieza de Recursos (Teardown)

- [ ] ASG eliminado con `--force-delete` (elimina automáticamente el ASG, las instancias y las alarmas Target Tracking asociadas)

---

## 8. Mini-Quiz SAA-C03

**1. Una aplicación stateless procesa colas de video batch que pueden reanudarse si una máquina se interrumpe con aviso de 2 minutos. ¿Qué opción EC2 maximiza el ahorro?**
- A) On-Demand Instances
- B) Spot Instances (hasta 90% descuento)
- C) Dedicated Hosts
- D) Reserved Instances con pago total por adelantado para 1 día

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
**Spot Instances** ofrece hasta 90% de descuento frente a On-Demand para cargas flexibles o tolerantes a interrupciones.

</details>

**2. Una empresa necesita licenciar software propietario por socket/core físico debido a requisitos contractuales estrictos. ¿Qué opción de EC2 elegir?**
- A) EC2 Dedicated Hosts
- B) EC2 Spot Instances
- C) On-Demand compartido
- D) AWS Fargate

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** A  
**Dedicated Hosts** proporciona servidores físicos dedicados con visibilidad de sockets y cores físicos para licencias BYOL.

</details>
