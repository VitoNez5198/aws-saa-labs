import type { LabDefinition } from '../../types/lab';

export const lab02IamRolesSts: LabDefinition = {
  id: 'lab-02-iam-roles-sts',
  moduleNumber: '01',
  moduleTitle: 'IAM, Seguridad y Control de Costos',
  labNumber: 'Lab 02',
  title: 'IAM Roles para EC2, AWS STS (AssumeRole) y Políticas JSON de Menor Privilegio',
  domain: 'Design Secure Architectures (30%)',
  duration: '45–60 min',
  services: ['IAM Roles', 'IAM Policies', 'Instance Profile', 'AWS STS', 'EC2', 'Amazon S3'],
  totalCostUsd: 0,
  requiresCostApproval: false,
  costNote:
    'Costo USD 0.00 dentro de Free Tier (t2.micro/t3.micro ~30 min + 1 archivo S3). Si tu cuenta superó 12 meses de Free Tier, la EC2 + IPv4 pública cuesta ~USD 0.017/h; termina la instancia apenas verifiques.',
  costBreakdown: [
    {
      service: 'IAM Roles, Policies, Instance Profile y STS',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'Amazon S3 (1 bucket + archivo de texto < 1 KB)',
      rate: 'USD 0.023/GB-mes',
      freeTier: '5 GB gratis (12 meses) / < USD 0.001',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'Amazon EC2 t2.micro / t3.micro (~30 min)',
      rate: '~USD 0.0116/h',
      freeTier: '750 h/mes gratis (12 meses)',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'IPv4 pública asociada a EC2',
      rate: 'USD 0.005/h',
      freeTier: '750 h/mes gratis (12 meses)',
      estimatedUsd: 'USD 0.00',
    },
  ],
  scenario:
    'Una aplicación en Amazon EC2 debe leer archivos de configuración desde un bucket S3 privado. Seguridad prohíbe guardar AWS_ACCESS_KEY_ID o AWS_SECRET_ACCESS_KEY en archivos o variables de entorno dentro de la instancia.',
  objectives: [
    'Diferenciar Trust Policy (quién puede asumir el rol) de Permissions Policy (qué acciones permite).',
    'Escribir una política JSON de menor privilegio separando s3:ListBucket (bucket) y s3:GetObject (bucket/*).',
    'Adjuntar un IAM Role en ejecución a EC2 y comprobar credenciales temporales STS vía IMDSv2.',
  ],
  goldenRule:
    'Cuando una aplicación en EC2, Lambda o ECS necesita acceder a otro servicio AWS, usa siempre un IAM Role con credenciales temporales STS, nunca Access Keys fijas.',
  diagram: {
    title: 'IAM Role para EC2 con Credenciales Temporales STS',
    caption:
      'La instancia obtiene tokens temporales vía IMDSv2 + STS para leer S3 sin guardar llaves estáticas.',
    imagePath: '/diagrams/lab-02-iam-roles-sts.png',
    drawioPath: 'modulos/01-iam-y-seguridad/labs/lab-02-iam-roles-ec2-sts/assets/arquitectura.drawio',
    flowSteps: [
      'La instancia EC2 consulta al endpoint local IMDSv2 (169.254.169.254) sin credenciales guardadas.',
      'AWS STS valida la Trust Policy (ec2.amazonaws.com) y entrega tokens temporales rotados del IAM Role.',
      'La Permissions Policy permite ListBucket y GetObject solo sobre el bucket específico.',
      'Cualquier escritura (PutObject / DeleteObject) falla automáticamente por Implicit Deny.',
    ],
  },
  theory: [
    {
      title: 'Anatomía de un IAM Role: Trust Policy vs Permissions Policy',
      table: {
        headers: ['Componente', 'Qué responde', 'Ejemplo en este lab'],
        rows: [
          [
            'Trust Policy',
            '¿Quién puede hacer sts:AssumeRole?',
            'Principal: { "Service": "ec2.amazonaws.com" }',
          ],
          [
            'Permissions Policy',
            '¿Qué acciones puede ejecutar una vez asumido?',
            'Allow s3:ListBucket y s3:GetObject solo en tu bucket',
          ],
          [
            'Instance Profile',
            'Contenedor que entrega el IAM Role a una instancia EC2',
            'En consola se crea automático; en CLI debes crearlo explícitamente',
          ],
        ],
      },
    },
    {
      title: 'ARNs en Amazon S3: el detalle clásico que rompe permisos',
      bullets: [
        'Acciones sobre el bucket (como s3:ListBucket) requieren Resource: "arn:aws:s3:::MI-BUCKET".',
        'Acciones sobre objetos (s3:GetObject, s3:PutObject) requieren Resource: "arn:aws:s3:::MI-BUCKET/*".',
        'IMDSv2 usa peticiones con token de sesión (PUT) para proteger las credenciales contra ataques SSRF.',
      ],
    },
  ],
  examTraps: [
    'Nunca guardes Access Keys en variables de entorno o User Data de EC2; en el examen la respuesta correcta siempre es IAM Role + Instance Profile.',
    'Para adjuntar un IAM Role a una EC2 por AWS CLI necesitas crear y asociar el Instance Profile, no basta solo con create-role.',
    'Puedes adjuntar o cambiar el IAM Role de una EC2 en caliente sin detener ni reiniciar la instancia.',
  ],
  variables: [
    {
      key: 'PROFILE_ADMIN',
      label: 'Perfil CLI Admin',
      placeholder: 'lab-admin',
      defaultValue: 'lab-admin',
      helper: 'Tu perfil administrativo local.',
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
      key: 'BUCKET_NAME',
      label: 'Nombre único del Bucket S3',
      placeholder: 'lab02-roles-tu-nombre-2026',
      defaultValue: '',
      helper: 'Debe ser único globalmente en todo AWS (minúsculas y guiones).',
      group: 'config',
    },
    {
      key: 'ROLE_NAME',
      label: 'Nombre del IAM Role',
      placeholder: 'Lab02-EC2-S3ReadOnly-Role',
      defaultValue: 'Lab02-EC2-S3ReadOnly-Role',
      helper: 'Nombre del rol y prefijo del Instance Profile.',
      group: 'config',
    },
    {
      key: 'POLICY_ARN',
      label: 'ARN de la Política creada',
      placeholder: 'arn:aws:iam::123456789012:policy/Lab02-S3-ReadOnly-Bucket',
      defaultValue: '',
      helper: 'Pega el ARN devuelto al crear la política personalizada.',
      group: 'captured',
    },
    {
      key: 'INSTANCE_ID',
      label: 'Instance ID de prueba',
      placeholder: 'i-0123456789abcdef0',
      defaultValue: '',
      helper: 'Pega el ID de tu EC2 lanzada sin rol en la Parte C.',
      group: 'captured',
    },
  ],
  parts: [
    {
      id: 'parte-a',
      title: 'Parte A — Crear Bucket S3 y Política JSON de Menor Privilegio',
      subtitle: 'Primero define un nombre único global para tu bucket arriba.',
      partOutcome:
        'Ya tienes un bucket privado con un archivo de prueba y una política IAM reutilizable que autoriza únicamente listar ese bucket y leer sus objetos.',
      steps: [
        {
          id: 'l2-a1',
          title: 'Crear el bucket S3 y subir un archivo de prueba',
          description: 'Crea el bucket en us-east-1 y sube nota.txt desde PowerShell.',
          commands: [
            {
              id: 'l2-cmd-a1',
              title: 'Crear bucket y subir objeto',
              language: 'powershell',
              explanation:
                'Prepara el recurso S3 objetivo y sube un archivo temporal para comprobar después que la EC2 puede leerlo.',
              code: 'aws s3 mb "s3://{{BUCKET_NAME}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\n"Secreto legible solo mediante IAM Role" | Out-File -Encoding utf8 nota.txt\naws s3 cp nota.txt "s3://{{BUCKET_NAME}}/nota.txt" --profile {{PROFILE_ADMIN}}\nRemove-Item nota.txt',
              commandBreakdown: [
                { command: 'aws s3 mb', purpose: 'Crea el bucket S3 en la región indicada.' },
                { command: 'aws s3 cp', purpose: 'Sube el archivo nota.txt al bucket recién creado.' },
                { command: 'Remove-Item nota.txt', purpose: 'Limpia el archivo temporal de tu PC.' },
              ],
              outcome: 'Creaste el bucket privado en S3 con el archivo nota.txt listo para las pruebas.',
            },
          ],
        },
        {
          id: 'l2-a2',
          title: 'Revisar el JSON y crear la Customer Managed Policy',
          description: 'Observa los dos ARNs distintos para bucket y objetos.',
          commands: [
            {
              id: 'l2-cmd-a2-json',
              title: 'Política JSON personalizada (menor privilegio)',
              language: 'json',
              explanation:
                'Define la política con dos declaraciones separadas porque en S3 listar el bucket y leer objetos usan ARNs distintos.',
              code: '{\n  "Version": "2012-10-17",\n  "Statement": [\n    {\n      "Sid": "ListBucketName",\n      "Effect": "Allow",\n      "Action": "s3:ListBucket",\n      "Resource": "arn:aws:s3:::{{BUCKET_NAME}}"\n    },\n    {\n      "Sid": "ReadObjectsInBucket",\n      "Effect": "Allow",\n      "Action": "s3:GetObject",\n      "Resource": "arn:aws:s3:::{{BUCKET_NAME}}/*"\n    }\n  ]\n}',
              outcome: 'Visualizas la diferencia exacta entre el ARN del bucket y el ARN de objetos (/*).',
            },
            {
              id: 'l2-cmd-a2-cli',
              title: 'Crear política en IAM desde PowerShell',
              language: 'powershell',
              explanation:
                'Registra el JSON como una política administrada por el cliente en IAM y devuelve su ARN.',
              code: '$policyDoc = @\'\n{\n  "Version": "2012-10-17",\n  "Statement": [\n    {"Sid": "ListBucketName", "Effect": "Allow", "Action": "s3:ListBucket", "Resource": "arn:aws:s3:::{{BUCKET_NAME}}"},\n    {"Sid": "ReadObjectsInBucket", "Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::{{BUCKET_NAME}}/*"}\n  ]\n}\n\'@\n$tmp = Join-Path $env:TEMP "lab02-policy.json"\n$policyDoc | Out-File -Encoding utf8 $tmp\naws iam create-policy --policy-name "Lab02-S3-ReadOnly-Bucket" --policy-document "file://$tmp" --profile {{PROFILE_ADMIN}} --query "Policy.Arn" --output text\nRemove-Item $tmp',
              commandBreakdown: [
                { command: 'Out-File ... $tmp', purpose: 'Guarda el JSON temporalmente para pasarlo a la CLI.' },
                { command: 'aws iam create-policy', purpose: 'Crea la política en IAM e imprime su ARN.' },
                { command: 'Remove-Item $tmp', purpose: 'Borra el archivo JSON temporal de tu disco.' },
              ],
              outcome: 'La política quedó guardada en IAM y tienes su ARN para adjuntarla al rol.',
            },
          ],
          captureVariables: ['POLICY_ARN'],
          expectedOutput: 'ARN de la política (arn:aws:iam::<ACCOUNT>:policy/Lab02-S3-ReadOnly-Bucket).',
        },
      ],
    },
    {
      id: 'parte-b',
      title: 'Parte B — Crear IAM Role e Instance Profile para EC2',
      subtitle: 'Permite a ec2.amazonaws.com hacer sts:AssumeRole.',
      partOutcome:
        'Tienes un IAM Role con Trust Policy para EC2, permisos limitados a tu bucket y un Instance Profile listo para asociar a cualquier instancia sin reiniciar.',
      steps: [
        {
          id: 'l2-b1',
          title: 'Crear Rol, adjuntar política y crear Instance Profile',
          description: 'Conecta la Trust Policy de EC2 con tu política S3 ReadOnly.',
          commands: [
            {
              id: 'l2-cmd-b1',
              title: 'Crear IAM Role e Instance Profile por CLI',
              language: 'powershell',
              explanation:
                'Crea el rol que puede asumir el servicio EC2, le adjunta los permisos de lectura S3 y lo empaqueta en un Instance Profile (en consola esto es automático, pero en CLI es explícito).',
              code: '$trust = \'{"Version":"2012-10-17","Statement":[{"Effect":"Allow","Principal":{"Service":"ec2.amazonaws.com"},"Action":"sts:AssumeRole"}]}\'\n$tmpTrust = Join-Path $env:TEMP "lab02-trust.json"\n$trust | Out-File -Encoding utf8 $tmpTrust\naws iam create-role --role-name "{{ROLE_NAME}}" --assume-role-policy-document "file://$tmpTrust" --profile {{PROFILE_ADMIN}}\nRemove-Item $tmpTrust\naws iam attach-role-policy --role-name "{{ROLE_NAME}}" --policy-arn "{{POLICY_ARN}}" --profile {{PROFILE_ADMIN}}\naws iam create-instance-profile --instance-profile-name "{{ROLE_NAME}}-Profile" --profile {{PROFILE_ADMIN}}\naws iam add-role-to-instance-profile --instance-profile-name "{{ROLE_NAME}}-Profile" --role-name "{{ROLE_NAME}}" --profile {{PROFILE_ADMIN}}',
              commandBreakdown: [
                { command: 'aws iam create-role', purpose: 'Crea el rol con la Trust Policy que autoriza a ec2.amazonaws.com.' },
                { command: 'aws iam attach-role-policy', purpose: 'Vincula la política S3 de menor privilegio al rol.' },
                { command: 'aws iam create-instance-profile', purpose: 'Crea el contenedor que permite pasar un rol a instancias EC2.' },
                { command: 'aws iam add-role-to-instance-profile', purpose: 'Inserta el IAM Role dentro del Instance Profile.' },
              ],
              outcome:
                'El Instance Profile {{ROLE_NAME}}-Profile quedó listo para entregar credenciales STS a tu EC2.',
            },
          ],
        },
      ],
    },
    {
      id: 'parte-c',
      title: 'Parte C — Probar EC2 sin rol vs con IAM Role en caliente',
      subtitle: 'Usa EC2 Instance Connect en el navegador para evitar llaves .pem.',
      partOutcome:
        'Comprobaste primero que la EC2 sin rol no tiene credenciales y luego le inyectaste acceso temporal S3 sin reiniciar ni guardar llaves.',
      steps: [
        {
          id: 'l2-c1',
          title: 'Lanzar EC2 Free Tier sin rol y verificar fallo sin credenciales',
          description: 'Lanza una t2.micro/t3.micro Amazon Linux 2023 dejando IAM instance profile vacío.',
          instructions: [
            'En Consola EC2 (us-east-1) -> Launch instance -> Amazon Linux 2023 -> t2.micro o t3.micro -> Proceed without a key pair.',
            'En Network settings deja Auto-assign public IP en Enable y Allow SSH (temporal para EC2 Instance Connect).',
            'En Advanced details -> IAM instance profile: déjalo vacío y lanza la instancia.',
            'Pega el Instance ID abajo, conéctate por EC2 Instance Connect y ejecuta: aws sts get-caller-identity (debe devolver Unable to locate credentials).',
          ],
          captureVariables: ['INSTANCE_ID'],
        },
        {
          id: 'l2-c2',
          title: 'Asociar el IAM Role a la instancia en ejecución (sin reiniciar)',
          description: 'Asocia el Instance Profile desde PowerShell y vuelve a probar dentro de la EC2.',
          commands: [
            {
              id: 'l2-cmd-c2',
              title: 'Asociar Instance Profile a la EC2',
              language: 'powershell',
              explanation:
                'Adjunta el Instance Profile a una instancia EC2 ya encendida sin necesidad de detenerla.',
              code: 'aws ec2 associate-iam-instance-profile `\n  --instance-id "{{INSTANCE_ID}}" `\n  --iam-instance-profile Name="{{ROLE_NAME}}-Profile" `\n  --region {{REGION}} `\n  --profile {{PROFILE_ADMIN}}',
              outcome:
                'La EC2 recibe credenciales temporales automáticamente vía IMDSv2 en pocos segundos.',
            },
          ],
        },
      ],
    },
  ],
  verification: [
    {
      id: 'l2-v-happy',
      title: 'Caso feliz (Credenciales temporales STS + lectura S3)',
      kind: 'happy',
      description: 'Dentro de la terminal de EC2 Instance Connect, verifica el rol asumido y descarga nota.txt.',
      command: {
        id: 'l2-cmd-v-happy',
        title: 'Comandos dentro de la EC2 (Bash)',
        language: 'bash',
        code: 'aws sts get-caller-identity\naws s3 ls s3://{{BUCKET_NAME}}\naws s3 cp s3://{{BUCKET_NAME}}/nota.txt -',
      },
      expectedResult: 'Muestra assumed-role/{{ROLE_NAME}} y el texto del archivo.',
    },
    {
      id: 'l2-v-neg',
      title: 'Caso negativo (Menor privilegio bloquea escritura)',
      kind: 'negative',
      description: 'Dentro de la EC2, intenta subir un archivo nuevo al bucket.',
      command: {
        id: 'l2-cmd-v-neg',
        title: 'Intentar escritura en S3 desde la EC2',
        language: 'bash',
        code: 'echo "intento" > test.txt && aws s3 cp test.txt s3://{{BUCKET_NAME}}/test.txt',
      },
      expectedResult: 'Error AccessDenied porque el rol no tiene s3:PutObject.',
    },
  ],
  troubleshooting: {
    scenario:
      'Adjuntaste el IAM Role a la EC2; aws s3 ls s3://{{BUCKET_NAME}} funciona correctamente, pero al intentar descargar el objeto con aws s3 cp recibes AccessDenied.',
    task: 'Identifica qué falta en la Permissions Policy JSON.',
    hints: [
      {
        title: 'Pista 1 — Dónde mirar primero',
        content: 'Revisa el campo Resource del Statement que otorga s3:GetObject en tu política JSON.',
      },
      {
        title: 'Pista 2 — Qué revisar en el ARN de S3',
        content:
          's3:ListBucket actúa sobre el bucket (arn:aws:s3:::bucket), pero s3:GetObject actúa sobre objetos dentro de él.',
      },
    ],
    solution:
      'Falta el sufijo /* en el Resource de s3:GetObject (arn:aws:s3:::{{BUCKET_NAME}}/*). Sin /*, el permiso solo apunta al contenedor del bucket y no a los objetos individuales.',
  },
  teardown: {
    warning:
      'Termina primero la instancia EC2 para detener el contador Free Tier / IPv4 pública y luego borra el bucket y los recursos IAM.',
    commands: [
      {
        id: 'l2-cmd-td',
        title: 'Teardown completo desde PowerShell',
        language: 'powershell',
        code: 'aws ec2 terminate-instances --instance-ids "{{INSTANCE_ID}}" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws s3 rm "s3://{{BUCKET_NAME}}" --recursive --profile {{PROFILE_ADMIN}}\naws s3 rb "s3://{{BUCKET_NAME}}" --profile {{PROFILE_ADMIN}}\naws iam remove-role-from-instance-profile --instance-profile-name "{{ROLE_NAME}}-Profile" --role-name "{{ROLE_NAME}}" --profile {{PROFILE_ADMIN}}\naws iam delete-instance-profile --instance-profile-name "{{ROLE_NAME}}-Profile" --profile {{PROFILE_ADMIN}}\naws iam detach-role-policy --role-name "{{ROLE_NAME}}" --policy-arn "{{POLICY_ARN}}" --profile {{PROFILE_ADMIN}}\naws iam delete-role --role-name "{{ROLE_NAME}}" --profile {{PROFILE_ADMIN}}\naws iam delete-policy --policy-arn "{{POLICY_ARN}}" --profile {{PROFILE_ADMIN}}',
      },
    ],
    checklist: [
      { id: 'l2-td-ec2', label: 'Instancia EC2 {{INSTANCE_ID}} en estado Terminated' },
      { id: 'l2-td-s3', label: 'Objetos y bucket {{BUCKET_NAME}} eliminados' },
      { id: 'l2-td-iam', label: 'Instance Profile, Role y Policy eliminados' },
    ],
  },
  quiz: [
    {
      id: 'l2-q1',
      question:
        'Una aplicación en EC2 lee datos de DynamoDB usando Access Keys en /home/ec2-user/.aws/credentials. ¿Qué mejora la seguridad sin cambiar el código?',
      options: [
        { key: 'A', text: 'Mover las llaves a variables de entorno del sistema operativo.' },
        {
          key: 'B',
          text: 'Adjuntar un IAM Role a la instancia EC2 mediante Instance Profile y borrar las llaves locales.',
        },
        { key: 'C', text: 'Cifrar el archivo credentials con KMS dentro de la misma EC2.' },
        { key: 'D', text: 'Generar Access Keys desde la cuenta Root cada semana.' },
      ],
      answer: 'B',
      explanation:
        'Los SDKs de AWS consultan automáticamente IMDSv2 cuando no hay credenciales locales, obteniendo tokens temporales vía STS.',
    },
    {
      id: 'l2-q2',
      question:
        '¿Qué documento dentro de un IAM Role especifica qué servicio o cuenta puede ejecutar sts:AssumeRole?',
      options: [
        { key: 'A', text: 'Permissions Policy' },
        { key: 'B', text: 'Trust Policy' },
        { key: 'C', text: 'Bucket Policy' },
        { key: 'D', text: 'Permission Boundary' },
      ],
      answer: 'B',
      explanation:
        'La Trust Policy define el Principal confiable autorizado para asumir el rol; la Permissions Policy define qué puede hacer una vez asumido.',
    },
    {
      id: 'l2-q3',
      question:
        'Una política de S3 permite s3:ListBucket sobre arn:aws:s3:::mi-bucket y s3:GetObject sobre arn:aws:s3:::mi-bucket (sin /*). ¿Qué ocurre?',
      options: [
        { key: 'A', text: 'Listar funciona, pero descargar objetos falla con AccessDenied.' },
        { key: 'B', text: 'Tanto listar como descargar funcionan correctamente.' },
        { key: 'C', text: 'Falla la creación de la política por sintaxis inválida.' },
        { key: 'D', text: 'Permite borrar objetos pero no leerlos.' },
      ],
      answer: 'A',
      explanation:
        'Las acciones a nivel objeto (GetObject, PutObject) requieren /* en el ARN del recurso.',
    },
  ],
};
