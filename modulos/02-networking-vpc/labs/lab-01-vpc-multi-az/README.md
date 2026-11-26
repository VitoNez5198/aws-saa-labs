# Lab 01 (Módulo 02): Diseño de VPC Multi-AZ desde Cero

> **Módulo:** `02 - Networking y VPC`  
> **Dominio SAA-C03:** Design Secure Architectures (30%) + Design Resilient Architectures (26%)  
> **Servicios usados:** `Amazon VPC`, `Subnets`, `Internet Gateway (IGW)`, `Route Tables`  
> **Costo estimado:** \$0.00 USD (gratis permanente)  
> **Herramientas:** Consola AWS + AWS CLI (PowerShell)  
> **Duración estimada:** 45 minutos

---

## 1. Escenario de Negocio y Objetivo

La empresa necesita una arquitectura de red aislada en 2 Zonas de Disponibilidad (`us-east-1a` y `us-east-1b`) separando la capa pública (para futuros balanceadores) de la capa privada (aplicaciones y bases de datos sin exposición directa a internet), sin gastar en NAT Gateways durante el diseño inicial.

Al terminar este laboratorio sabrás:
1. Planificar un bloque CIDR (`10.20.0.0/16`) dividido limpiamente en subnets públicas y privadas en 2 AZs.
2. Distinguir qué convierte realmente a una subnet en pública (ruta `0.0.0.0/0 -> IGW`) frente a una privada.
3. Construir y eliminar una VPC completa por AWS CLI en el orden correcto de dependencias.

> **Regla de oro SAA-C03:** Una subnet es pública **únicamente** cuando su tabla de rutas apunta `0.0.0.0/0` hacia un **Internet Gateway**; no basta con asignarle IPs públicas.

---

## 2. Arquitectura del Laboratorio

![Arquitectura del Laboratorio](assets/arquitectura.png)

Fuente editable: [arquitectura.drawio](assets/arquitectura.drawio)

### Flujo y rol de cada servicio
1. **Amazon VPC (`10.20.0.0/16`):** red virtual aislada con resolución DNS habilitada.
2. **Internet Gateway (IGW):** puerta de enlace redundante entre la VPC e internet (gratis).
3. **Public Route Table vs Private Route Table:** la pública enruta `0.0.0.0/0 -> IGW`; la privada solo mantiene la ruta `local` de la VPC.

---

## 3. Verificación de Costos y Prerrequisitos

| Servicio / Recurso | Tarifa AWS | Free Tier / Gratis | Costo estimado (sesión 1 h) |
| :--- | :--- | :--- | :---: |
| Amazon VPC, Subnets y Route Tables | \$0.00 | Gratis permanente | \$0.00 USD |
| Internet Gateway (IGW) | \$0.00 | Gratis permanente | \$0.00 USD |
| NAT Gateway (no se crea aquí) | ~\$0.045/h | No incluido en Free Tier | \$0.00 USD |

- **Total estimado:** **\$0.00 USD**
- **Prerrequisitos:** Perfil `lab-admin` en `us-east-1`.

---

## 4. Desarrollo del Laboratorio

Consulta los comandos completos en [comandos-cli.ps1](scripts/comandos-cli.ps1).

1. **Parte A:** Crear la VPC `10.20.0.0/16` y activar `enable-dns-hostnames`.
2. **Parte B:** Crear 2 subnets públicas (`/24` en `us-east-1a` y `us-east-1b` con `MapPublicIpOnLaunch`) y 2 subnets privadas (`/24` en ambas AZs).
3. **Parte C:** Crear el IGW, adjuntarlo a la VPC, crear `Public-RT` (`0.0.0.0/0 -> IGW`) y `Private-RT` (`local`), y asociar cada subnet a su tabla correspondiente.

---

## 5. Pruebas de Verificación

- [ ] **Caso feliz:** `aws ec2 describe-route-tables` muestra `0.0.0.0/0 -> igw-...` en `Public-RT` y solo `10.20.0.0/16 -> local` en `Private-RT`.
- [ ] **Caso de diseño:** verificar que ambas subnets privadas quedan explícitamente asociadas a `Private-RT` (no dependen de la tabla principal implícita).

---

## 6. Mini-Reto de Troubleshooting

**Escenario:** Desplegaste un servidor web en una subnet llamada `public-subnet-a` con `Auto-assign public IPv4` habilitado y Security Group abierto en puerto 80, pero sigue inaccesible desde internet.

<details>
<summary>Pista 1 — Dónde mirar primero</summary>

Revisa la pestaña **Route table** asociada directamente a `public-subnet-a`.

</details>

<details>
<summary>Pista 2 — Qué revisar en la configuración</summary>

Comprueba si la tabla de rutas tiene una entrada `0.0.0.0/0` apuntando al `igw-...` y si el IGW está en estado `attached` a la VPC.

</details>

<details>
<summary>Solución explicada</summary>

La subnet estaba usando una tabla sin ruta `0.0.0.0/0 -> igw-...` (o el IGW no estaba adjunto). Tener IP pública no da salida ni entrada sin ruta hacia el Internet Gateway.

</details>

---

## 7. Limpieza de Recursos (Teardown)

- [ ] IGW desadjuntado y eliminado
- [ ] Asociaciones de Route Tables eliminadas y tablas personalizadas borradas
- [ ] 4 Subnets eliminadas
- [ ] VPC `lab04-vpc-saa` eliminada

---

## 8. Mini-Quiz SAA-C03

**1. ¿Cuántas direcciones IP utilizables reserva AWS en cada subnet IPv4 (ej. un `/24` de 256 IPs)?**
- A) 2 (solo red y broadcast)
- B) 5 direcciones IP reservadas por AWS (quedan 251 disponibles)
- C) 10 direcciones IP reservadas
- D) Ninguna, todas son utilizables

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** B  
AWS reserva 5 IPs en cada subnet: `.0` (red), `.1` (VPC router), `.2` (DNS), `.3` (uso futuro) y `.255` (broadcast).

</details>

**2. Para diseñar una capa de base de datos Multi-AZ sin acceso directo desde internet, ¿qué debe cumplir su subnet?**
- A) Desactivar `Auto-assign public IP` y asociarla a una Route Table sin ruta hacia el IGW.
- B) Colocarla en la misma Route Table pública pero bloquear el puerto 80 en el Security Group.
- C) Crear dos VPCs separadas en la misma AZ.
- D) Eliminar la ruta `local` de la tabla de rutas.

<details>
<summary>Ver respuesta y explicación</summary>

**Respuesta correcta:** A  
Una subnet privada no debe tener ruta hacia un Internet Gateway (ni asignar IPs públicas). La ruta `local` nunca se puede eliminar.

</details>

---

## 9. Aprendizajes y Registro

- **Fecha de ejecución:** YYYY-MM-DD
- **Errores encontrados y solución:**
