# Lab 02 (Módulo 02): Security Groups vs NACLs y VPC Gateway Endpoint a S3

> **Módulo:** `02 - Networking y VPC`  
> **Dominio SAA-C03:** Design Secure Architectures (30%) + Design Cost-Optimized Architectures (20%)  
> **Servicios usados:** `Security Groups`, `Network ACLs`, `VPC Gateway Endpoint (S3)`, `Route Tables`  
> **Costo estimado:** \$0.00 USD (gratis permanente)  
> **Herramientas:** Consola AWS + AWS CLI (PowerShell)  
> **Duración estimada:** 45 minutos

---

## 1. Escenario de Negocio y Objetivo

La capa de aplicación privada debe aceptar tráfico únicamente desde la capa web (referenciando su Security Group en lugar de IPs fijas), aplicar reglas de bloqueo explícito por IP/puerto en la subnet, y conectarse a **Amazon S3** de forma privada sin atravesar internet ni pagar por un NAT Gateway.

Al terminar este laboratorio sabrás:
1. Encadenar **Security Groups (*Stateful*)** referenciando el ID de otro Security Group.
2. Configurar reglas numeradas en una **Network ACL (*Stateless*)** incluyendo puertos efímeros (`1024-65535`).
3. Desplegar un **VPC Gateway Endpoint para S3** (\$0.00) y comprobar cómo inyecta una ruta de *Prefix List* (`pl-...`) en la tabla de rutas privada.

> **Regla de oro SAA-C03:** Para acceder de forma privada y **sin costo** desde una subnet privada a **Amazon S3 o DynamoDB**, la respuesta es siempre **VPC Gateway Endpoint** (para el resto de servicios AWS se usa Interface Endpoint / PrivateLink, que sí cobra por hora).

---

## 2. Arquitectura del Laboratorio

![Arquitectura del Laboratorio](assets/arquitectura.png)

Fuente editable: [arquitectura.drawio](assets/arquitectura.drawio)

### Flujo y rol de cada servicio
1. **Security Groups (`SG-Web` → `SG-App`):** actúan a nivel de instancia, son *stateful* (el tráfico de retorno está permitido automáticamente) y solo soportan reglas `Allow`.
2. **Network ACL:** actúa a nivel de subnet, es *stateless* (evalúa entrada y salida por separado) y soporta `Allow` y `Deny` evaluados en orden numérico ascendente.
3. **VPC Gateway Endpoint (S3):** agrega automáticamente una ruta hacia el prefijo administrado de S3 en la Route Table privada sin crear ENIs ni cobrar tarifa horaria.

---

## 3. Verificación de Costos y Prerrequisitos

| Servicio / Recurso | Tarifa AWS | Free Tier / Gratis | Costo estimado (sesión 1 h) |
| :--- | :--- | :--- | :---: |
| Security Groups y Network ACLs | \$0.00 | Gratis permanente | \$0.00 USD |
| VPC Gateway Endpoint (S3 / DynamoDB) | \$0.00 | Gratis permanente | \$0.00 USD |
| Interface Endpoint / NAT Gateway (no creados) | ~\$0.01–\$0.045/h | No usados en este lab | \$0.00 USD |

- **Total estimado:** **\$0.00 USD**
- **Prerrequisitos:** Una VPC de pruebas (puede ser la del Lab 01 del Módulo 02) y perfil `lab-admin`.

---

## 4. Desarrollo del Laboratorio

Consulta los comandos en [comandos-cli.ps1](scripts/comandos-cli.ps1).

1. **Parte A:** Crear `SG-Web` (puerto 80) y `SG-App` (puerto 8080 aceptando origen `--source-group $SG_WEB`).
2. **Parte B:** Crear una NACL personalizada con regla `#90 Deny` (puerto 22) antes de `#100 Allow` (puerto 80) y salida en puertos efímeros `1024-65535`.
3. **Parte C:** Crear un **VPC Gateway Endpoint** para `com.amazonaws.us-east-1.s3` asociado a la tabla de rutas privada y verificar la inyección automática de `pl-...`.

---

## 5. Pruebas de Verificación

- [ ] **Caso feliz:** `describe-route-tables` muestra la ruta con `DestinationPrefixListId` (`pl-...`) apuntando a `vpce-...`.
- [ ] **Caso de seguridad:** `describe-security-groups` muestra `SG-App` referenciando a `SG-Web` sin abrir `0.0.0.0/0`.

---

## 6. Mini-Reto de Troubleshooting

**Escenario:** Una aplicación web en EC2 logra recibir la petición HTTP en el puerto 80 (el Security Group lo permite y la NACL tiene regla `#100 Inbound Allow TCP 80`), pero la respuesta nunca regresa al cliente.

<details>
<summary>Pista 1 — Dónde mirar primero</summary>

El Security Group es *stateful*, así que el bloqueo ocurre en el componente *stateless* a nivel de subnet.

</details>

<details>
<summary>Pista 2 — Qué revisar en la configuración</summary>

Revisa las reglas **Outbound** de la Network ACL: el tráfico de retorno hacia un navegador usa puertos efímeros altos.

</details>

<details>
<summary>Solución explicada</summary>

Como la NACL es *stateless*, necesita una regla explícita de salida (**Outbound**) que permita los puertos efímeros `1024–65535` (o al menos los del cliente) para que la respuesta TCP pueda salir de la subnet.

</details>

---

## 7. Limpieza de Recursos (Teardown)

- [ ] VPC Gateway Endpoint eliminado (`delete-vpc-endpoints`)
- [ ] NACL personalizada eliminada
- [ ] `SG-App` y `SG-Web` eliminados en ese orden (por la referencia entre ambos)

---

## 8. Mini-Quiz SAA-C03

**1. Una arquitectura privada en VPC necesita leer y escribir cientos de gigabytes diarios en Amazon S3 minimizando costos de transferencia de datos. ¿Qué debes implementar?**
- A) NAT Gateway en cada AZ
- B) VPC Gateway Endpoint para S3 asociado a la tabla de rutas privada
- C) VPC Interface Endpoint (PrivateLink) para S3
- D) Internet Gateway directo en la subnet privada

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
Un **VPC Gateway Endpoint** para S3 no tiene costo por hora ni costo por GB procesado dentro de la misma región, a diferencia de un NAT Gateway o Interface Endpoint.

</details>

**2. Necesitas bloquear inmediatamente una dirección IP atacante específica a nivel de subred. ¿Qué recurso permite crear una regla `Deny` explícita?**
- A) Security Group
- B) Network ACL (NACL)
- C) VPC Route Table
- D) IAM Trust Policy

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
Los Security Groups solo admiten reglas `Allow`. Solo las **NACLs** soportan reglas explícitas de `Allow` y `Deny` evaluadas en orden numérico.

</details>

---

## 9. Aprendizajes y Registro

- **Fecha de ejecución:** YYYY-MM-DD
- **Errores encontrados y solución:**
