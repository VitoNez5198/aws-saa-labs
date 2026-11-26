import type { LabDefinition } from '../../types/lab';

export const lab04VpcMultiAz: LabDefinition = {
  id: 'lab-04-vpc-multi-az',
  moduleNumber: '02',
  moduleTitle: 'Networking y VPC',
  labNumber: 'Lab 01',
  title: 'Diseño de VPC Multi-AZ desde Cero (Subnets, IGW y Route Tables)',
  domain: 'Design Secure Architectures (30%) + Design Resilient Architectures (26%)',
  duration: '45 min',
  services: ['Amazon VPC', 'Subnets', 'Internet Gateway', 'Route Tables'],
  totalCostUsd: 0,
  requiresCostApproval: false,
  costNote:
    'Costo USD 0.00 permanente. VPC, Subnets, Internet Gateways y Route Tables son totalmente gratuitos; no creamos NAT Gateway (~USD 0.045/h) en este lab.',
  costBreakdown: [
    {
      service: 'Amazon VPC (10.20.0.0/16) y 4 Subnets',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'Internet Gateway (IGW) y Route Tables',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'NAT Gateway (no creado)',
      rate: '~USD 0.045/h',
      freeTier: 'No incluido en Free Tier',
      estimatedUsd: 'USD 0.00',
    },
  ],
  scenario:
    'Antes de desplegar servidores o bases de datos, el arquitecto debe construir una red Multi-AZ desde cero en us-east-1 separando subredes públicas y privadas en dos zonas de disponibilidad con control explícito de enrutamiento.',
  objectives: [
    'Dividir un bloque CIDR /16 en subredes públicas y privadas en 2 Zonas de Disponibilidad.',
    'Comprender qué define realmente a una subnet pública (0.0.0.0/0 -> IGW) frente a una privada.',
    'Asociar tablas de rutas explícitas y limpiar la VPC en orden inverso de dependencias.',
  ],
  goldenRule:
    'Una subnet es pública únicamente cuando su Route Table tiene una ruta 0.0.0.0/0 apuntando a un Internet Gateway.',
  diagram: {
    title: 'Arquitectura VPC Multi-AZ Pública y Privada',
    caption: 'Dos AZs con subnets públicas enrutadas al IGW y subnets privadas aisladas (USD 0.00).',
    imagePath: '/diagrams/lab-04-vpc-multi-az.png',
    drawioPath: 'modulos/02-networking-vpc/labs/lab-01-vpc-multi-az/assets/arquitectura.drawio',
    flowSteps: [
      'La VPC 10.20.0.0/16 cubre toda la región us-east-1 con DNS hostnames activos.',
      'El Internet Gateway conecta la VPC con internet y recibe tráfico desde Public-RT (0.0.0.0/0 -> IGW).',
      'Las dos subnets públicas (AZ-a y AZ-b) se asocian a Public-RT y asignan IP pública automática.',
      'Las dos subnets privadas se asocian explícitamente a Private-RT con solo la ruta local de la VPC.',
    ],
  },
  theory: [
    {
      title: 'Reglas de CIDR y Subnetting en AWS',
      bullets: [
        'El tamaño permitido para una VPC IPv4 va desde /16 (65,536 IPs) hasta /28 (16 IPs).',
        'En cada subnet, AWS reserva siempre 5 direcciones IP (.0 red, .1 router VPC, .2 DNS AWS, .3 reserva futura, .255 broadcast).',
        'En un /24 (256 IPs) quedan 251 direcciones utilizables.',
      ],
    },
    {
      title: 'Public Subnet vs Private Subnet',
      table: {
        headers: ['Aspecto', 'Public Subnet', 'Private Subnet'],
        rows: [
          ['Ruta por defecto', '0.0.0.0/0 -> Internet Gateway (igw-...)', 'Sin ruta a IGW (solo local o NAT/Endpoint)'],
          ['IP pública automática', 'Recomendado habilitar MapPublicIpOnLaunch', 'Deshabilitado'],
          ['Cargas típicas', 'ALB, Bastion, NAT Gateway', 'Instancias de App, RDS, ElastiCache'],
        ],
      },
    },
  ],
  examTraps: [
    'Activar Auto-assign public IP en una subnet NO la convierte en pública si su Route Table no apunta 0.0.0.0/0 al IGW.',
    'La ruta local (ej. 10.20.0.0/16 -> local) viene en todas las tablas de rutas y no puede eliminarse.',
    'Las subnets privadas deben asociarse explícitamente a su Private Route Table para no heredar cambios futuros de la Main Route Table.',
  ],
  variables: [
    {
      key: 'PROFILE_ADMIN',
      label: 'Perfil CLI Admin',
      placeholder: 'lab-admin',
      defaultValue: 'lab-admin',
      helper: 'Tu perfil administrativo.',
      group: 'config',
    },
    {
      key: 'REGION',
      label: 'Región AWS',
      placeholder: 'us-east-1',
      defaultValue: 'us-east-1',
      helper: 'Región de la VPC.',
      group: 'config',
    },
    {
      key: 'VPC_CIDR',
      label: 'CIDR de la VPC',
      placeholder: '10.20.0.0/16',
      defaultValue: '10.20.0.0/16',
      helper: 'Bloque principal de la VPC.',
      group: 'config',
    },
    {
      key: 'VPC_ID',
      label: 'VPC ID',
      placeholder: 'vpc-0123456789abcdef0',
      defaultValue: '',
      helper: 'Pega el VpcId creado en la Parte A.',
      group: 'captured',
    },
    {
      key: 'IGW_ID',
      label: 'Internet Gateway ID',
      placeholder: 'igw-0123456789abcdef0',
      defaultValue: '',
      helper: 'Pega el InternetGatewayId creado en la Parte C.',
      group: 'captured',
    },
    {
      key: 'PUB_SUBNET_A',
      label: 'Public Subnet AZ-a ID',
      placeholder: 'subnet-0aaa...',
      defaultValue: '',
      helper: 'Subnet pública 10.20.1.0/24.',
      group: 'captured',
    },
    {
      key: 'PUB_SUBNET_B',
      label: 'Public Subnet AZ-b ID',
      placeholder: 'subnet-0bbb...',
      defaultValue: '',
      helper: 'Subnet pública 10.20.2.0/24.',
      group: 'captured',
    },
    {
      key: 'PRIV_SUBNET_A',
      label: 'Private Subnet AZ-a ID',
      placeholder: 'subnet-0ccc...',
      defaultValue: '',
      helper: 'Subnet privada 10.20.11.0/24.',
      group: 'captured',
    },
    {
      key: 'PRIV_SUBNET_B',
      label: 'Private Subnet AZ-b ID',
      placeholder: 'subnet-0ddd...',
      defaultValue: '',
      helper: 'Subnet privada 10.20.12.0/24.',
      group: 'captured',
    },
    {
      key: 'PUB_RT_ID',
      label: 'Public Route Table ID',
      placeholder: 'rtb-0pub...',
      defaultValue: '',
      helper: 'Tabla pública con ruta 0.0.0.0/0 -> IGW.',
      group: 'captured',
    },
    {
      key: 'PRIV_RT_ID',
      label: 'Private Route Table ID',
      placeholder: 'rtb-0priv...',
      defaultValue: '',
      helper: 'Tabla privada solo local.',
      group: 'captured',
    },
  ],
  parts: [
    {
      id: 'parte-a',
      title: 'Parte A — Crear VPC y habilitar DNS Hostnames',
      partOutcome: 'Ya tienes tu propia red virtual aislada (10.20.0.0/16) con soporte de nombres DNS.',
      steps: [
        {
          id: 'l4-a1',
          title: 'Crear la VPC 10.20.0.0/16 y capturar el VPC_ID',
          description: 'Crea la VPC y pega el vpc-... devuelto en el input.',
          commands: [
            {
              id: 'l4-cmd-a1',
              title: 'Crear VPC por AWS CLI',
              language: 'powershell',
              explanation:
                'Crea el contenedor de red privado con bloque /16 (65,536 direcciones IP) e imprime su ID.',
              code: 'aws ec2 create-vpc --cidr-block "{{VPC_CIDR}}" --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=lab04-vpc-saa}]" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "Vpc.VpcId" --output text',
              outcome: 'La VPC existe en la región y puedes empezar a dividirla en subredes.',
            },
          ],
          captureVariables: ['VPC_ID'],
        },
        {
          id: 'l4-a2',
          title: 'Habilitar DNS Hostnames en la VPC',
          description: 'Necesario para nombres DNS públicos y Endpoints privados.',
          commands: [
            {
              id: 'l4-cmd-a2',
              title: 'Activar enable-dns-hostnames',
              language: 'powershell',
              explanation:
                'Por defecto las VPCs nuevas creadas por CLI tienen DNS Hostnames desactivado; esto lo habilita para instancias y PrivateLink.',
              code: 'aws ec2 modify-vpc-attribute --vpc-id "{{VPC_ID}}" --enable-dns-hostnames \'{"Value":true}\' --region {{REGION}} --profile {{PROFILE_ADMIN}}',
              outcome: 'Tus futuros recursos dentro de la VPC recibirán nombres DNS resolubles.',
            },
          ],
        },
      ],
    },
    {
      id: 'parte-b',
      title: 'Parte B — Crear 4 Subnets en 2 Zonas de Disponibilidad',
      partOutcome:
        'Dividiste la red en 2 AZs con subredes públicas (IP pública automática) y privadas (aisladas).',
      steps: [
        {
          id: 'l4-b1',
          title: 'Crear las 2 Subnets Públicas (AZ-a y AZ-b)',
          description: 'Ejecuta los comandos y pega ambos SubnetIds.',
          commands: [
            {
              id: 'l4-cmd-b1',
              title: 'Crear subnets públicas',
              language: 'powershell',
              explanation:
                'Reserva dos bloques /24 (251 IPs utilizables cada uno) distribuidos en dos Zonas de Disponibilidad para alta disponibilidad.',
              code: 'aws ec2 create-subnet --vpc-id "{{VPC_ID}}" --cidr-block "10.20.1.0/24" --availability-zone "{{REGION}}a" --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=lab04-pub-a}]" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "Subnet.SubnetId" --output text\naws ec2 create-subnet --vpc-id "{{VPC_ID}}" --cidr-block "10.20.2.0/24" --availability-zone "{{REGION}}b" --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=lab04-pub-b}]" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "Subnet.SubnetId" --output text',
              commandBreakdown: [
                { command: 'create-subnet ...10.20.1.0/24', purpose: 'Crea la subnet pública en la zona A.' },
                { command: 'create-subnet ...10.20.2.0/24', purpose: 'Crea la subnet pública en la zona B.' },
              ],
              outcome: 'Obtuviste dos subredes en AZs distintas listas para recibir rutas hacia internet.',
            },
          ],
          captureVariables: ['PUB_SUBNET_A', 'PUB_SUBNET_B'],
        },
        {
          id: 'l4-b2',
          title: 'Habilitar IP pública automática y crear 2 Subnets Privadas',
          description: 'Crea las subnets privadas en us-east-1a y us-east-1b.',
          commands: [
            {
              id: 'l4-cmd-b2',
              title: 'Activar MapPublicIp y crear subnets privadas',
              language: 'powershell',
              explanation:
                'Activa asignación automática de IPv4 pública en las dos primeras subredes y crea las dos subredes privadas (10.20.11.0/24 y 10.20.12.0/24) sin IPs públicas.',
              code: 'aws ec2 modify-subnet-attribute --subnet-id "{{PUB_SUBNET_A}}" --map-public-ip-on-launch --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 modify-subnet-attribute --subnet-id "{{PUB_SUBNET_B}}" --map-public-ip-on-launch --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 create-subnet --vpc-id "{{VPC_ID}}" --cidr-block "10.20.11.0/24" --availability-zone "{{REGION}}a" --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=lab04-priv-a}]" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "Subnet.SubnetId" --output text\naws ec2 create-subnet --vpc-id "{{VPC_ID}}" --cidr-block "10.20.12.0/24" --availability-zone "{{REGION}}b" --tag-specifications "ResourceType=subnet,Tags=[{Key=Name,Value=lab04-priv-b}]" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "Subnet.SubnetId" --output text',
              commandBreakdown: [
                { command: 'modify-subnet-attribute', purpose: 'Activa MapPublicIpOnLaunch en ambas subnets públicas.' },
                { command: 'create-subnet (10.20.11/12)', purpose: 'Crea las dos subnets privadas en AZ-a y AZ-b.' },
              ],
              outcome: 'Las 4 subredes de tu arquitectura Multi-AZ quedaron creadas.',
            },
          ],
          captureVariables: ['PRIV_SUBNET_A', 'PRIV_SUBNET_B'],
        },
      ],
    },
    {
      id: 'parte-c',
      title: 'Parte C — Internet Gateway y Tablas de Rutas',
      partOutcome:
        'Separaste formalmente el tráfico: las subredes públicas salen por IGW y las privadas solo hablan dentro de la VPC.',
      steps: [
        {
          id: 'l4-c1',
          title: 'Crear Internet Gateway y adjuntarlo a la VPC',
          description: 'Primero crea el IGW, pega su ID y luego adjúntalo.',
          commands: [
            {
              id: 'l4-cmd-c1-create',
              title: 'Crear Internet Gateway',
              language: 'powershell',
              explanation: 'Crea la puerta de enlace hacia internet (aún suelta sin asociar a ninguna VPC).',
              code: 'aws ec2 create-internet-gateway --tag-specifications "ResourceType=internet-gateway,Tags=[{Key=Name,Value=lab04-igw}]" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "InternetGateway.InternetGatewayId" --output text',
              outcome: 'Obtienes el ID del Internet Gateway para adjuntarlo en el siguiente comando.',
            },
            {
              id: 'l4-cmd-c1-attach',
              title: 'Adjuntar IGW a la VPC',
              language: 'powershell',
              explanation: 'Conecta físicamente el Internet Gateway con tu VPC (1 VPC admite máximo 1 IGW).',
              code: 'aws ec2 attach-internet-gateway --internet-gateway-id "{{IGW_ID}}" --vpc-id "{{VPC_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
              outcome: 'Tu VPC ya tiene puerta hacia internet disponible para usarla en Route Tables.',
            },
          ],
          captureVariables: ['IGW_ID'],
        },
        {
          id: 'l4-c2',
          title: 'Crear Public-RT y Private-RT y asociar subnets',
          description: 'Captura ambos RouteTableIds y ejecuta las asociaciones.',
          commands: [
            {
              id: 'l4-cmd-c2-rt',
              title: 'Crear tablas de rutas pública y privada',
              language: 'powershell',
              explanation:
                'Crea dos tablas explícitas en lugar de depender de la tabla principal por defecto de la VPC.',
              code: 'aws ec2 create-route-table --vpc-id "{{VPC_ID}}" --tag-specifications "ResourceType=route-table,Tags=[{Key=Name,Value=lab04-public-rt}]" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "RouteTable.RouteTableId" --output text\naws ec2 create-route-table --vpc-id "{{VPC_ID}}" --tag-specifications "ResourceType=route-table,Tags=[{Key=Name,Value=lab04-private-rt}]" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "RouteTable.RouteTableId" --output text',
              commandBreakdown: [
                { command: 'create-route-table (public-rt)', purpose: 'Crea la tabla que tendrá salida a internet.' },
                { command: 'create-route-table (private-rt)', purpose: 'Crea la tabla aislada que conservará solo la ruta local.' },
              ],
              outcome: 'Tienes ambos Route Table IDs listos para definir sus rutas y asociaciones.',
            },
            {
              id: 'l4-cmd-c2-assoc',
              title: 'Agregar ruta 0.0.0.0/0 -> IGW y asociar las 4 subnets',
              language: 'powershell',
              explanation:
                'Agrega la ruta por defecto hacia el IGW en la tabla pública y vincula explícitamente cada subnet a su tabla.',
              code: 'aws ec2 create-route --route-table-id "{{PUB_RT_ID}}" --destination-cidr-block "0.0.0.0/0" --gateway-id "{{IGW_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 associate-route-table --subnet-id "{{PUB_SUBNET_A}}" --route-table-id "{{PUB_RT_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 associate-route-table --subnet-id "{{PUB_SUBNET_B}}" --route-table-id "{{PUB_RT_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 associate-route-table --subnet-id "{{PRIV_SUBNET_A}}" --route-table-id "{{PRIV_RT_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 associate-route-table --subnet-id "{{PRIV_SUBNET_B}}" --route-table-id "{{PRIV_RT_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
              commandBreakdown: [
                { command: 'aws ec2 create-route', purpose: 'Agrega 0.0.0.0/0 -> IGW en la tabla pública (define qué subnet es pública).' },
                { command: 'associate-route-table (x4)', purpose: 'Asocia las 2 subnets públicas a Public-RT y las 2 privadas a Private-RT.' },
              ],
              outcome: 'Todas las subredes quedan correctamente enrutadas según su capa pública o privada.',
            },
          ],
          captureVariables: ['PUB_RT_ID', 'PRIV_RT_ID'],
        },
      ],
    },
  ],
  verification: [
    {
      id: 'l4-v-happy',
      title: 'Verificar tablas de rutas y asociaciones',
      kind: 'happy',
      description: 'Comprueba que Public-RT tiene 0.0.0.0/0 -> IGW y Private-RT solo tiene local.',
      command: {
        id: 'l4-cmd-v',
        title: 'Inspeccionar rutas de la VPC',
        language: 'powershell',
        code: 'aws ec2 describe-route-tables --filters "Name=vpc-id,Values={{VPC_ID}}" --query "RouteTables[*].{Id:RouteTableId,Routes:Routes[*].[DestinationCidrBlock,GatewayId],Subnets:Associations[*].SubnetId}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
      },
      expectedResult: 'Muestra 2 subnets asociadas a Public-RT con IGW y 2 a Private-RT solo local.',
    },
  ],
  troubleshooting: {
    scenario:
      'Lanzaste un servidor web en la subnet public-a con Auto-assign public IP habilitado y Security Group abierto en puerto 80, pero no responde desde internet.',
    task: 'Identifica qué falta en el enrutamiento de la VPC.',
    hints: [
      {
        title: 'Pista 1 — Dónde mirar primero',
        content: 'Revisa la Route Table asociada a public-a, no solo el Security Group.',
      },
      {
        title: 'Pista 2 — Qué revisar en la tabla',
        content: 'Verifica si existe 0.0.0.0/0 -> igw-... y si el IGW está en estado attached.',
      },
    ],
    solution:
      'Faltaba la ruta 0.0.0.0/0 apuntando al Internet Gateway en la Route Table asociada (o el IGW no estaba adjunto a la VPC). Sin esa ruta la subnet sigue comportándose como privada.',
  },
  teardown: {
    warning:
      'Nota: si vas a hacer inmediatamente el Lab 02 del Módulo 02 (SG, NACL y VPC Endpoint), puedes reutilizar esta VPC; si terminas la sesión hoy, elimínala completa.',
    commands: [
      {
        id: 'l4-cmd-td',
        title: 'Eliminar VPC completa en orden de dependencias',
        language: 'powershell',
        code: 'aws ec2 detach-internet-gateway --internet-gateway-id "{{IGW_ID}}" --vpc-id "{{VPC_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-internet-gateway --internet-gateway-id "{{IGW_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-subnet --subnet-id "{{PUB_SUBNET_A}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-subnet --subnet-id "{{PUB_SUBNET_B}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-subnet --subnet-id "{{PRIV_SUBNET_A}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-subnet --subnet-id "{{PRIV_SUBNET_B}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-route-table --route-table-id "{{PUB_RT_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-route-table --route-table-id "{{PRIV_RT_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-vpc --vpc-id "{{VPC_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
        note: 'Si una Route Table aún tiene una asociación explícita, desasóciala en Consola o con disassociate-route-table antes de delete-route-table.',
      },
    ],
    checklist: [
      { id: 'l4-td-igw', label: 'IGW {{IGW_ID}} desadjuntado y eliminado' },
      { id: 'l4-td-sub', label: 'Las 4 subnets y 2 tablas personalizadas eliminadas' },
      { id: 'l4-td-vpc', label: 'VPC {{VPC_ID}} eliminada' },
    ],
  },
  quiz: [
    {
      id: 'l4-q1',
      question: '¿Cuántas IPs utilizables quedan en una subnet con CIDR 10.20.1.0/24 en AWS?',
      options: [
        { key: 'A', text: '254 IPs' },
        { key: 'B', text: '251 IPs (AWS reserva 5 direcciones por subnet)' },
        { key: 'C', text: '246 IPs' },
        { key: 'D', text: '256 IPs' },
      ],
      answer: 'B',
      explanation: 'AWS reserva .0, .1, .2, .3 y .255 en cada subnet IPv4.',
    },
    {
      id: 'l4-q2',
      question: '¿Qué convierte técnicamente a una subnet de AWS en una Public Subnet?',
      options: [
        { key: 'A', text: 'Tener el nombre "public" en sus etiquetas.' },
        { key: 'B', text: 'Tener Auto-assign public IP habilitado.' },
        { key: 'C', text: 'Su Route Table tiene una ruta 0.0.0.0/0 hacia un Internet Gateway.' },
        { key: 'D', text: 'Estar en la zona us-east-1a.' },
      ],
      answer: 'C',
      explanation: 'Sin una ruta hacia el Internet Gateway en la tabla de rutas, la subnet es privada incluso con IPs públicas.',
    },
    {
      id: 'l4-q3',
      question: '¿Qué rango de máscara CIDR soporta AWS al crear una VPC IPv4?',
      options: [
        { key: 'A', text: 'De /8 a /30' },
        { key: 'B', text: 'De /16 a /28' },
        { key: 'C', text: 'Únicamente /16 y /24' },
        { key: 'D', text: 'De /12 a /32' },
      ],
      answer: 'B',
      explanation: 'Las VPCs IPv4 soportan bloques entre /16 (65,536 IPs) y /28 (16 IPs).',
    },
  ],
};
