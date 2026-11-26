# Lab 02 (Módulo 03): Application Load Balancer, Target Groups y ASG Multi-AZ

> **Módulo:** `03 - Cómputo, Balanceo y Alta Disponibilidad`  
> **Dominio SAA-C03:** Design Resilient Architectures (26%) + Design High-Performing Architectures (24%)  
> **Servicios usados:** `Application Load Balancer (ALB)`, `Target Groups`, `Auto Scaling Group`, `EC2`, `Security Groups`  
> **Costo estimado:** \$0.00 USD (Free Tier primeros 12 meses) / ~\$0.03 USD por 1 h fuera de Free Tier (**requiere aprobación**)  
> **Herramientas:** Consola AWS + AWS CLI (PowerShell)  
> **Duración estimada:** 45–60 minutos

---

## 1. Escenario de Negocio y Objetivo

La aplicación web no puede depender de una sola instancia EC2. Debemos publicar un único punto de entrada HTTP mediante un **Application Load Balancer** en 2 Zonas de Disponibilidad, ocultar las instancias detrás de un Security Group que acepte tráfico únicamente desde el ALB, y garantizar auto-recuperación ante caídas con un **Auto Scaling Group**.

Al terminar este laboratorio sabrás:
1. Encadenar `SG-ALB` → `SG-EC2` para impedir acceso directo a las instancias saltándose el balanceador.
2. Configurar **Health Checks de tipo ELB** en un Auto Scaling Group Multi-AZ.
3. Diferenciar **ALB (Capa 7)** vs **NLB (Capa 4)** vs **GWLB (Capa 3/4)**.

> **Regla de oro SAA-C03:** Usa **ALB** para HTTP/HTTPS (enrutamiento por Path/Host/Header), **NLB** para TCP/UDP de ultrabaja latencia o IP estática, y configura siempre **ELB Health Check** en el ASG para reemplazar instancias cuya app web falle aunque el SO siga encendido.

---

## 2. Arquitectura del Laboratorio

![Arquitectura del Laboratorio](assets/arquitectura.png)

Fuente editable: [arquitectura.drawio](assets/arquitectura.drawio)

---

## 3. Verificación de Costos y Prerrequisitos

| Servicio / Recurso | Tarifa AWS | Free Tier / Gratis | Costo estimado (sesión 1 h) |
| :--- | :--- | :--- | :---: |
| Application Load Balancer (1 h) | \$0.0225/h + LCU | 750 h/mes gratis (primeros 12 meses) | \$0.00 USD (~\$0.025 sin Free Tier) |
| 2x EC2 `t2.micro` / `t3.micro` (1 h) | ~\$0.0116/h c/u | 750 h/mes total gratis (primeros 12 meses) | \$0.00 USD (~\$0.023 sin Free Tier) |
| Target Group, ASG y Security Groups | \$0.00 | Gratis permanente | \$0.00 USD |

- **Total estimado:** **\$0.00 USD** en Free Tier / **~\$0.03–\$0.05 USD por 1 hora** si tu cuenta superó los 12 meses de Free Tier. **Un ALB olvidado encendido todo el mes cuesta ~\$16.50 USD**, por eso el teardown es crítico.
- **Prerrequisitos:** Launch Template del Lab 01 (asegurando que sus NetworkInterfaces usen `SG-EC2` o creando versión v2 con `SG-EC2`) y 2 subnets en distintas AZs (`us-east-1a`, `us-east-1b`).

---

## 4. Desarrollo del Laboratorio

Consulta los comandos en [comandos-cli.ps1](scripts/comandos-cli.ps1).

1. **Parte A:** Crear `SG-ALB` (puerto 80) y `SG-EC2` (puerto 80 solo desde `SG-ALB`).
2. **Parte B:** Crear el Target Group, el ALB internet-facing en 2 AZs y el Listener HTTP 80.
3. **Parte C:** Crear el ASG Multi-AZ (`Min 2, Desired 2, Max 3`) con `--health-check-type ELB` y verificar distribución en ambas AZs.

---

## 5. Pruebas de Verificación

- [ ] **Caso feliz:** consultar `http://<ALB_DNS>` repetidas veces alterna entre instancias de AZ-a y AZ-b.
- [ ] **Prueba de resiliencia:** terminar 1 instancia EC2 a mano y verificar que el ASG lanza su reemplazo automáticamente para mantener `Desired = 2`.

---

## 6. Mini-Reto de Troubleshooting

**Escenario:** El ALB y el ASG están activos, pero todas las instancias aparecen como `Unhealthy` en el Target Group y el ALB responde `502 Bad Gateway` / `504 Gateway Timeout`.

<details>
<summary>Pista 1 — Dónde mirar primero</summary>

Revisa dos puntos: el Security Group de las instancias (`SG-EC2`) y el path de Health Check configurado en el Target Group.

</details>

<details>
<summary>Pista 2 — Qué comprobar</summary>

¿`SG-EC2` permite tráfico entrante en el puerto del Target Group desde el Security Group `SG-ALB`? ¿El endpoint `/health` o `/` devuelve HTTP `200`?

</details>

<details>
<summary>Solución explicada</summary>

Si `SG-EC2` no autoriza el puerto 80 desde `SG-ALB`, el Health Check del ALB falla por timeout y marca las instancias `Unhealthy`. La segunda causa común es configurar un Health Check path (ej. `/healthz`) que devuelve `404` en la app cuando el Target Group esperaba `200`.

</details>

---

## 7. Limpieza de Recursos (Teardown)

- [ ] ASG eliminado con `--force-delete`
- [ ] Listener y ALB eliminados (primero el ALB antes del Target Group)
- [ ] Target Group y ambos Security Groups eliminados
- [ ] Verificado en **EC2 → Load Balancers** y **Instances** que todo quedó en 0

---

## 8. Mini-Quiz SAA-C03

**1. Una app tras un ALB necesita registrar la dirección IP real del cliente que hace la petición HTTP. ¿Dónde viene esa IP?**
- A) En la IP origen del paquete TCP recibido por la EC2 directamente.
- B) En la cabecera HTTP `X-Forwarded-For` insertada por el ALB.
- C) En el Target Group ARN.
- D) No es posible obtener la IP real detrás de un ALB.

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
El ALB actúa como proxy L7 e inserta la IP original del cliente en la cabecera HTTP `X-Forwarded-For`.

</details>

**2. Necesitas un balanceador capaz de soportar millones de peticiones TCP por segundo con latencia mínima y una Elastic IP estática por Zona de Disponibilidad. ¿Cuál elegir?**
- A) Application Load Balancer
- B) Network Load Balancer (NLB)
- C) Gateway Load Balancer
- D) CloudFront

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
El **NLB** opera en Capa 4 (TCP/UDP/TLS), soporta IPs estáticas / Elastic IPs por AZ y preserva la IP de origen del cliente.

</details>
