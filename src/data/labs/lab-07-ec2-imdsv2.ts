import type { LabDefinition } from '../../types/lab';

export const lab07Ec2Imdsv2: LabDefinition = {
  id: 'lab-07-ec2-imdsv2',
  moduleNumber: '03',
  moduleTitle: 'Cómputo, Balanceo y Alta Disponibilidad',
  labNumber: 'Lab 01',
  title: 'EC2, Launch Templates, User Data, Golden AMI e IMDSv2',
  domain: 'Design Resilient Architectures (26%) + Design Secure Architectures (30%)',
  duration: '45 min',
  services: ['Amazon EC2', 'Launch Templates', 'User Data', 'Golden AMI', 'IMDSv2', 'SSM Parameter'],
  totalCostUsd: 0,
  requiresCostApproval: false,
  costNote:
    'Costo USD 0.00 dentro de Free Tier (t2.micro/t3.micro ~30 min + EBS 8 GB + snapshot temporal borrado en teardown). Sin Free Tier cuesta ~USD 0.017/h; termina la EC2 y borra AMI + Snapshot al cerrar.',
  costBreakdown: [
    {
      service: 'SSM Parameter público (AMI AL2023) y Launch Template',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'EC2 t2.micro / t3.micro + EBS gp3 8 GB (~30 min)',
      rate: '~USD 0.0116/h',
      freeTier: '750 h/mes + 30 GB EBS gratis (12 meses)',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'IPv4 pública + Snapshot temporal de Golden AMI',
      rate: 'USD 0.005/h / USD 0.05/GB-mes',
      freeTier: '750 h IPv4 / < USD 0.001 por 30 min',
      estimatedUsd: 'USD 0.00',
    },
  ],
  scenario:
    'El equipo necesita estandarizar servidores web en EC2 mediante Launch Templates reutilizables, proteger el acceso a metadatos e IAM Roles frente a ataques SSRF exigiendo IMDSv2, y comparar el arranque con User Data frente a una Golden AMI.',
  objectives: [
    'Consultar la última AMI oficial de Amazon Linux 2023 desde SSM Parameter Store sin hardcodear IDs.',
    'Crear un Launch Template con User Data y MetadataOptions exigiendo IMDSv2 (HttpTokens=required).',
    'Crear una Golden AMI y limpiar correctamente tanto la AMI como su Snapshot EBS asociado.',
  ],
  goldenRule:
    'Exige siempre IMDSv2 (HttpTokens=required) para mitigar ataques SSRF contra credenciales IAM, y usa Golden AMIs cuando un Auto Scaling Group necesite arrancar rápido.',
  diagram: {
    title: 'EC2 Launch Template, IMDSv2 Obligatorio y Golden AMI',
    caption: 'Flujo de provisión reproducible desde SSM AMI pública hacia Launch Template y Golden AMI.',
    imagePath: '/diagrams/lab-07-ec2-imdsv2.png',
    drawioPath:
      'modulos/03-compute-ec2-asg-elb/labs/lab-01-ec2-launch-template-imdsv2/assets/arquitectura.drawio',
    flowSteps: [
      'AWS CLI consulta la última AMI oficial en SSM Parameter Store (/aws/service/ami-amazon-linux-latest/...).',
      'El Launch Template define tipo t2.micro, User Data HTTP y HttpTokens=required (IMDSv2).',
      'Al arrancar, User Data solicita token PUT a 169.254.169.254 para leer instance-id y AZ; peticiones IMDSv1 sin token reciben 401.',
      'Desde la instancia configurada se genera una Golden AMI (+ Snapshot) lista para escalar en segundos.',
    ],
  },
  theory: [
    {
      title: 'IMDSv1 vs IMDSv2 (Seguridad de Metadatos en EC2)',
      table: {
        headers: ['Aspecto', 'IMDSv1 (Legado)', 'IMDSv2 (Recomendado)'],
        rows: [
          ['Método de acceso', 'GET directo a 169.254.169.254', 'PUT para token de sesión + GET con header'],
          ['Riesgo SSRF', 'Vulnerable a SSRF simple por GET', 'Mitiga SSRF y proxies abiertos (hop limit = 1)'],
          ['Configuración en Launch Template', 'HttpTokens = optional', 'HttpTokens = required'],
        ],
      },
    },
    {
      title: 'User Data vs Golden AMI en Auto Scaling',
      bullets: [
        'User Data: corre solo en el primer arranque; ideal para configuración ligera o dinámica, pero suma minutos si instala muchos paquetes.',
        'Golden AMI: imagen pre-horneada con el software ya instalado (ej. con EC2 Image Builder o Packer); reduce el arranque a segundos.',
        'Recuerda siempre: borrar una AMI requiere deregister-image y además delete-snapshot del snapshot EBS asociado para evitar cargos residuales.',
      ],
    },
  ],
  examTraps: [
    'Launch Configurations está deprecado y no soporta varias características modernas; la respuesta correcta en SAA-C03 siempre es Launch Template.',
    'Si una pregunta describe vulnerabilidad SSRF robando credenciales temporales del IAM Role en EC2, exige IMDSv2 (HttpTokens=required).',
    'Para acelerar el scale-out de un ASG cuando el boot tarda minutos instalando librerías, usa una Golden AMI.',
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
      label: 'VPC ID (default o Lab 04)',
      placeholder: 'vpc-0123...',
      defaultValue: '',
      helper: 'VPC donde crearemos el SG temporal.',
      group: 'captured',
    },
    {
      key: 'SUBNET_ID',
      label: 'Public Subnet ID',
      placeholder: 'subnet-0123...',
      defaultValue: '',
      helper: 'Subnet pública para probar HTTP :80.',
      group: 'captured',
    },
    {
      key: 'AMI_BASE_ID',
      label: 'AMI AL2023 ID (vía SSM)',
      placeholder: 'ami-0123...',
      defaultValue: '',
      helper: 'Pega el ami-... devuelto por SSM Parameter Store.',
      group: 'captured',
    },
    {
      key: 'SG_WEB_ID',
      label: 'Security Group Web ID',
      placeholder: 'sg-0123...',
      defaultValue: '',
      helper: 'Pega el sg-... creado para HTTP 80.',
      group: 'captured',
    },
    {
      key: 'LT_ID',
      label: 'Launch Template ID',
      placeholder: 'lt-0123...',
      defaultValue: '',
      helper: 'Pega el lt-... creado.',
      group: 'captured',
    },
    {
      key: 'INSTANCE_ID',
      label: 'EC2 Instance ID',
      placeholder: 'i-0123...',
      defaultValue: '',
      helper: 'Pega el i-... lanzado.',
      group: 'captured',
    },
    {
      key: 'PUBLIC_IP',
      label: 'IP Pública de la EC2',
      placeholder: '54.x.x.x',
      defaultValue: '',
      helper: 'IP pública devuelta tras lanzar la instancia.',
      group: 'captured',
    },
    {
      key: 'GOLDEN_AMI_ID',
      label: 'Golden AMI ID',
      placeholder: 'ami-0golden...',
      defaultValue: '',
      helper: 'Pega el ami-... creado con create-image.',
      group: 'captured',
    },
    {
      key: 'SNAPSHOT_ID',
      label: 'Snapshot EBS ID',
      placeholder: 'snap-0123...',
      defaultValue: '',
      helper: 'Pega el snap-... asociado a la Golden AMI para borrarlo en teardown.',
      group: 'captured',
    },
  ],
  parts: [
    {
      id: 'parte-a',
      title: 'Parte A — Consultar AMI oficial en SSM y crear Security Group Web',
      partOutcome:
        'Obtuviste el ID actualizado de Amazon Linux 2023 sin hardcodearlo y creaste el Security Group para tráfico HTTP.',
      steps: [
        {
          id: 'l7-a1',
          title: 'Obtener última AMI de Amazon Linux 2023 vía SSM Parameter',
          description: 'Consulta la AMI vigente en us-east-1 y pega su ID.',
          commands: [
            {
              id: 'l7-cmd-a1',
              title: 'Obtener AMI ID oficial desde SSM',
              language: 'powershell',
              explanation:
                'Consulta el parámetro público mantenido por AWS para obtener siempre la AMI más reciente de la región sin buscarla a mano.',
              code: 'aws ssm get-parameter --name "/aws/service/ami-amazon-linux-latest/al2023-ami-kernel-default-x86_64" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "Parameter.Value" --output text',
              outcome: 'Tienes el ID exacto de la AMI base para usarlo en tu Launch Template.',
            },
          ],
          captureVariables: ['AMI_BASE_ID'],
        },
        {
          id: 'l7-a2',
          title: 'Crear Security Group HTTP 80',
          description: 'Si aún no pegaste VPC_ID y SUBNET_ID, consúltalos o pégalos arriba.',
          commands: [
            {
              id: 'l7-cmd-a2',
              title: 'Crear SG Web con puerto 80 abierto',
              language: 'powershell',
              explanation: 'Crea el Security Group donde luego habilitaremos el puerto 80 para probar el servidor web.',
              code: 'aws ec2 create-security-group --group-name "lab07-sg-web" --description "HTTP 80 temporal" --vpc-id "{{VPC_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "GroupId" --output text',
              outcome: 'Obtienes el ID del Security Group listo para recibir su regla HTTP.',
            },
            {
              id: 'l7-cmd-a2-rule',
              title: 'Autorizar ingreso HTTP 80 en SG-Web',
              language: 'powershell',
              explanation: 'Abre el puerto 80 entrante para poder comprobar la respuesta de Apache desde tu PC.',
              code: 'aws ec2 authorize-security-group-ingress --group-id "{{SG_WEB_ID}}" --protocol tcp --port 80 --cidr "0.0.0.0/0" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
              outcome: 'El tráfico HTTP entrante hacia la instancia queda habilitado.',
            },
          ],
          captureVariables: ['SG_WEB_ID'],
        },
      ],
    },
    {
      id: 'parte-b',
      title: 'Parte B — Crear Launch Template exigiendo IMDSv2 + User Data',
      partOutcome:
        'Creaste una plantilla de lanzamiento reutilizable con User Data automatizado y protección IMDSv2 obligatoria contra SSRF.',
      steps: [
        {
          id: 'l7-b1',
          title: 'Crear Launch Template con HttpTokens=required',
          description: 'El User Data instala httpd y lee instance-id y AZ usando token IMDSv2.',
          commands: [
            {
              id: 'l7-cmd-b1',
              title: 'Crear Launch Template en PowerShell',
              language: 'powershell',
              explanation:
                'Codifica en Base64 el script de arranque (User Data), arma la configuración JSON exigiendo HttpTokens=required (IMDSv2) y crea el Launch Template.',
              code: '$ud = @\'\n#!/bin/bash\ndnf install -y httpd\nTOKEN=$(curl -s -X PUT "http://169.254.169.254/latest/api/token" -H "X-aws-ec2-metadata-token-ttl-seconds: 21600")\nIID=$(curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/instance-id)\nAZ=$(curl -s -H "X-aws-ec2-metadata-token: $TOKEN" http://169.254.169.254/latest/meta-data/placement/availability-zone)\necho "<h1>EC2 $IID en $AZ (IMDSv2 OK)</h1>" > /var/www/html/index.html\nsystemctl enable --now httpd\n\'@\n$b64 = [Convert]::ToBase64String([System.Text.Encoding]::UTF8.GetBytes($ud))\n$lt = @{ ImageId="{{AMI_BASE_ID}}"; InstanceType="t2.micro"; UserData=$b64; MetadataOptions=@{HttpEndpoint="enabled"; HttpTokens="required"}; NetworkInterfaces=@(@{DeviceIndex=0; SubnetId="{{SUBNET_ID}}"; AssociatePublicIpAddress=$true; Groups=@("{{SG_WEB_ID}}")}) } | ConvertTo-Json -Depth 5\n$f = Join-Path $env:TEMP "lab07-lt.json"\n$lt | Out-File -Encoding utf8 $f\naws ec2 create-launch-template --launch-template-name "lab07-web-lt" --launch-template-data "file://$f" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "LaunchTemplate.LaunchTemplateId" --output text\nRemove-Item $f',
              commandBreakdown: [
                { command: 'ToBase64String($ud)', purpose: 'Convierte el script bash a Base64 como exige EC2 User Data.' },
                { command: 'MetadataOptions (HttpTokens=required)', purpose: 'Bloquea IMDSv1 inseguro y exige token PUT de IMDSv2.' },
                { command: 'aws ec2 create-launch-template', purpose: 'Registra la plantilla versión 1 en EC2 e imprime su ID.' },
              ],
              outcome: 'Tienes un Launch Template listo para lanzar instancias sueltas o alimentar un ASG.',
            },
          ],
          captureVariables: ['LT_ID'],
        },
      ],
    },
    {
      id: 'parte-c',
      title: 'Parte C — Lanzar EC2, validar IMDSv2 y crear Golden AMI',
      partOutcome:
        'Desplegaste la instancia desde la plantilla y empaquetaste su configuración en una Golden AMI (+ Snapshot) para arranques rápidos.',
      steps: [
        {
          id: 'l7-c1',
          title: 'Lanzar instancia desde Launch Template y obtener su IP pública',
          description: 'Espera ~60 segundos tras el lanzamiento para que User Data termine de instalar httpd.',
          commands: [
            {
              id: 'l7-cmd-c1-run',
              title: 'Lanzar EC2 con Launch Template',
              language: 'powershell',
              explanation: 'Crea la instancia heredando AMI, User Data, red, SG e IMDSv2 desde el Launch Template.',
              code: 'aws ec2 run-instances --launch-template "LaunchTemplateId={{LT_ID}},Version=1" --tag-specifications "ResourceType=instance,Tags=[{Key=Name,Value=lab07-web-imdsv2}]" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "Instances[0].InstanceId" --output text',
              outcome: 'La EC2 arranca y ejecuta automáticamente el User Data en el primer inicio.',
            },
            {
              id: 'l7-cmd-c1-ip',
              title: 'Consultar IP pública asignada',
              language: 'powershell',
              explanation: 'Obtiene la dirección IPv4 pública asignada para probar el servidor web en la pestaña de verificación.',
              code: 'aws ec2 describe-instances --instance-ids "{{INSTANCE_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "Reservations[0].Instances[0].PublicIpAddress" --output text',
              outcome: 'Tienes la IP pública lista para comprobar el resultado del servidor Apache.',
            },
          ],
          captureVariables: ['INSTANCE_ID', 'PUBLIC_IP'],
        },
        {
          id: 'l7-c2',
          title: 'Crear Golden AMI y anotar su Snapshot EBS para limpiarlo después',
          description: 'Captura GOLDEN_AMI_ID y luego consulta su BlockDeviceMappings para obtener SNAPSHOT_ID.',
          commands: [
            {
              id: 'l7-cmd-c2-ami',
              title: 'Crear Golden AMI (--no-reboot)',
              language: 'powershell',
              explanation: 'Captura una imagen preconfigurada de la EC2 con Apache ya instalado.',
              code: 'aws ec2 create-image --instance-id "{{INSTANCE_ID}}" --name "lab07-golden-ami" --no-reboot --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "ImageId" --output text',
              outcome: 'Creas una Golden AMI reutilizable que arranca en segundos sin esperar User Data.',
            },
            {
              id: 'l7-cmd-c2-snap',
              title: 'Consultar Snapshot EBS de la AMI',
              language: 'powershell',
              explanation:
                'Obtiene el ID del snapshot EBS creado detrás de la AMI para poder eliminarlo por completo en el teardown.',
              code: 'aws ec2 describe-images --image-ids "{{GOLDEN_AMI_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}} --query "Images[0].BlockDeviceMappings[0].Ebs.SnapshotId" --output text',
              outcome: 'Evitas dejar un snapshot huérfano cobrando almacenamiento tras borrar la AMI.',
            },
          ],
          captureVariables: ['GOLDEN_AMI_ID', 'SNAPSHOT_ID'],
        },
      ],
    },
  ],
  verification: [
    {
      id: 'l7-v-happy',
      title: 'Caso feliz (Servidor web + datos IMDSv2)',
      kind: 'happy',
      description: 'Comprueba que el servidor web responde con el Instance ID y la AZ.',
      command: {
        id: 'l7-cmd-v-happy',
        title: 'Consultar servidor HTTP por PowerShell',
        language: 'powershell',
        code: '(Invoke-WebRequest -Uri "http://{{PUBLIC_IP}}/" -UseBasicParsing).Content',
      },
      expectedResult: 'Devuelve "<h1>EC2 {{INSTANCE_ID}} en us-east-1... (IMDSv2 OK)</h1>".',
    },
    {
      id: 'l7-v-neg',
      title: 'Caso de seguridad (IMDSv1 sin token bloqueado)',
      kind: 'negative',
      description: 'Si te conectas por EC2 Instance Connect, prueba una petición IMDSv1 sin token.',
      command: {
        id: 'l7-cmd-v-neg',
        title: 'Probar bloqueo IMDSv1 dentro de la EC2 (Bash)',
        language: 'bash',
        code: 'curl -i http://169.254.169.254/latest/meta-data/instance-id',
      },
      expectedResult: 'HTTP/1.1 401 Unauthorized (IMDSv1 rechazado).',
    },
  ],
  troubleshooting: {
    scenario:
      'Un script legado de monitoreo dentro de la EC2 hace GET http://169.254.169.254/latest/meta-data/instance-id y empieza a fallar con HTTP 401 Unauthorized tras actualizar el Launch Template.',
    task: 'Explica la causa exacta y la solución recomendada sin bajar la seguridad.',
    hints: [
      {
        title: 'Pista 1 — Dónde mirar primero',
        content: 'Revisa MetadataOptions en el Launch Template o con aws ec2 describe-instances.',
      },
      {
        title: 'Pista 2 — Qué cambió entre v1 y v2',
        content: 'HttpTokens=required bloquea peticiones GET directas que no envían el token generado por PUT.',
      },
    ],
    solution:
      'El Launch Template exige IMDSv2 (HttpTokens=required). Actualiza el script para obtener el token con PUT http://169.254.169.254/latest/api/token y pasarlo en el header X-aws-ec2-metadata-token, en lugar de degradar a IMDSv1.',
  },
  teardown: {
    warning:
      'Deregistrar la AMI NO borra el Snapshot EBS automáticamente; ejecuta delete-snapshot para no acumular cargos de almacenamiento.',
    commands: [
      {
        id: 'l7-cmd-td',
        title: 'Terminar EC2, borrar Golden AMI + Snapshot, Launch Template y SG',
        language: 'powershell',
        code: 'aws ec2 terminate-instances --instance-ids "{{INSTANCE_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 deregister-image --image-id "{{GOLDEN_AMI_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-snapshot --snapshot-id "{{SNAPSHOT_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-launch-template --launch-template-id "{{LT_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 wait instance-terminated --instance-ids "{{INSTANCE_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ec2 delete-security-group --group-id "{{SG_WEB_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
      },
    ],
    checklist: [
      { id: 'l7-td-ec2', label: 'Instancia {{INSTANCE_ID}} terminada' },
      { id: 'l7-td-ami', label: 'Golden AMI {{GOLDEN_AMI_ID}} deregistrada y Snapshot {{SNAPSHOT_ID}} eliminado' },
      { id: 'l7-td-lt', label: 'Launch Template {{LT_ID}} y SG {{SG_WEB_ID}} eliminados' },
    ],
  },
  quiz: [
    {
      id: 'l7-q1',
      question:
        'Un Auto Scaling Group tarda 7 minutos en arrancar cada nueva EC2 porque User Data compila librerías desde cero. ¿Cómo acelerar el arranque?',
      options: [
        { key: 'A', text: 'Aumentar el volumen EBS a 500 GB.' },
        { key: 'B', text: 'Preinstalar dependencias en una Golden AMI y usarla en el Launch Template.' },
        { key: 'C', text: 'Cambiar a instancia t2.nano.' },
        { key: 'D', text: 'Desactivar los Health Checks.' },
      ],
      answer: 'B',
      explanation: 'Las Golden AMIs evitan repetir instalaciones pesadas en cada boot del ASG.',
    },
    {
      id: 'l7-q2',
      question:
        '¿Qué medida protege los metadatos y credenciales IAM de EC2 frente a ataques SSRF?',
      options: [
        { key: 'A', text: 'Exigir IMDSv2 (HttpTokens=required).' },
        { key: 'B', text: 'Habilitar Terminate Protection.' },
        { key: 'C', text: 'Mover el User Data a S3.' },
        { key: 'D', text: 'Abrir el puerto 22 a 0.0.0.0/0.' },
      ],
      answer: 'A',
      explanation: 'IMDSv2 exige un token obtenido vía PUT con TTL explícito, bloqueando SSRF simples vía GET.',
    },
    {
      id: 'l7-q3',
      question:
        'Al eliminar una AMI personalizada con deregister-image, ¿qué recurso adicional debes borrar para no seguir pagando almacenamiento?',
      options: [
        { key: 'A', text: 'El Internet Gateway' },
        { key: 'B', text: 'El EBS Snapshot asociado en BlockDeviceMappings' },
        { key: 'C', text: 'La Route Table principal' },
        { key: 'D', text: 'El IAM Role de la cuenta' },
      ],
      answer: 'B',
      explanation: 'Deregistrar una AMI no elimina automáticamente el Snapshot EBS subyacente.',
    },
  ],
};
