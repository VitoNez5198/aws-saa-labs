# Lab 03 (Módulo 02): VPC Peering y Acceso Seguro con SSM Session Manager

> **Módulo:** `02 - Networking y VPC`  
> **Dominio SAA-C03:** Design Secure Architectures (30%) + Design Resilient Architectures (26%)  
> **Servicios usados:** `VPC Peering`, `Route Tables`, `AWS Systems Manager Session Manager`, `IAM`  
> **Costo estimado:** \$0.00 USD  
> **Herramientas:** Consola AWS + AWS CLI (PowerShell)  
> **Duración estimada:** 45 minutos

---

## 1. Escenario de Negocio y Objetivo

Dos áreas de negocio operan en VPCs distintas (`10.30.0.0/16` y `10.40.0.0/16`) y necesitan comunicarse por IP privada sin pasar por internet ni pagar un Transit Gateway (~USD 0.05/h por adjunto). Además, el equipo de operaciones quiere conectarse a instancias EC2 sin abrir el puerto 22 (SSH) ni administrar Bastion Hosts.

Al terminar este laboratorio sabrás:
1. Crear y aceptar un **VPC Peering** entre VPCs con CIDRs no superpuestos y configurar rutas simétricas.
2. Entender la **no-transitividad** de VPC Peering y cuándo justificar el salto a **AWS Transit Gateway**.
3. Usar **IAM Role (`AmazonSSMManagedInstanceCore`) + SSM Session Manager** para eliminar puertos SSH entrantes y Bastion Hosts.

> **Regla de oro SAA-C03:** VPC Peering **no es transitivo** (si A↔B y B↔C, A no llega a C) y exige CIDRs sin superposición; para conectar decenas de VPCs y redes on-premises usa **Transit Gateway**.

---

## 2. Arquitectura del Laboratorio

![Arquitectura del Laboratorio](assets/arquitectura.png)

Fuente editable: [arquitectura.drawio](assets/arquitectura.drawio)

### Flujo y rol de cada servicio
1. **VPC Peering (`pcx-...`):** enlaza dos VPCs por la red troncal privada de AWS (\$0.00/h por conexión).
2. **Route Tables simétricas:** `RT-A` apunta `10.40.0.0/16 -> pcx` y `RT-B` apunta `10.30.0.0/16 -> pcx`.
3. **SSM Session Manager:** permite consola interactiva cifrada sobre HTTPS saliente usando IAM, evitando abrir el puerto 22 SSH en Security Groups.

---

## 3. Verificación de Costos y Prerrequisitos

| Servicio / Recurso | Tarifa AWS | Free Tier / Gratis | Costo estimado (sesión 1 h) |
| :--- | :--- | :--- | :---: |
| VPC Peering (creación y rutas en misma AZ/región) | \$0.00 | Sin costo por hora | \$0.00 USD |
| AWS Systems Manager Session Manager | \$0.00 | Gratis para EC2 | \$0.00 USD |
| Transit Gateway / NAT Gateway (no creados) | ~\$0.045–\$0.05/h | Evitados para proteger créditos | \$0.00 USD |

- **Total estimado:** **\$0.00 USD** (si pruebas SSM en una EC2 real `t2.micro`/`t3.micro`, sigue en \$0.00 dentro de Free Tier; ~\$0.005/h por IPv4 pública si ya vencieron los 12 meses de Free Tier).
- **Prerrequisitos:** Perfil `lab-admin` en `us-east-1`.

---

## 4. Desarrollo del Laboratorio

Consulta los comandos completos en [comandos-cli.ps1](scripts/comandos-cli.ps1).

1. **Parte A:** Crear `VPC A (10.30.0.0/16)` y `VPC B (10.40.0.0/16)` verificando que sus CIDRs no se solapen.
2. **Parte B:** Solicitar el peering (`create-vpc-peering-connection`) y aceptarlo (`accept-vpc-peering-connection`).
3. **Parte C:** Agregar rutas simétricas en ambas Route Tables (`RT-A` y `RT-B`) y revisar el perfil IAM `AmazonSSMManagedInstanceCore` para acceso sin SSH.

---

## 5. Pruebas de Verificación

- [ ] **Caso feliz:** `describe-vpc-peering-connections` muestra `Status.Code: active` y ambas tablas muestran la ruta hacia `pcx-...` en estado `active`.
- [ ] **Caso de diseño:** verificar que una VPC con CIDR superpuesto (`10.30.0.0/16`) no puede hacer peering con otra igual.

---

## 6. Mini-Reto de Troubleshooting

**Escenario:** Creaste el VPC Peering entre `VPC A` (`10.30.0.0/16`) y `VPC B` (`10.40.0.0/16`), lo aceptaste (`status: active`) y agregaste la ruta `10.40.0.0/16 -> pcx-...` en `VPC A`. Sin embargo, las peticiones desde `VPC A` hacia `VPC B` hacen timeout.

<details>
<summary>Pista 1 — Dónde mirar primero</summary>

Que la petición salga de `VPC A` no garantiza que la respuesta sepa regresar desde `VPC B`.

</details>

<details>
<summary>Pista 2 — Qué revisar en la configuración</summary>

Revisa la Route Table de `VPC B` y los Security Groups de destino.

</details>

<details>
<summary>Solución explicada</summary>

Falta la ruta de retorno en la tabla de rutas de `VPC B` (`10.30.0.0/16 -> pcx-...`). El enrutamiento de VPC Peering debe configurarse explícitamente en ambos extremos.

</details>

---

## 7. Limpieza de Recursos (Teardown)

- [ ] Conexión VPC Peering eliminada (`delete-vpc-peering-connection`)
- [ ] `VPC A` y `VPC B` eliminadas

---

## 8. Mini-Quiz SAA-C03

**1. Tienes 3 VPCs conectadas así: VPC A ↔ VPC B y VPC B ↔ VPC C mediante VPC Peering. ¿Pueden las instancias de VPC A comunicarse con VPC C a través de VPC B?**
- A) Sí, agregando una ruta estática en VPC B.
- B) No, porque VPC Peering no es transitivo; hace falta peering directo A↔C o usar Transit Gateway.
- C) Sí, si todas están en la misma región.
- D) Solo si comparten el mismo CIDR.

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
VPC Peering no soporta enrutamiento transitivo. Además, dos VPCs con el mismo CIDR (D) ni siquiera pueden conectarse por peering.

</details>

**2. Un equipo de auditoría prohíbe abrir el puerto 22 (SSH) y usar Bastion Hosts públicos para administrar instancias EC2. ¿Qué servicio AWS resuelve el acceso interactivo sin puertos entrantes?**
- A) AWS Direct Connect
- B) AWS Systems Manager Session Manager + IAM Role
- C) VPC Flow Logs
- D) AWS Global Accelerator

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
SSM Session Manager permite abrir una shell segura desde consola o CLI vía IAM sin abrir puertos entrantes ni desplegar bastiones.

</details>

---

## 9. Aprendizajes y Registro

- **Fecha de ejecución:** YYYY-MM-DD
- **Errores encontrados y solución:**
