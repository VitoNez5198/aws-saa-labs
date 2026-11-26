import type { LabDefinition } from '../../types/lab';

export const lab08AlbAsg: LabDefinition = {
  id: 'lab-08-alb-asg',
  moduleNumber: '03',
  moduleTitle: 'Cómputo, Balanceo y Alta Disponibilidad',
  labNumber: 'Lab 02',
  title: 'Application Load Balancer (ALB), Target Groups y ASG Multi-AZ',
  domain: 'Design Resilient Architectures (26%) + Design High-Performing Architectures (24%)',
  duration: '45–60 min',
  services: ['Application Load Balancer', 'Target Groups', 'EC2 Auto Scaling Group', 'Security Groups'],
  totalCostUsd: 0.03,
  requiresCostApproval: true,
  costNote:
    'Gratis en los primeros 12 meses de Free Tier (750 h ALB + 750 h EC2). Si tu cuenta superó el Free Tier, cuesta ~USD 0.03–0.05 por 1 hora (~USD 16.50/mes si dejas el ALB olvidado). Ejecuta el teardown apenas termines.',
  costBreakdown: [
    {
      service: 'Application Load Balancer (1 h)',
      rate: 'USD 0.0225/h + LCU',
      freeTier: '750 h/mes gratis (primeros 12 meses)',
      estimatedUsd: 'USD 0.00 / ~0.025',
    },
    {
      service: '2x EC2 t2.micro / t3.micro (1 h)',
      rate: '~USD 0.0116/h c/u',
      freeTier: '750 h/mes totales (primeros 12 meses)',
      estimatedUsd: 'USD 0.00 / ~0.023',
    },
    {
      service: 'Target Group, ASG y Security Groups',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente',
      estimatedUsd: 'USD 0.00',
    },
  ],
  scenario:
    'La aplicación web no puede depender de una sola instancia. Necesitamos un Application Load Balancer público en 2 Zonas de Disponibilidad que distribuya tráfico HTTP hacia instancias EC2 protegidas con Security Groups encadenados y gobernadas por un Auto Scaling Group.',
  objectives: [
    'Encadenar SG-ALB -> SG-EC2 para que nadie acceda a las instancias saltándose el balanceador.',
    'Configurar Target Group + ALB Multi-AZ + ASG con HealthCheckType=ELB.',
    'Comprobar la auto-recuperación eliminando 1 instancia y viendo al ASG reponerla automáticamente.',
  ],
  goldenRule:
    'Usa ALB para HTTP/HTTPS (Capa 7), NLB para TCP/UDP de ultrabaja latencia o IP fija (Capa 4), y configura HealthCheckType=ELB en el ASG para detectar fallos de la aplicación.',
  diagram: {
    title: 'Application Load Balancer Multi-AZ + Auto Scaling Group',
    caption: 'Balanceo L7 en 2 AZs con Security Groups encadenados y reemplazo automático ante fallos.',
    imagePath: '/diagrams/lab-08-alb-asg.png',
    drawioPath:
      'modulos/03-compute-ec2-asg-elb/labs/lab-02-alb-target-group-asg/assets/arquitectura.drawio',
    flowSteps: [
      'Los clientes envían tráfico HTTP :80 al DNS del ALB a través del Internet Gateway.',
      'SG-ALB recibe puerto 80 público; SG-EC2 solo acepta puerto 80 desde SG-ALB.',
      'El Target Group evalúa la salud HTTP (/) y distribuye peticiones entre AZ-a y AZ-b.',
      'El ASG (Min 2, Desired 2, Max 3) usa ELB Health Checks y reemplaza instancias caídas o Unhealthy.',
    ],
  },
  theory: [
    {
      title: 'ALB vs NLB vs GWLB (Decisión en SAA-C03)',
      table: {
        headers: ['Tipo ELB', 'Capa OSI', 'Cuándo elegirlo en el examen'],
        rows: [
          ['Application Load Balancer (ALB)', 'Capa 7 (HTTP/HTTPS/gRPC)', 'Enrutamiento por Path (/api), Host, Headers, WebSockets, TLS offload'],
          ['Network Load Balancer (NLB)', 'Capa 4 (TCP/UDP/TLS)', 'Millones req/s, latencia mínima, IP estática / Elastic IP por AZ, preserva IP cliente'],
          ['Gateway Load Balancer (GWLB)', 'Capa 3/4 (GENEVE)', 'Inspección transparente con firewalls/IDS/IPS de terceros'],
        ],
      },
    },
    {
      title: 'EC2 Health Check vs ELB Health Check en un ASG',
      bullets: [
        'EC2 Health Check (defecto): solo verifica que la VM esté encendida (status checks). Si Nginx/Apache muere dentro de Linux, no reemplaza la instancia.',
        'ELB Health Check: el ASG confía en el Target Group HTTP del ALB; si la app devuelve 500 o timeout, marca la instancia Unhealthy y la reemplaza.',
      ],
    },
  ],
  examTraps: [
    'Un ALB no tiene Elastic IP fija por defecto (usa DNS dinámico); si el enunciado pide "IP estática para whitelist", usa NLB (o Global Accelerator frente al ALB).',
    'Para leer la IP real del cliente detrás de un ALB, la app debe consultar la cabecera HTTP X-Forwarded-For.',
    'Cross-Zone Load Balancing viene activado por defecto en ALB (sin costo extra entre AZs) y desactivado por defecto en NLB.',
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
      label: 'VPC ID',
      placeholder: 'vpc-0123...',
      defaultValue: '',
      helper: 'VPC donde desplegarás ALB y ASG.',
      group: 'captured',
    },
    {
      key: 'PUB_SUBNET_A',
      label: 'Public Subnet AZ-a',
      placeholder: 'subnet-0aaa...',
      defaultValue: '',
      helper: 'Subnet en us-east-1a.',
      group: 'captured',
    },
    {
      key: 'PUB_SUBNET_B',
      label: 'Public Subnet AZ-b',
      placeholder: 'subnet-0bbb...',
      defaultValue: '',
      helper: 'Subnet en us-east-1b.',
      group: 'captured',
    },
    {
      key: 'LT_ID',
      label: 'Launch Template ID',
      placeholder: 'lt-0123...',
      defaultValue: '',
      helper: 'Launch Template de EC2 (con SG-EC2 o actualizado).',
      group: 'captured',
    },
    {
      key: 'SG_ALB_ID',
      label: 'SG-ALB ID',
      placeholder: 'sg-0alb...',
      defaultValue: '',
      helper: 'Security Group público del ALB.',
      group: 'captured',
    },
    {
      key: 'SG_EC2_ID',
      label: 'SG-EC2 ID',
      placeholder: 'sg-0ec2...',
      defaultValue: '',
      helper: 'Security Group de las instancias (solo desde SG-ALB).',
      group: 'captured',
    },
    {
      key: 'TG_ARN',
      label: 'Target Group ARN',
      placeholder: 'arn:aws:elasticloadbalancing:...',
      defaultValue: '',
      helper: 'ARN del Target Group lab08-web-tg.',
      group: 'captured',
    },
    {
      key: 'ALB_ARN',
      label: 'ALB ARN',
      placeholder: 'arn:aws:elasticloadbalancing:...',
      defaultValue: '',
      helper: 'ARN del Application Load Balancer.',
      group: 'captured',
    },
    {
      key: 'LISTENER_ARN',
      label: 'Listener ARN',
      placeholder: 'arn:aws:elasticloadbalancing:...',
      defaultValue: '',
      helper: 'ARN del Listener HTTP 80.',
      group: 'captured',
    },
    {
      key: 'ALB_DNS',
      label: 'DNS Name del ALB',
      placeholder: 'lab08-alb-123456.us-east-1.elb.amazonaws.com',
      defaultValue: '',
      helper: 'DNS público del ALB para probar desde navegador/curl.',
      group: 'captured',
    },
  ],
  parts: [
    {
      id: 'parte-a',
      title: 'Parte A — Encadenar SG-ALB y SG-EC2',
      partOutcome:
        'Aseguraste tus futuras instancias EC2 para que acepten HTTP 80 únicamente cuando el tráfico proviene del ALB.',
      steps: [
        {
          id: 'l8-a1',
          title: 'Crear SG-ALB y SG-EC2 (solo acepta desde SG-ALB)',
          description: 'Captura ambos GroupIds.',
          commands: [
            {
              id: 'l8-cmd-a1',
              title: 'Crear ambos Security Groups',
              language: 'powershell',
              explanation:
                'Crea dos firewalls separados: uno público para el balanceador y otro interno para la flota de instancias.',
              code: 'aws ec2 create-security-group --group-name "lab08-sg-alb" --description "ALB HTTP 80 publico" --vpc-id "{{VPC_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "GroupId" --output text\naws ec2 create-security-group --group-name "lab08-sg-ec2" --description "Solo acepta desde SG-ALB" --vpc-id "{{VPC_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "GroupId" --output text',
              commandBreakdown: [
                { command: 'create-security-group (sg-alb)', purpose: 'Security Group de entrada pública al ALB.' },
                { command: 'create-security-group (sg-ec2)', purpose: 'Security Group privado para instancias del ASG.' },
              ],
              outcome: 'Tienes los dos IDs listos para encadenar sus reglas.',
            },
            {
              id: 'l8-cmd-a1-rules',
              title: 'Configurar reglas encadenadas',
              language: 'powershell',
              explanation:
                'Abre puerto 80 en SG-ALB hacia internet y limita el puerto 80 en SG-EC2 exclusivamente al origen SG-ALB.',
              code: 'aws ec2 authorize-security-group-ingress --group-id "{{SG_ALB_ID}}" --protocol tcp --port 80 --cidr "0.0.0.0/0" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 authorize-security-group-ingress --group-id "{{SG_EC2_ID}}" --protocol tcp --port 80 --source-group "{{SG_ALB_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
              commandBreakdown: [
                { command: 'ingress --cidr 0.0.0.0/0', purpose: 'Permite tráfico web público hacia el ALB.' },
                { command: 'ingress --source-group SG_ALB', purpose: 'Bloquea acceso directo a las EC2; solo pasa lo que viene del ALB.' },
              ],
              outcome: 'Queda aplicada la defensa en profundidad entre balanceador y servidores.',
            },
          ],
          captureVariables: ['SG_ALB_ID', 'SG_EC2_ID'],
        },
      ],
    },
    {
      id: 'parte-b',
      title: 'Parte B — Crear Target Group, ALB Multi-AZ y Listener 80',
      partOutcome:
        'Publicaste un punto de entrada único Multi-AZ con chequeo de salud HTTP listo para recibir las instancias del Auto Scaling.',
      steps: [
        {
          id: 'l8-b1',
          title: 'Crear Target Group y ALB en 2 AZs',
          description: 'Captura TG_ARN, ALB_ARN y ALB_DNS.',
          commands: [
            {
              id: 'l8-cmd-b1-tg',
              title: 'Crear Target Group HTTP',
              language: 'powershell',
              explanation:
                'Crea el grupo de destinos donde se registrarán las instancias y configura el Health Check en "/".',
              code: 'aws elbv2 create-target-group --name "lab08-web-tg" --protocol HTTP --port 80 --vpc-id "{{VPC_ID}}" --health-check-path "/" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "TargetGroups[0].TargetGroupArn" --output text',
              outcome: 'Obtienes el ARN del Target Group para conectarlo al Listener y al ASG.',
            },
            {
              id: 'l8-cmd-b1-alb',
              title: 'Crear ALB Multi-AZ y obtener DNS',
              language: 'powershell',
              explanation:
                'Despliega el Application Load Balancer en dos Zonas de Disponibilidad y devuelve su ARN y nombre DNS.',
              code: 'aws elbv2 create-load-balancer --name "lab08-alb" --subnets "{{PUB_SUBNET_A}}" "{{PUB_SUBNET_B}}" --security-groups "{{SG_ALB_ID}}" --scheme internet-facing --type application --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "LoadBalancers[0].[LoadBalancerArn,DNSName]" --output text',
              outcome: 'El ALB quedó aprovisionado en dos AZs con un único DNS público.',
            },
          ],
          captureVariables: ['TG_ARN', 'ALB_ARN', 'ALB_DNS'],
        },
        {
          id: 'l8-b2',
          title: 'Crear Listener HTTP 80 hacia el Target Group',
          description: 'Captura el LISTENER_ARN.',
          commands: [
            {
              id: 'l8-cmd-b2',
              title: 'Crear Listener en puerto 80',
              language: 'powershell',
              explanation: 'Conecta el puerto 80 entrante del ALB con el Target Group creado en el paso anterior.',
              code: 'aws elbv2 create-listener --load-balancer-arn "{{ALB_ARN}}" --protocol HTTP --port 80 --default-actions "Type=forward,TargetGroupArn={{TG_ARN}}" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "Listeners[0].ListenerArn" --output text',
              outcome: 'El ALB ya sabe reenviar todas las peticiones HTTP al Target Group.',
            },
          ],
          captureVariables: ['LISTENER_ARN'],
        },
      ],
    },
    {
      id: 'parte-c',
      title: 'Parte C — Crear Auto Scaling Group Multi-AZ con HealthCheck ELB',
      partOutcome:
        'Tu arquitectura ya mantiene automáticamente 2 instancias activas repartidas en 2 AZs y las reemplaza si falla la respuesta HTTP.',
      steps: [
        {
          id: 'l8-c1',
          title: 'Crear ASG (Min 2, Desired 2, Max 3) conectado al Target Group',
          description: 'Asegúrate de que tu Launch Template tenga asociado SG_EC2 (o crea versión 2).',
          commands: [
            {
              id: 'l8-cmd-c1',
              title: 'Crear Auto Scaling Group Multi-AZ',
              language: 'powershell',
              explanation:
                'Crea el grupo de escalado en ambas subnets, registra sus instancias automáticamente en el Target Group y activa Health Checks tipo ELB.',
              code: 'aws autoscaling create-auto-scaling-group `\n  --auto-scaling-group-name "lab08-web-asg" `\n  --launch-template "LaunchTemplateId={{LT_ID}},Version=$Latest" `\n  --min-size 2 --max-size 3 --desired-capacity 2 `\n  --vpc-zone-identifier "{{PUB_SUBNET_A}},{{PUB_SUBNET_B}}" `\n  --target-group-arns "{{TG_ARN}}" `\n  --health-check-type ELB `\n  --health-check-grace-period 180 `\n  --region {{REGION}} --profile {{PROFILE_ADMIN}}',
              outcome:
                'El ASG lanza 2 instancias (1 por AZ), las registra en el ALB y vigila la salud real de la aplicación.',
            },
          ],
        },
      ],
    },
  ],
  verification: [
    {
      id: 'l8-v-happy',
      title: 'Verificar Targets Healthy y balanceo Multi-AZ',
      kind: 'happy',
      description: 'Espera ~2 minutos hasta ver ambos targets healthy y consulta el ALB 4 veces.',
      command: {
        id: 'l8-cmd-v',
        title: 'Comprobar salud y balanceo del ALB',
        language: 'powershell',
        code: 'aws elbv2 describe-target-health --target-group-arn "{{TG_ARN}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\n1..4 | ForEach-Object { (Invoke-WebRequest -Uri "http://{{ALB_DNS}}/" -UseBasicParsing).Content }',
      },
      expectedResult: 'Alterna respuestas entre las instancias de AZ-a y AZ-b.',
    },
  ],
  troubleshooting: {
    scenario:
      'El ALB y el ASG están activos, pero el Target Group marca todas las instancias como Unhealthy y el navegador muestra 502 Bad Gateway / 504 Timeout.',
    task: 'Identifica las dos causas más probables.',
    hints: [
      {
        title: 'Pista 1 — Seguridad de red entre capas',
        content: '¿SG-EC2 permite el puerto 80 proveniente de SG-ALB?',
      },
      {
        title: 'Pista 2 — Ruta del Health Check',
        content:
          'Si la red está bien, revisa si el HealthCheckPath configurado en el Target Group devuelve HTTP 200 o está devolviendo 404/301.',
      },
    ],
    solution:
      'La causa más frecuente es olvidar autorizar el puerto 80 en SG-EC2 desde SG-ALB (provoca timeout del Health Check). La segunda es un HealthCheckPath inexistente que devuelve 404.',
  },
  teardown: {
    warning:
      'No olvides borrar el ALB apenas termines: un ALB encendido sin usar cuesta ~USD 16.50/mes.',
    commands: [
      {
        id: 'l8-cmd-td',
        title: 'Eliminar ASG, Listener, ALB, Target Group y Security Groups',
        language: 'powershell',
        code: 'aws autoscaling delete-auto-scaling-group --auto-scaling-group-name "lab08-web-asg" --force-delete --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws elbv2 delete-listener --listener-arn "{{LISTENER_ARN}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws elbv2 delete-load-balancer --load-balancer-arn "{{ALB_ARN}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\nStart-Sleep -Seconds 15\naws elbv2 delete-target-group --target-group-arn "{{TG_ARN}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-security-group --group-id "{{SG_EC2_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-security-group --group-id "{{SG_ALB_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
      },
    ],
    checklist: [
      { id: 'l8-td-asg', label: 'ASG lab08-web-asg eliminado y sus instancias terminadas' },
      { id: 'l8-td-alb', label: 'Listener, ALB y Target Group eliminados' },
      { id: 'l8-td-sg', label: 'Security Groups SG-EC2 y SG-ALB eliminados' },
    ],
  },
  quiz: [
    {
      id: 'l8-q1',
      question:
        'Una app web detrás de un ALB necesita registrar la IP real del cliente. ¿Qué cabecera HTTP debe leer?',
      options: [
        { key: 'A', text: 'Host' },
        { key: 'B', text: 'X-Forwarded-For' },
        { key: 'C', text: 'User-Agent' },
        { key: 'D', text: 'Cache-Control' },
      ],
      answer: 'B',
      explanation: 'El ALB inserta la IP original del cliente en X-Forwarded-For.',
    },
    {
      id: 'l8-q2',
      question:
        'Un servicio TCP de juegos necesita manejar millones de conexiones por segundo con latencia mínima e IP estática por AZ. ¿Qué balanceador elegir?',
      options: [
        { key: 'A', text: 'Application Load Balancer' },
        { key: 'B', text: 'Network Load Balancer (NLB)' },
        { key: 'C', text: 'Gateway Load Balancer' },
        { key: 'D', text: 'API Gateway HTTP' },
      ],
      answer: 'B',
      explanation: 'El NLB opera en Capa 4 con latencia ultra baja y soporta Elastic IPs estáticas por AZ.',
    },
    {
      id: 'l8-q3',
      question:
        'Un ASG usa EC2 Health Check; el servidor Linux sigue encendido pero el proceso Nginx cayó devolviendo 502. ¿Qué ocurre?',
      options: [
        { key: 'A', text: 'El ASG lo detecta y reemplaza inmediatamente.' },
        { key: 'B', text: 'El ASG NO reemplaza la instancia hasta cambiar HealthCheckType a ELB.' },
        { key: 'C', text: 'El Target Group reinicia Linux automáticamente.' },
        { key: 'D', text: 'El ALB cambia al puerto 443 solo.' },
      ],
      answer: 'B',
      explanation: 'EC2 Health Check solo mira salud de VM; para validar la salud HTTP de la app se necesita HealthCheckType=ELB.',
    },
  ],
};
