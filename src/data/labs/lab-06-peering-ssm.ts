import type { LabDefinition } from '../../types/lab';

export const lab06PeeringSsm: LabDefinition = {
  id: 'lab-06-peering-ssm',
  moduleNumber: '02',
  moduleTitle: 'Networking y VPC',
  labNumber: 'Lab 03',
  title: 'VPC Peering (No-Transitividad) y Acceso Seguro sin SSH con SSM Session Manager',
  domain: 'Design Secure Architectures (30%) + Design Resilient Architectures (26%)',
  duration: '45 min',
  services: ['VPC Peering', 'Route Tables', 'SSM Session Manager', 'IAM Role'],
  totalCostUsd: 0,
  requiresCostApproval: false,
  costNote:
    'Costo USD 0.00. VPC Peering en misma región no cobra por hora; SSM Session Manager es gratuito. No creamos Transit Gateway (~USD 0.05/h por adjunto) para proteger tus créditos.',
  costBreakdown: [
    {
      service: 'VPC A, VPC B y Route Tables',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'VPC Peering (creación y rutas misma región)',
      rate: 'USD 0.00',
      freeTier: 'Sin tarifa por hora',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'SSM Session Manager + IAM Role (AmazonSSMManagedInstanceCore)',
      rate: 'USD 0.00',
      freeTier: 'Gratis para EC2',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'Transit Gateway (referencia comparativa)',
      rate: '~USD 0.05/h por VPC',
      freeTier: 'No se crea en este lab',
      estimatedUsd: 'USD 0.00',
    },
  ],
  scenario:
    'Dos áreas operan en VPCs separadas (10.30.0.0/16 y 10.40.0.0/16) y deben comunicarse por IP privada sin pasar por internet ni pagar un Transit Gateway. Además, seguridad exige administrar instancias EC2 sin abrir el puerto 22 (SSH).',
  objectives: [
    'Crear y aceptar un VPC Peering entre CIDRs no superpuestos y configurar rutas simétricas.',
    'Dominar la regla de no-transitividad de VPC Peering frente a AWS Transit Gateway.',
    'Entender cómo SSM Session Manager + AmazonSSMManagedInstanceCore reemplazan Bastion Hosts y SSH.',
  ],
  goldenRule:
    'VPC Peering NO es transitivo y prohíbe CIDRs superpuestos; cuando necesitas topología hub-and-spoke entre muchas VPCs y on-premises, usa AWS Transit Gateway.',
  diagram: {
    title: 'VPC Peering Simétrico y Acceso Seguro con SSM Session Manager',
    caption: 'Comunicación privada entre VPC A y VPC B por rutas simétricas + acceso administrativo sin SSH.',
    imagePath: '/diagrams/lab-06-peering-ssm.png',
    drawioPath: 'modulos/02-networking-vpc/labs/lab-03-vpc-peering-ssm/assets/arquitectura.drawio',
    flowSteps: [
      'VPC A (10.30.0.0/16) y VPC B (10.40.0.0/16) tienen CIDRs sin solapamiento.',
      'El peering (pcx-...) requiere aceptación explícita y rutas simétricas en RT-A y RT-B.',
      'SSM Session Manager abre shell sobre HTTPS TLS usando el rol IAM AmazonSSMManagedInstanceCore sin puerto 22.',
      'Si existiera una VPC C conectada solo a VPC B, VPC A no podría llegar a VPC C (no-transitividad).',
    ],
  },
  theory: [
    {
      title: 'VPC Peering vs AWS Transit Gateway',
      table: {
        headers: ['Criterio', 'VPC Peering', 'AWS Transit Gateway'],
        rows: [
          ['Topología', '1 a 1 (malla N*(N-1)/2 al crecer)', 'Hub-and-Spoke centralizado'],
          ['Transitividad', 'No transitivo', 'Transitivo'],
          ['Costo base', 'USD 0.00/h (solo tráfico cross-AZ/región)', '~USD 0.05/h por attachment + GB procesado'],
          ['Requisito clave', 'CIDRs sin superposición', 'CIDRs sin superposición para enrutamiento limpio'],
        ],
      },
    },
    {
      title: 'Acceso administrativo sin Bastion Host ni puerto 22',
      bullets: [
        'SSM Session Manager permite abrir terminal desde Consola o AWS CLI usando IAM y registrando auditoría en CloudTrail/S3.',
        'La EC2 solo requiere tener instalado el SSM Agent (viene incluido en Amazon Linux 2023) y adjunto el rol con la política administrada AmazonSSMManagedInstanceCore.',
      ],
    },
  ],
  examTraps: [
    'Aceptar un VPC Peering (status: active) no enruta tráfico automáticamente: debes agregar rutas en ambas Route Tables.',
    'Puedes hacer peering entre cuentas distintas y entre regiones distintas (Inter-Region VPC Peering), siempre que los CIDRs no se superpongan.',
    'Cuando el examen pida acceso SSH seguro sin exponer puerto 22 ni mantener Bastion Hosts, elige AWS Systems Manager Session Manager.',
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
      helper: 'Región de trabajo.',
      group: 'config',
    },
    {
      key: 'VPC_A_ID',
      label: 'VPC A ID (10.30.0.0/16)',
      placeholder: 'vpc-0aaa...',
      defaultValue: '',
      helper: 'Pega el VpcId de lab06-vpc-a.',
      group: 'captured',
    },
    {
      key: 'VPC_B_ID',
      label: 'VPC B ID (10.40.0.0/16)',
      placeholder: 'vpc-0bbb...',
      defaultValue: '',
      helper: 'Pega el VpcId de lab06-vpc-b.',
      group: 'captured',
    },
    {
      key: 'RT_A_ID',
      label: 'Route Table A ID',
      placeholder: 'rtb-0aaa...',
      defaultValue: '',
      helper: 'Tabla principal de VPC A.',
      group: 'captured',
    },
    {
      key: 'RT_B_ID',
      label: 'Route Table B ID',
      placeholder: 'rtb-0bbb...',
      defaultValue: '',
      helper: 'Tabla principal de VPC B.',
      group: 'captured',
    },
    {
      key: 'PEERING_ID',
      label: 'VPC Peering ID',
      placeholder: 'pcx-0123...',
      defaultValue: '',
      helper: 'Pega el VpcPeeringConnectionId creado.',
      group: 'captured',
    },
  ],
  parts: [
    {
      id: 'parte-a',
      title: 'Parte A — Crear VPC A y VPC B y obtener sus Route Tables',
      partOutcome:
        'Tienes dos VPCs independientes con bloques CIDR no superpuestos (10.30.0.0/16 y 10.40.0.0/16) y sus tablas de rutas listas.',
      steps: [
        {
          id: 'l6-a1',
          title: 'Crear ambas VPCs con CIDRs sin solapamiento',
          description: 'Crea 10.30.0.0/16 y 10.40.0.0/16 y pega ambos VPC_IDs.',
          commands: [
            {
              id: 'l6-cmd-a1',
              title: 'Crear VPC A y VPC B',
              language: 'powershell',
              explanation:
                'Crea las dos redes virtuales que se comunicarán por VPC Peering asegurándote de que sus CIDRs no coincidan.',
              code: 'aws ec2 create-vpc --cidr-block "10.30.0.0/16" --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=lab06-vpc-a}]" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "Vpc.VpcId" --output text\naws ec2 create-vpc --cidr-block "10.40.0.0/16" --tag-specifications "ResourceType=vpc,Tags=[{Key=Name,Value=lab06-vpc-b}]" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "Vpc.VpcId" --output text',
              commandBreakdown: [
                { command: 'create-vpc (10.30.0.0/16)', purpose: 'Crea VPC A e imprime su ID.' },
                { command: 'create-vpc (10.40.0.0/16)', purpose: 'Crea VPC B con CIDR distinto e imprime su ID.' },
              ],
              outcome: 'Ambas VPCs existen aisladas y sin conflicto de rangos IP.',
            },
          ],
          captureVariables: ['VPC_A_ID', 'VPC_B_ID'],
        },
        {
          id: 'l6-a2',
          title: 'Obtener los Route Table IDs de cada VPC',
          description: 'Consulta las tablas principales y pégalas abajo.',
          commands: [
            {
              id: 'l6-cmd-a2',
              title: 'Consultar Route Tables',
              language: 'powershell',
              explanation: 'Recupera los IDs de las tablas de rutas principales creadas automáticamente con cada VPC.',
              code: 'aws ec2 describe-route-tables --filters "Name=vpc-id,Values={{VPC_A_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "RouteTables[0].RouteTableId" --output text\naws ec2 describe-route-tables --filters "Name=vpc-id,Values={{VPC_B_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "RouteTables[0].RouteTableId" --output text',
              commandBreakdown: [
                { command: 'describe-route-tables (VPC A)', purpose: 'Obtiene el ID de la Route Table de VPC A.' },
                { command: 'describe-route-tables (VPC B)', purpose: 'Obtiene el ID de la Route Table de VPC B.' },
              ],
              outcome: 'Ya conoces ambas tablas donde agregarás las rutas simétricas del peering.',
            },
          ],
          captureVariables: ['RT_A_ID', 'RT_B_ID'],
        },
      ],
    },
    {
      id: 'parte-b',
      title: 'Parte B — Crear y Aceptar el VPC Peering',
      partOutcome: 'Estableciste el enlace de peering en estado active entre VPC A y VPC B (USD 0.00/h).',
      steps: [
        {
          id: 'l6-b1',
          title: 'Solicitar la conexión Peering y aceptarla',
          description: 'Crea pcx-..., pega su ID y luego acéptalo.',
          commands: [
            {
              id: 'l6-cmd-b1-create',
              title: 'Crear VPC Peering',
              language: 'powershell',
              explanation: 'Envía la solicitud de peering desde VPC A hacia VPC B (queda en pending-acceptance).',
              code: 'aws ec2 create-vpc-peering-connection --vpc-id "{{VPC_A_ID}}" --peer-vpc-id "{{VPC_B_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "VpcPeeringConnection.VpcPeeringConnectionId" --output text',
              outcome: 'Se creó la conexión pcx-... esperando confirmación del lado receptor.',
            },
            {
              id: 'l6-cmd-b1-accept',
              title: 'Aceptar VPC Peering',
              language: 'powershell',
              explanation: 'Acepta formalmente el peering en la VPC destino para pasar el enlace a estado active.',
              code: 'aws ec2 accept-vpc-peering-connection --vpc-peering-connection-id "{{PEERING_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
              outcome: 'El enlace queda activo, aunque todavía falta configurar el enrutamiento.',
            },
          ],
          captureVariables: ['PEERING_ID'],
        },
      ],
    },
    {
      id: 'parte-c',
      title: 'Parte C — Rutas Simétricas y Política SSM Session Manager',
      partOutcome:
        'Dejaste habilitado el tráfico bidireccional entre ambas VPCs y revisaste el rol administrado para acceder sin SSH.',
      steps: [
        {
          id: 'l6-c1',
          title: 'Configurar rutas simétricas en RT-A y RT-B',
          description: 'Sin rutas en ambos lados el peering no intercambia paquetes.',
          commands: [
            {
              id: 'l6-cmd-c1',
              title: 'Crear rutas simétricas hacia pcx',
              language: 'powershell',
              explanation:
                'Agrega la ruta de ida en VPC A hacia 10.40.0.0/16 y la ruta de retorno en VPC B hacia 10.30.0.0/16.',
              code: 'aws ec2 create-route --route-table-id "{{RT_A_ID}}" --destination-cidr-block "10.40.0.0/16" --vpc-peering-connection-id "{{PEERING_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 create-route --route-table-id "{{RT_B_ID}}" --destination-cidr-block "10.30.0.0/16" --vpc-peering-connection-id "{{PEERING_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
              commandBreakdown: [
                { command: 'create-route (RT_A -> 10.40)', purpose: 'Envía paquetes hacia VPC B a través del peering.' },
                { command: 'create-route (RT_B -> 10.30)', purpose: 'Permite que las respuestas regresen desde VPC B hacia VPC A.' },
              ],
              outcome: 'El enrutamiento privado bidireccional queda completamente funcional.',
            },
          ],
        },
        {
          id: 'l6-c2',
          title: 'Inspeccionar política administrada de SSM Session Manager',
          description: 'Verifica qué permisos da AmazonSSMManagedInstanceCore para reemplazar SSH.',
          commands: [
            {
              id: 'l6-cmd-c2',
              title: 'Consultar política administrada SSM Core',
              language: 'powershell',
              explanation:
                'Muestra la política oficial de AWS que adjuntarías a un IAM Role de EC2 para abrir consola vía Session Manager sin puerto 22.',
              code: 'aws iam get-policy --policy-arn "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore" --profile {{PROFILE_ADMIN}}',
              outcome: 'Validas cómo SSM elimina la necesidad de Bastion Hosts y llaves .pem.',
            },
          ],
        },
      ],
    },
  ],
  verification: [
    {
      id: 'l6-v-happy',
      title: 'Verificar Peering activo y rutas simétricas',
      kind: 'happy',
      description: 'Comprueba que el peering está active y ambas tablas tienen su ruta correspondiente.',
      command: {
        id: 'l6-cmd-v',
        title: 'Validar estado de peering y rutas',
        language: 'powershell',
        code: 'aws ec2 describe-vpc-peering-connections --vpc-peering-connection-ids "{{PEERING_ID}}" --query "VpcPeeringConnections[0].Status" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 describe-route-tables --route-table-ids "{{RT_A_ID}}" "{{RT_B_ID}}" --query "RouteTables[*].{RT:RouteTableId,Routes:Routes[*].[DestinationCidrBlock,VpcPeeringConnectionId,State]}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
      },
      expectedResult: 'Status.Code: active y ambas tablas muestran la ruta hacia {{PEERING_ID}} en estado active.',
    },
  ],
  troubleshooting: {
    scenario:
      'Aceptaste el VPC Peering (status: active) y agregaste 10.40.0.0/16 -> pcx-... en VPC A. Las instancias de VPC A siguen sin recibir respuesta al hacer ping o conectar a VPC B.',
    task: 'Explica la causa más probable en el enrutamiento.',
    hints: [
      {
        title: 'Pista 1 — Dónde mirar primero',
        content: 'La petición sale de VPC A, pero TCP/ICMP necesita camino de regreso desde VPC B.',
      },
      {
        title: 'Pista 2 — Qué revisar en VPC B',
        content: 'Revisa la Route Table de VPC B (y los Security Groups de destino).',
      },
    ],
    solution:
      'Falta la ruta de retorno en la Route Table de VPC B (10.30.0.0/16 -> pcx-...). El peering requiere rutas configuradas explícitamente en ambos extremos.',
  },
  teardown: {
    warning: 'Elimina primero la conexión de Peering y luego ambas VPCs.',
    commands: [
      {
        id: 'l6-cmd-td',
        title: 'Eliminar VPC Peering y ambas VPCs',
        language: 'powershell',
        code: 'aws ec2 delete-vpc-peering-connection --vpc-peering-connection-id "{{PEERING_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-vpc --vpc-id "{{VPC_A_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-vpc --vpc-id "{{VPC_B_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
      },
    ],
    checklist: [
      { id: 'l6-td-pcx', label: 'VPC Peering {{PEERING_ID}} eliminado' },
      { id: 'l6-td-vpcs', label: 'VPC A ({{VPC_A_ID}}) y VPC B ({{VPC_B_ID}}) eliminadas' },
    ],
  },
  quiz: [
    {
      id: 'l6-q1',
      question:
        'Tienes VPC A ↔ VPC B y VPC B ↔ VPC C mediante VPC Peering. ¿Pueden comunicarse VPC A y VPC C pasando por VPC B?',
      options: [
        { key: 'A', text: 'Sí, agregando una ruta estática en VPC B.' },
        {
          key: 'B',
          text: 'No, porque VPC Peering no es transitivo; requiere peering A↔C o AWS Transit Gateway.',
        },
        { key: 'C', text: 'Sí, si están en la misma cuenta AWS.' },
        { key: 'D', text: 'Solo si tienen CIDRs idénticos.' },
      ],
      answer: 'B',
      explanation: 'VPC Peering nunca es transitivo y además prohíbe CIDRs superpuestos.',
    },
    {
      id: 'l6-q2',
      question:
        'Seguridad prohíbe abrir puerto 22 (SSH) y usar Bastion Hosts para administrar instancias EC2 en subnets privadas. ¿Qué elegir?',
      options: [
        { key: 'A', text: 'AWS Direct Connect' },
        { key: 'B', text: 'AWS Systems Manager Session Manager + IAM Role' },
        { key: 'C', text: 'VPC Flow Logs' },
        { key: 'D', text: 'Internet Gateway en la subnet privada' },
      ],
      answer: 'B',
      explanation: 'SSM Session Manager brinda consola segura vía IAM sin puertos entrantes ni bastiones.',
    },
    {
      id: 'l6-q3',
      question:
        'Una empresa quiere conectar 25 VPCs y una red on-premises con un único punto centralizado de enrutamiento. ¿Qué servicio elegir?',
      options: [
        { key: 'A', text: 'Malla completa de VPC Peering' },
        { key: 'B', text: 'AWS Transit Gateway' },
        { key: 'C', text: 'VPC Gateway Endpoint' },
        { key: 'D', text: 'Network ACL compartida' },
      ],
      answer: 'B',
      explanation: 'Transit Gateway implementa topología hub-and-spoke transitiva escalable para decenas de VPCs y on-premises.',
    },
  ],
};
