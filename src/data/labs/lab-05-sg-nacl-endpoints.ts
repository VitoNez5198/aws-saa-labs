import type { LabDefinition } from '../../types/lab';

export const lab05SgNaclEndpoints: LabDefinition = {
  id: 'lab-05-sg-nacl-endpoints',
  moduleNumber: '02',
  moduleTitle: 'Networking y VPC',
  labNumber: 'Lab 02',
  title: 'Security Groups vs NACLs y VPC Gateway Endpoint a S3',
  domain: 'Design Secure Architectures (30%) + Design Cost-Optimized Architectures (20%)',
  duration: '45 min',
  services: ['Security Groups', 'Network ACLs', 'VPC Gateway Endpoint (S3)', 'Route Tables'],
  totalCostUsd: 0,
  requiresCostApproval: false,
  costNote:
    'Costo USD 0.00 permanente. Security Groups, NACLs y VPC Gateway Endpoints para S3/DynamoDB no tienen costo horario ni por GB procesado.',
  costBreakdown: [
    {
      service: 'Security Groups y Network ACLs',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'VPC Gateway Endpoint (Amazon S3)',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente (S3 y DynamoDB)',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'Interface Endpoint / NAT Gateway (no creados)',
      rate: '~USD 0.01–0.045/h',
      freeTier: 'Evitados usando Gateway Endpoint',
      estimatedUsd: 'USD 0.00',
    },
  ],
  scenario:
    'La capa privada de la aplicación debe aceptar tráfico solo desde el Security Group de la capa web, aplicar reglas de bloqueo explícito por IP/puerto en la subnet, y hablar con Amazon S3 de forma privada sin pasar por internet ni pagar por un NAT Gateway.',
  objectives: [
    'Encadenar Security Groups (Stateful) referenciando otro Security Group ID como origen.',
    'Configurar reglas numeradas en una Network ACL (Stateless) incluyendo puertos efímeros 1024-65535.',
    'Crear un VPC Gateway Endpoint para S3 (USD 0.00) y verificar la inyección del Prefix List en la tabla de rutas.',
  ],
  goldenRule:
    'Para conectar una subnet privada con S3 o DynamoDB sin internet y al menor costo, usa siempre VPC Gateway Endpoint (USD 0.00).',
  diagram: {
    title: 'Security Groups, NACL Stateless y VPC Gateway Endpoint a S3',
    caption: 'Defensa en profundidad dentro de la VPC y ruta privada gratuita hacia Amazon S3.',
    imagePath: '/diagrams/lab-05-sg-nacl-endpoints.png',
    drawioPath:
      'modulos/02-networking-vpc/labs/lab-02-sg-nacl-gateway-endpoint/assets/arquitectura.drawio',
    flowSteps: [
      'La Network ACL evalúa tráfico de entrada y salida por separado en orden numérico (ej. #90 Deny antes que #100 Allow).',
      'SG-App acepta puerto 8080 únicamente desde SG-Web (referencia de SG, no IPs fijas).',
      'El VPC Gateway Endpoint se asocia a la Private Route Table.',
      'AWS inyecta automáticamente una ruta con Prefix List de S3 (pl-... -> vpce-...) sin tráfico a internet.',
    ],
  },
  theory: [
    {
      title: 'Security Group vs Network ACL (Pregunta clásica SAA-C03)',
      table: {
        headers: ['Característica', 'Security Group', 'Network ACL (NACL)'],
        rows: [
          ['Nivel donde actúa', 'Instancia / ENI', 'Subnet completa'],
          ['Estado', 'Stateful (retorno permitido automático)', 'Stateless (entrada y salida independientes)'],
          ['Reglas permitidas', 'Solo Allow (Implícito Deny)', 'Allow y Deny explícitos'],
          ['Orden de evaluación', 'Evalúa todas las reglas juntas', 'En orden numérico ascendente (primera coincidencia gana)'],
        ],
      },
    },
    {
      title: 'VPC Gateway Endpoint vs Interface Endpoint (PrivateLink)',
      bullets: [
        'Gateway Endpoint: gratis (USD 0.00), funciona solo para Amazon S3 y DynamoDB mediante entrada automática en Route Table.',
        'Interface Endpoint: crea una ENI privada en tu subnet, cobra por hora (~USD 0.01/h por AZ) + datos, y soporta decenas de servicios (SQS, Secrets Manager, KMS, SSM, etc.).',
      ],
    },
  ],
  examTraps: [
    'Si una NACL bloquea respuestas de salida, casi siempre olvidaron habilitar los puertos efímeros (1024-65535) en Outbound (o Inbound según dirección).',
    'Para bloquear una IP atacante específica, usa una NACL con regla Deny; los Security Groups no tienen reglas Deny.',
    'Un VPC Gateway Endpoint permite además restringir qué buckets o cuentas pueden accederse mediante una Endpoint Policy.',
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
      key: 'VPC_ID',
      label: 'VPC ID existente',
      placeholder: 'vpc-0123456789abcdef0',
      defaultValue: '',
      helper: 'Pega el VPC_ID de la VPC del Lab anterior (o crea una con el Lab 04).',
      group: 'captured',
    },
    {
      key: 'PRIV_RT_ID',
      label: 'Private Route Table ID',
      placeholder: 'rtb-0priv...',
      defaultValue: '',
      helper: 'Route Table privada donde inyectaremos el Gateway Endpoint.',
      group: 'captured',
    },
    {
      key: 'SG_WEB_ID',
      label: 'SG-Web ID',
      placeholder: 'sg-0web...',
      defaultValue: '',
      helper: 'Pega el GroupId de lab05-sg-web.',
      group: 'captured',
    },
    {
      key: 'SG_APP_ID',
      label: 'SG-App ID',
      placeholder: 'sg-0app...',
      defaultValue: '',
      helper: 'Pega el GroupId de lab05-sg-app.',
      group: 'captured',
    },
    {
      key: 'NACL_ID',
      label: 'Network ACL ID',
      placeholder: 'acl-0123...',
      defaultValue: '',
      helper: 'Pega el NetworkAclId creado en la Parte B.',
      group: 'captured',
    },
    {
      key: 'VPCE_ID',
      label: 'VPC Endpoint ID',
      placeholder: 'vpce-0123...',
      defaultValue: '',
      helper: 'Pega el VpcEndpointId creado en la Parte C.',
      group: 'captured',
    },
  ],
  parts: [
    {
      id: 'parte-a',
      title: 'Parte A — Encadenar Security Groups (Stateful)',
      partOutcome:
        'Aislaste la capa de aplicación para que acepte peticiones únicamente desde la capa web sin depender de IPs fijas.',
      steps: [
        {
          id: 'l5-a1',
          title: 'Crear SG-Web y SG-App referenciando SG-Web',
          description: 'Primero crea SG-Web, pega su ID y luego crea SG-App aceptando solo desde SG-Web.',
          commands: [
            {
              id: 'l5-cmd-a1-web',
              title: 'Crear SG-Web y abrir puerto 80',
              language: 'powershell',
              explanation: 'Crea el firewall de la capa web dentro de tu VPC y devuelve su ID.',
              code: 'aws ec2 create-security-group --group-name "lab05-sg-web" --description "Acceso HTTP publico" --vpc-id "{{VPC_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "GroupId" --output text',
              outcome: 'Tienes el ID de SG-Web para autorizar su puerto 80 y referenciarlo desde SG-App.',
            },
            {
              id: 'l5-cmd-a1-app',
              title: 'Autorizar 80 en SG-Web y crear SG-App referenciando SG-Web',
              language: 'powershell',
              explanation: 'Abre HTTP 80 en SG-Web y crea el Security Group de la capa privada.',
              code: 'aws ec2 authorize-security-group-ingress --group-id "{{SG_WEB_ID}}" --protocol tcp --port 80 --cidr "0.0.0.0/0" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 create-security-group --group-name "lab05-sg-app" --description "Acepta 8080 solo desde SG-Web" --vpc-id "{{VPC_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "GroupId" --output text',
              commandBreakdown: [
                { command: 'authorize-security-group-ingress', purpose: 'Permite tráfico HTTP 80 entrante en SG-Web.' },
                { command: 'create-security-group (sg-app)', purpose: 'Crea el Security Group para la capa de aplicación.' },
              ],
              outcome: 'SG-Web ya recibe HTTP y SG-App quedó creado para encadenarse.',
            },
            {
              id: 'l5-cmd-a1-ref',
              title: 'Regla 8080 en SG-App desde SG-Web',
              language: 'powershell',
              explanation:
                'Autoriza tráfico al puerto 8080 usando --source-group en lugar de una IP o CIDR.',
              code: 'aws ec2 authorize-security-group-ingress --group-id "{{SG_APP_ID}}" --protocol tcp --port 8080 --source-group "{{SG_WEB_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
              outcome: 'Cualquier instancia con SG-Web puede hablar con SG-App por el puerto 8080 aunque escale y cambie de IP.',
            },
          ],
          captureVariables: ['SG_WEB_ID', 'SG_APP_ID'],
        },
      ],
    },
    {
      id: 'parte-b',
      title: 'Parte B — Network ACL Stateless y Puertos Efímeros',
      partOutcome:
        'Configuraste reglas explícitas de bloqueo por número y la regla de retorno para puertos efímeros que exige una NACL stateless.',
      steps: [
        {
          id: 'l5-b1',
          title: 'Crear NACL y reglas numeradas (#90 Deny SSH, #100 Allow HTTP + Efímeros)',
          description: 'Crea la NACL, pega su ID y agrega las reglas de entrada y salida.',
          commands: [
            {
              id: 'l5-cmd-b1-create',
              title: 'Crear Network ACL',
              language: 'powershell',
              explanation: 'Crea una NACL vacía personalizada (por defecto bloquea todo entrada y salida hasta agregar reglas).',
              code: 'aws ec2 create-network-acl --vpc-id "{{VPC_ID}}" --tag-specifications "ResourceType=network-acl,Tags=[{Key=Name,Value=lab05-nacl}]" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "NetworkAcl.NetworkAclId" --output text',
              outcome: 'Obtienes el ID de la NACL para cargar las reglas numeradas.',
            },
            {
              id: 'l5-cmd-b1-rules',
              title: 'Agregar reglas Inbound y Outbound (efímeros 1024-65535)',
              language: 'powershell',
              explanation:
                'Demuestra el orden de evaluación (#90 Deny vence antes que reglas más altas) y habilita el retorno TCP por puertos efímeros porque la NACL es stateless.',
              code: 'aws ec2 create-network-acl-entry --network-acl-id "{{NACL_ID}}" --rule-number 90 --protocol tcp --port-range "From=22,To=22" --cidr-block "0.0.0.0/0" --rule-action deny --ingress --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 create-network-acl-entry --network-acl-id "{{NACL_ID}}" --rule-number 100 --protocol tcp --port-range "From=80,To=80" --cidr-block "0.0.0.0/0" --rule-action allow --ingress --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 create-network-acl-entry --network-acl-id "{{NACL_ID}}" --rule-number 100 --protocol tcp --port-range "From=1024,To=65535" --cidr-block "0.0.0.0/0" --rule-action allow --egress --region {{REGION}} --profile {{PROFILE_ADMIN}}',
              commandBreakdown: [
                { command: 'rule-number 90 --rule-action deny', purpose: 'Bloquea explícitamente puerto 22 SSH antes de evaluar reglas posteriores.' },
                { command: 'rule-number 100 --ingress (80)', purpose: 'Permite entrada HTTP en el puerto 80.' },
                { command: 'rule-number 100 --egress (1024-65535)', purpose: 'Permite la salida de respuestas TCP hacia los puertos efímeros del cliente.' },
              ],
              outcome: 'La NACL bloquea SSH y permite tráfico HTTP bidireccional completo.',
            },
          ],
          captureVariables: ['NACL_ID'],
        },
      ],
    },
    {
      id: 'parte-c',
      title: 'Parte C — Crear VPC Gateway Endpoint para Amazon S3 (USD 0.00)',
      partOutcome:
        'Habilitaste conectividad privada y gratuita desde tu tabla de rutas privada hacia Amazon S3 sin pasar por internet ni NAT Gateway.',
      steps: [
        {
          id: 'l5-c1',
          title: 'Crear el Gateway Endpoint asociado a la Route Table privada',
          description: 'AWS inyectará automáticamente la ruta pl-... -> vpce-... en Private-RT.',
          commands: [
            {
              id: 'l5-cmd-c1',
              title: 'Crear VPC Gateway Endpoint S3',
              language: 'powershell',
              explanation:
                'Crea un endpoint de tipo Gateway en la red troncal de AWS asociado a tu tabla de rutas privada.',
              code: 'aws ec2 create-vpc-endpoint `\n  --vpc-id "{{VPC_ID}}" `\n  --vpc-endpoint-type Gateway `\n  --service-name "com.amazonaws.{{REGION}}.s3" `\n  --route-table-ids "{{PRIV_RT_ID}}" `\n  --region {{REGION}} --profile {{PROFILE_ADMIN}} `\n  --query "VpcEndpoint.VpcEndpointId" --output text',
              outcome:
                'AWS agrega automáticamente una ruta con el Prefix List de S3 hacia este endpoint en Private-RT sin costo alguno.',
            },
          ],
          captureVariables: ['VPCE_ID'],
        },
      ],
    },
  ],
  verification: [
    {
      id: 'l5-v-happy',
      title: 'Verificar ruta privada de S3 en Private-RT',
      kind: 'happy',
      description: 'Comprueba que AWS agregó un Prefix List pl-... apuntando al Gateway Endpoint.',
      command: {
        id: 'l5-cmd-v-happy',
        title: 'Inspeccionar rutas de Private-RT',
        language: 'powershell',
        code: 'aws ec2 describe-route-tables --route-table-ids "{{PRIV_RT_ID}}" --query "RouteTables[0].Routes" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
      },
      expectedResult: 'Aparece una ruta con DestinationPrefixListId: pl-... y GatewayId: {{VPCE_ID}}.',
    },
    {
      id: 'l5-v-sec',
      title: 'Verificar encadenamiento en SG-App',
      kind: 'happy',
      description: 'Confirma que SG-App referencia SG-Web sin CIDR abierto.',
      command: {
        id: 'l5-cmd-v-sec',
        title: 'Describir SG-App',
        language: 'powershell',
        code: 'aws ec2 describe-security-groups --group-ids "{{SG_APP_ID}}" --query "SecurityGroups[0].IpPermissions" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
      },
      expectedResult: 'UserIdGroupPairs contiene {{SG_WEB_ID}} en puerto 8080.',
    },
  ],
  troubleshooting: {
    scenario:
      'Una EC2 web detrás de una NACL personalizada recibe peticiones en el puerto 80 (Inbound Allow #100 TCP 80), pero el navegador del cliente se queda esperando y hace timeout.',
    task: 'Diagnostica qué regla falta en la NACL.',
    hints: [
      {
        title: 'Pista 1 — Dónde mirar primero',
        content: 'Los Security Groups son stateful; el problema está en la Network ACL que es stateless.',
      },
      {
        title: 'Pista 2 — Qué revisar en la NACL',
        content:
          'Los paquetes de respuesta hacia el cliente salen hacia puertos efímeros altos (no hacia el 80).',
      },
    ],
    solution:
      'Falta la regla Outbound Allow para los puertos efímeros 1024–65535 en la Network ACL. Como la NACL es stateless, no permite el retorno automáticamente.',
  },
  teardown: {
    warning: 'Elimina primero el Gateway Endpoint, luego la NACL y finalmente SG-App antes que SG-Web.',
    commands: [
      {
        id: 'l5-cmd-td',
        title: 'Eliminar Endpoint, NACL y Security Groups',
        language: 'powershell',
        code: 'aws ec2 delete-vpc-endpoints --vpc-endpoint-ids "{{VPCE_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-network-acl --network-acl-id "{{NACL_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-security-group --group-id "{{SG_APP_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-security-group --group-id "{{SG_WEB_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
      },
    ],
    checklist: [
      { id: 'l5-td-vpce', label: 'VPC Endpoint {{VPCE_ID}} eliminado' },
      { id: 'l5-td-nacl', label: 'NACL {{NACL_ID}} eliminada' },
      { id: 'l5-td-sg', label: 'Security Groups {{SG_APP_ID}} y {{SG_WEB_ID}} eliminados' },
    ],
  },
  quiz: [
    {
      id: 'l5-q1',
      question:
        'Un sistema en subnet privada debe descargar terabytes desde S3 sin salir a internet y minimizando costos. ¿Qué implementar?',
      options: [
        { key: 'A', text: 'NAT Gateway en cada AZ' },
        { key: 'B', text: 'VPC Gateway Endpoint para S3 asociado a la Route Table privada' },
        { key: 'C', text: 'VPC Interface Endpoint (PrivateLink) para S3' },
        { key: 'D', text: 'Internet Gateway directo en la subnet privada' },
      ],
      answer: 'B',
      explanation: 'El Gateway Endpoint para S3 es gratuito (USD 0.00/h y USD 0.00/GB intra-región).',
    },
    {
      id: 'l5-q2',
      question:
        'Necesitas bloquear explícitamente una dirección IP maliciosa específica a nivel de subnet. ¿Qué herramienta usar?',
      options: [
        { key: 'A', text: 'Security Group' },
        { key: 'B', text: 'Network ACL (NACL)' },
        { key: 'C', text: 'Route Table' },
        { key: 'D', text: 'AWS STS' },
      ],
      answer: 'B',
      explanation: 'Solo las NACLs soportan reglas explícitas de Deny.',
    },
    {
      id: 'l5-q3',
      question:
        '¿Qué servicios AWS soportan VPC Gateway Endpoint (en lugar de Interface Endpoint)?',
      options: [
        { key: 'A', text: 'Amazon S3 y Amazon DynamoDB únicamente' },
        { key: 'B', text: 'Todos los servicios AWS' },
        { key: 'C', text: 'S3, SQS y Secrets Manager' },
        { key: 'D', text: 'EC2 y RDS únicamente' },
      ],
      answer: 'A',
      explanation: 'Únicamente Amazon S3 y DynamoDB soportan Gateway Endpoints.',
    },
  ],
};
