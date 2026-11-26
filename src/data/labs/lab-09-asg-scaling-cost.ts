import type { LabDefinition } from '../../types/lab';

export const lab09AsgScalingCost: LabDefinition = {
  id: 'lab-09-asg-scaling-cost',
  moduleNumber: '03',
  moduleTitle: 'Cómputo, Balanceo y Alta Disponibilidad',
  labNumber: 'Lab 03',
  title: 'Políticas de Auto Scaling, Simulación de Fallo y Optimización de Costos EC2',
  domain: 'Design Cost-Optimized Architectures (20%) + Design Resilient Architectures (26%)',
  duration: '40 min',
  services: ['EC2 Auto Scaling', 'Target Tracking', 'CloudWatch Alarms', 'EC2 Modelos de Compra'],
  totalCostUsd: 0,
  requiresCostApproval: false,
  costNote:
    'Costo USD 0.00 dentro de Free Tier: usa un ASG mínimo (Min 1, Max 2) con t2.micro/t3.micro sin ALB para evitar cargos extra.',
  costBreakdown: [
    {
      service: 'EC2 Auto Scaling + Target Tracking Policy',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: '2 Alarmas CloudWatch estándar (auto-creadas)',
      rate: 'USD 0.00',
      freeTier: '10 alarmas estándar gratis',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: '1x EC2 t2.micro / t3.micro en ASG (sin ALB)',
      rate: '~USD 0.0116/h',
      freeTier: '750 h/mes gratis (12 meses)',
      estimatedUsd: 'USD 0.00',
    },
  ],
  scenario:
    'La plataforma necesita escalar automáticamente según demanda de CPU, probar su capacidad de auto-recuperación sin pagar por herramientas de carga y elegir el modelo de compra EC2 óptimo para cada tipo de carga.',
  objectives: [
    'Configurar una política Target Tracking (CPU promedio 50%) e inspeccionar las alarmas creadas en CloudWatch.',
    'Simular el fallo de una instancia con set-instance-health Unhealthy y verificar el reemplazo automático.',
    'Aplicar el criterio de precios EC2 (On-Demand vs Savings Plans vs Reserved vs Spot vs Dedicated Hosts).',
  ],
  goldenRule:
    'Usa Target Tracking para escalado sencillo basado en métricas, Spot Instances para cargas stateless tolerantes a interrupciones (hasta 90% ahorro) y Compute Savings Plans para cargas base continuas.',
  diagram: {
    title: 'Target Tracking, Auto-Healing y Modelos de Compra EC2',
    caption: 'Escalado automático sin ALB (USD 0.00 Free Tier) + criterio SAA-C03 de optimización de costos.',
    imagePath: '/diagrams/lab-09-asg-scaling-cost.png',
    drawioPath:
      'modulos/03-compute-ec2-asg-elb/labs/lab-03-asg-scaling-policies-cost/assets/arquitectura.drawio',
    flowSteps: [
      'Target Tracking crea automáticamente dos alarmas en CloudWatch (Scale Out cuando CPU > 50% y Scale In cuando baja sostenidamente).',
      'Scheduled Actions permiten anticipar picos conocidos (ej. lunes 8:00 AM).',
      'Al marcar una instancia Unhealthy con set-instance-health, el ASG la termina y lanza un reemplazo automáticamente.',
      'La carga base se cubre con Savings Plans/Reserved y los picos elásticos tolerantes con Spot Instances.',
    ],
  },
  theory: [
    {
      title: 'Tipos de Políticas de Auto Scaling',
      table: {
        headers: ['Política', 'Cómo funciona', 'Cuándo usarla'],
        rows: [
          ['Target Tracking', 'Mantiene métrica en un valor objetivo (como termostato)', 'Opción por defecto recomendada en AWS'],
          ['Step / Simple Scaling', 'Reacciona por escalones ante una alarma CloudWatch', 'Control fino de cuántos nodos sumar por rango'],
          ['Scheduled Scaling', 'Escala en fecha/hora fija o recurrente (cron)', 'Picos predecibles (ej. horario laboral)'],
          ['Predictive Scaling', 'Usa ML sobre histórico para anticipar el pico antes de que ocurra', 'Cargas cíclicas con arranque lento'],
        ],
      },
    },
    {
      title: 'Modelos de Compra EC2 (Dominio 4: Cost-Optimized)',
      table: {
        headers: ['Modelo', 'Ahorro', 'Cuándo elegirlo en SAA-C03'],
        rows: [
          ['On-Demand', '0% (tarifa base)', 'Pruebas cortas o cargas impredecibles que no pueden interrumpirse'],
          ['Compute Savings Plans', 'Hasta 66%', 'Cargas estables 1 o 3 años; flexible entre familias, regiones, Fargate y Lambda'],
          ['Reserved Instances (Standard)', 'Hasta 72%', 'Cargas estables sin cambios de región/familia (o RDS/ElastiCache)'],
          ['Spot Instances', 'Hasta 90%', 'Batch, CI/CD, Big Data, stateless en ASG tolerante a aviso de 2 min'],
          ['Dedicated Hosts', 'N/A (físico)', 'Licencias BYOL por socket/core físico o cumplimiento regulatorio estricto'],
        ],
      },
    },
  ],
  examTraps: [
    'Spot Instances envía una notificación de interrupción 2 minutos antes de reclamar la capacidad; nunca las uses como único nodo para una base de datos crítica.',
    'Compute Savings Plans cubren automáticamente EC2, AWS Fargate y AWS Lambda sin quedar atado a una familia o región específica.',
    'Si una app requiere licencias Windows/SQL/Oracle vinculadas a sockets o cores físicos, la respuesta es siempre Dedicated Hosts (no Dedicated Instances).',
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
      key: 'SUBNET_A',
      label: 'Subnet AZ-a ID',
      placeholder: 'subnet-0aaa...',
      defaultValue: '',
      helper: 'Subnet en us-east-1a.',
      group: 'captured',
    },
    {
      key: 'SUBNET_B',
      label: 'Subnet AZ-b ID',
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
      helper: 'Launch Template creado en Lab 01.',
      group: 'captured',
    },
    {
      key: 'ASG_NAME',
      label: 'Nombre del ASG',
      placeholder: 'lab09-scaling-asg',
      defaultValue: 'lab09-scaling-asg',
      helper: 'Nombre único del Auto Scaling Group.',
      group: 'config',
    },
    {
      key: 'INSTANCE_ID',
      label: 'EC2 Instance ID activa',
      placeholder: 'i-0123...',
      defaultValue: '',
      helper: 'ID de la instancia lanzada por el ASG para simular el fallo.',
      group: 'captured',
    },
  ],
  parts: [
    {
      id: 'parte-a',
      title: 'Parte A — Crear ASG ligero (Min 1, Max 2) y Target Tracking 50%',
      partOutcome:
        'Desplegaste un Auto Scaling Group gratuito sin ALB y configuraste escalado automático Target Tracking con alarmas automáticas en CloudWatch.',
      steps: [
        {
          id: 'l9-a1',
          title: 'Crear Auto Scaling Group sin ALB',
          description: 'Mantiene costo USD 0.00 en Free Tier y captura el InstanceId lanzado.',
          commands: [
            {
              id: 'l9-cmd-a1',
              title: 'Crear ASG y consultar instancia inicial',
              language: 'powershell',
              explanation:
                'Crea un ASG mínimo (1 a 2 instancias) para practicar políticas de escalado sin pagar balanceador.',
              code: 'aws autoscaling create-auto-scaling-group `\n  --auto-scaling-group-name "{{ASG_NAME}}" `\n  --launch-template "LaunchTemplateId={{LT_ID}},Version=1" `\n  --min-size 1 --max-size 2 --desired-capacity 1 `\n  --vpc-zone-identifier "{{SUBNET_A}},{{SUBNET_B}}" `\n  --health-check-type EC2 --health-check-grace-period 120 `\n  --region {{REGION}} --profile {{PROFILE_ADMIN}}\n\nStart-Sleep -Seconds 15\naws autoscaling describe-auto-scaling-groups --auto-scaling-group-names "{{ASG_NAME}}" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "AutoScalingGroups[0].Instances[0].InstanceId" --output text',
              commandBreakdown: [
                { command: 'create-auto-scaling-group', purpose: 'Crea el grupo con capacidad mínima 1 y máxima 2.' },
                { command: 'describe-auto-scaling-groups', purpose: 'Obtiene el InstanceId de la instancia inicial lanzada.' },
              ],
              outcome: 'El ASG lanzó tu instancia base y capturaste su ID para simular el fallo después.',
            },
          ],
          captureVariables: ['INSTANCE_ID'],
        },
        {
          id: 'l9-a2',
          title: 'Adjuntar política Target Tracking (CPU objetivo 50%)',
          description: 'AWS creará automáticamente las alarmas High y Low en CloudWatch.',
          commands: [
            {
              id: 'l9-cmd-a2',
              title: 'Aplicar Target Tracking Scaling Policy',
              language: 'powershell',
              explanation:
                'Fija como meta mantener la CPU promedio en 50%; AWS crea y gestiona las alarmas de escalado y reducción automáticamente.',
              code: '$tt = \'{"TargetValue":50.0,"PredefinedMetricSpecification":{"PredefinedMetricType":"ASGAverageCPUUtilization"}}\'\n$f = Join-Path $env:TEMP "lab09-tt.json"\n$tt | Out-File -Encoding utf8 $f\naws autoscaling put-scaling-policy --auto-scaling-group-name "{{ASG_NAME}}" --policy-name "lab09-cpu-50-target" --policy-type "TargetTrackingScaling" --target-tracking-configuration "file://$f" --region {{REGION}} --profile {{PROFILE_ADMIN}}\nRemove-Item $f',
              commandBreakdown: [
                { command: 'put-scaling-policy', purpose: 'Aplica TargetTrackingScaling al 50% de ASGAverageCPUUtilization.' },
              ],
              outcome: 'La política quedó activa y generó automáticamente sus alarmas en CloudWatch.',
            },
          ],
        },
      ],
    },
    {
      id: 'parte-b',
      title: 'Parte B — Simular fallo de instancia sin generar tráfico caro',
      partOutcome:
        'Comprobaste en vivo el auto-healing del ASG al reemplazar una instancia Unhealthy sin necesidad de estresar CPU ni generar carga artificial.',
      steps: [
        {
          id: 'l9-b1',
          title: 'Marcar instancia como Unhealthy y observar auto-healing',
          description: 'El ASG terminará la instancia marcada y lanzará automáticamente su reemplazo.',
          commands: [
            {
              id: 'l9-cmd-b1',
              title: 'Simular fallo y consultar actividades de escalado',
              language: 'powershell',
              explanation:
                'Inyecta un estado de salud Unhealthy manual para observar cómo responde el ASG en tiempo real.',
              code: 'aws autoscaling set-instance-health --instance-id "{{INSTANCE_ID}}" --health-status Unhealthy --region {{REGION}} --profile {{PROFILE_ADMIN}}\nStart-Sleep -Seconds 20\naws autoscaling describe-scaling-activities --auto-scaling-group-name "{{ASG_NAME}}" --max-items 5 --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "Activities[*].{Status:StatusCode,Desc:Description}"',
              commandBreakdown: [
                { command: 'set-instance-health Unhealthy', purpose: 'Marca manualmente la instancia como dañada.' },
                { command: 'describe-scaling-activities', purpose: 'Muestra la terminación y el lanzamiento automático del reemplazo.' },
              ],
              outcome: 'Verificas en el log de actividades que Auto Scaling mantiene Desired = 1 automáticamente.',
            },
          ],
        },
      ],
    },
  ],
  verification: [
    {
      id: 'l9-v-happy',
      title: 'Verificar alarmas auto-creadas por Target Tracking',
      kind: 'happy',
      description: 'Confirma en CloudWatch las alarmas High y Low generadas automáticamente.',
      command: {
        id: 'l9-cmd-v',
        title: 'Listar alarmas del ASG en CloudWatch',
        language: 'powershell',
        code: 'aws cloudwatch describe-alarms --alarm-name-prefix "TargetTracking-{{ASG_NAME}}" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "MetricAlarms[*].{Name:AlarmName,Threshold:Threshold,State:StateValue}"',
      },
      expectedResult: 'Muestra las alarmas asociadas a CPUUtilization del ASG.',
    },
  ],
  troubleshooting: {
    scenario:
      'Un ASG escala añadiendo y borrando instancias constantemente cada pocos minutos (flapping) y las nuevas instancias son marcadas Unhealthy mientras aún instalan paquetes.',
    task: 'Indica qué parámetros ajustar para estabilizar el escalado.',
    hints: [
      {
        title: 'Pista 1 — Dónde mirar primero',
        content: 'Compara el tiempo de arranque real de tu User Data frente a HealthCheckGracePeriod.',
      },
      {
        title: 'Pista 2 — Qué revisar en la política',
        content: 'Revisa también EstimatedInstanceWarmup en la política Target Tracking.',
      },
    ],
    solution:
      'Aumenta HealthCheckGracePeriod para cubrir el tiempo completo de inicialización (o mueve la instalación a una Golden AMI) y ajusta el warmup de la política para no evaluar CPU alta durante el boot.',
  },
  teardown: {
    warning: 'Usa --force-delete para terminar la instancia actual y borrar el ASG y sus alarmas.',
    commands: [
      {
        id: 'l9-cmd-td',
        title: 'Eliminar ASG y sus instancias',
        language: 'powershell',
        code: 'aws autoscaling delete-auto-scaling-group --auto-scaling-group-name "{{ASG_NAME}}" --force-delete --region {{REGION}} --profile {{PROFILE_ADMIN}}',
      },
    ],
    checklist: [
      { id: 'l9-td-asg', label: 'ASG {{ASG_NAME}} eliminado y cero instancias activas' },
    ],
  },
  quiz: [
    {
      id: 'l9-q1',
      question:
        'Un trabajo batch stateless puede reanudarse si una instancia se detiene con aviso de 2 minutos. ¿Qué opción de compra minimiza costos?',
      options: [
        { key: 'A', text: 'On-Demand' },
        { key: 'B', text: 'Spot Instances (hasta 90% ahorro)' },
        { key: 'C', text: 'Dedicated Hosts' },
        { key: 'D', text: 'Reserved Instances 3 años' },
      ],
      answer: 'B',
      explanation: 'Spot Instances ofrece el mayor descuento (hasta 90%) para cargas tolerantes a interrupciones.',
    },
    {
      id: 'l9-q2',
      question:
        'Una empresa quiere 1 año de compromiso con flexibilidad para cambiar familias de instancias EC2, regiones y usar AWS Fargate. ¿Qué elegir?',
      options: [
        { key: 'A', text: 'Standard Reserved Instances' },
        { key: 'B', text: 'Compute Savings Plans' },
        { key: 'C', text: 'Spot Instances' },
        { key: 'D', text: 'On-Demand Capacity Reservations' },
      ],
      answer: 'B',
      explanation: 'Compute Savings Plans aplican flexibilidad total entre familias, regiones, EC2, Fargate y Lambda.',
    },
    {
      id: 'l9-q3',
      question:
        'Un software requiere licenciamiento BYOL estricto ligado a sockets y cores físicos del servidor. ¿Qué modelo EC2 cumple?',
      options: [
        { key: 'A', text: 'Dedicated Instances' },
        { key: 'B', text: 'Dedicated Hosts' },
        { key: 'C', text: 'EC2 Spot Fleet' },
        { key: 'D', text: 'Convertible Reserved Instances' },
      ],
      answer: 'B',
      explanation: 'Dedicated Hosts expone los sockets y cores físicos del hardware subyacente para licencias BYOL.',
    },
  ],
};
