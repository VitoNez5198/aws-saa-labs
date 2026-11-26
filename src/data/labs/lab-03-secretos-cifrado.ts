import type { LabDefinition } from '../../types/lab';

export const lab03SecretosCifrado: LabDefinition = {
  id: 'lab-03-secretos-cifrado',
  moduleNumber: '01',
  moduleTitle: 'IAM, Seguridad y Control de Costos',
  labNumber: 'Lab 03',
  title: 'Gestión de Secretos y Cifrado: SSM Parameter Store, KMS y Secrets Manager',
  domain: 'Design Secure Architectures (30%) + Design Cost-Optimized Architectures (20%)',
  duration: '35–45 min',
  services: ['SSM Parameter Store', 'AWS KMS (alias/aws/ssm)', 'AWS IAM', 'Secrets Manager (ref)'],
  totalCostUsd: 0,
  requiresCostApproval: false,
  costNote:
    'Costo USD 0.00 usando SSM Parameter Store Estándar + AWS Managed Key alias/aws/ssm. No creamos Secrets Manager (USD 0.40/secreto/mes) ni KMS CMK (USD 1.00/mes) para cuidar tus créditos.',
  costBreakdown: [
    {
      service: 'SSM Parameter Store (Estándar, hasta 10,000 parámetros)',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'AWS KMS AWS Managed Key (alias/aws/ssm)',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente (solo uso API estándar)',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'Secrets Manager / KMS CMK (referencia comparativa)',
      rate: 'USD 0.40 / USD 1.00 mes',
      freeTier: 'No se crean en este lab',
      estimatedUsd: 'USD 0.00',
    },
  ],
  scenario:
    'Una aplicación necesita leer parámetros de configuración y contraseñas de base de datos sin dejarlos en código fuente ni pagar costos fijos mensuales cuando todavía no requiere rotación automática.',
  objectives: [
    'Diferenciar cuándo elegir SSM Parameter Store (USD 0.00) frente a Secrets Manager (USD 0.40/secreto/mes).',
    'Crear parámetros jerárquicos String y SecureString cifrados con alias/aws/ssm.',
    'Comprobar por qué descifrar un SecureString requiere permiso kms:Decrypt además de ssm:GetParameter.',
  ],
  goldenRule:
    'Elige Secrets Manager cuando necesites rotación automática nativa (especialmente RDS/Aurora); elige SSM Parameter Store para configuraciones jerárquicas o secretos simples al menor costo.',
  diagram: {
    title: 'SSM Parameter Store con Cifrado KMS vs Secrets Manager',
    caption:
      'Práctica gratuita con Parameter Store Estándar + alias/aws/ssm y criterio SAA-C03 frente a Secrets Manager.',
    imagePath: '/diagrams/lab-03-secretos-cifrado.png',
    drawioPath: 'modulos/01-iam-y-seguridad/labs/lab-03-secretos-ssm-kms/assets/arquitectura.drawio',
    flowSteps: [
      'La aplicación o CLI solicita parámetros por ruta (/prod/app/...) a SSM Parameter Store.',
      'Para parámetros SecureString, SSM delega el cifrado/descifrado en AWS KMS usando la llave gratuita alias/aws/ssm.',
      'Sin --with-decryption, SSM devuelve el valor cifrado; con --with-decryption exige permiso kms:Decrypt.',
      'Para rotación automática cada X días en RDS, la arquitectura recomendada pasa a Secrets Manager + KMS CMK.',
    ],
  },
  theory: [
    {
      title: 'SSM Parameter Store vs AWS Secrets Manager',
      table: {
        headers: ['Criterio', 'SSM Parameter Store (Estándar)', 'AWS Secrets Manager'],
        rows: [
          ['Costo base', 'USD 0.00 (hasta 10,000 parámetros)', 'USD 0.40 por secreto/mes + API calls'],
          ['Rotación automática', 'No nativa (requiere Lambda/EventBridge manual)', 'Nativa integrada con RDS, Aurora y Redshift'],
          ['Cifrado en reposo', 'KMS opcional (SecureString)', 'KMS obligatorio siempre'],
          ['Uso típico SAA-C03', 'Variables de config + secretos de bajo costo', 'Credenciales DB con rotación automática'],
        ],
      },
    },
    {
      title: 'Tipos de llaves en AWS KMS (costo e impacto)',
      bullets: [
        'AWS Owned / AWS Managed Keys (ej. alias/aws/ssm, alias/aws/s3): gratis mensualmente, política fija administrada por AWS.',
        'Customer Managed Keys (CMK): USD 1.00/mes por llave; permiten Key Policy personalizada, rotación anual automática y uso cross-account.',
      ],
    },
  ],
  examTraps: [
    'Si una pregunta menciona "rotar automáticamente credenciales de Amazon RDS cada 30 días sin código personalizado", la respuesta es AWS Secrets Manager.',
    'Para leer un parámetro SecureString, el IAM Role necesita ssm:GetParameter (o GetParametersByPath) Y ADEMÁS kms:Decrypt.',
    'Parameter Store Advanced Parameters sí cobra (USD 0.05/mes por parámetro); el nivel estándar de hasta 4 KB es gratuito.',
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
      helper: 'Región donde se guardan los parámetros.',
      group: 'config',
    },
    {
      key: 'PARAM_PREFIX',
      label: 'Prefijo jerárquico',
      placeholder: '/prod/app',
      defaultValue: '/prod/app',
      helper: 'Ruta jerárquica para agrupar configuración por entorno.',
      group: 'config',
    },
    {
      key: 'DB_HOST',
      label: 'Valor db-host (String)',
      placeholder: 'db-prod.internal.local',
      defaultValue: 'db-prod.internal.local',
      helper: 'Configuración no sensible.',
      group: 'config',
    },
    {
      key: 'SECRET_VALUE',
      label: 'Valor db-password (SecureString)',
      placeholder: 'ClaveLabTemporal2026!',
      defaultValue: 'ClaveLabTemporal2026!',
      helper: 'Valor de prueba (nunca uses contraseñas reales tuyas).',
      group: 'config',
    },
  ],
  parts: [
    {
      id: 'parte-a',
      title: 'Parte A — Crear Parámetros Jerárquicos String y SecureString',
      subtitle: 'Al no pasar --key-id, AWS usa gratis alias/aws/ssm.',
      partOutcome:
        'Almacenaste configuración y un secreto cifrado en KMS organizados por ruta jerárquica con costo USD 0.00.',
      steps: [
        {
          id: 'l3-a1',
          title: 'Crear parámetro String y parámetro SecureString',
          description: 'Guarda el host en texto plano y el password cifrado con KMS.',
          commands: [
            {
              id: 'l3-cmd-a1',
              title: 'Crear parámetros en SSM Parameter Store',
              language: 'powershell',
              explanation:
                'Registra dos parámetros bajo la misma jerarquía: uno sin cifrado adicional (String) para datos no sensibles y otro cifrado con KMS (SecureString).',
              code: 'aws ssm put-parameter `\n  --name "{{PARAM_PREFIX}}/db-host" `\n  --value "{{DB_HOST}}" `\n  --type "String" `\n  --region {{REGION}} --profile {{PROFILE_ADMIN}}\n\naws ssm put-parameter `\n  --name "{{PARAM_PREFIX}}/db-password" `\n  --value "{{SECRET_VALUE}}" `\n  --type "SecureString" `\n  --region {{REGION}} --profile {{PROFILE_ADMIN}}',
              commandBreakdown: [
                { command: 'put-parameter --type String', purpose: 'Guarda configuración no sensible (host) en texto plano.' },
                { command: 'put-parameter --type SecureString', purpose: 'Cifra el secreto automáticamente con la llave gratuita alias/aws/ssm.' },
              ],
              outcome:
                'Ambos parámetros quedan disponibles bajo {{PARAM_PREFIX}} sin usar llaves pagadas ni Secrets Manager.',
            },
          ],
        },
      ],
    },
    {
      id: 'parte-b',
      title: 'Parte B — Comparar lectura cifrada vs descifrada y consulta por ruta',
      partOutcome:
        'Viste cómo AWS protege el valor cifrado por defecto y cómo una aplicación carga todas sus variables por ruta en una sola llamada.',
      steps: [
        {
          id: 'l3-b1',
          title: 'Leer parámetro sin y con --with-decryption',
          description: 'Comprueba la diferencia en la salida JSON.',
          commands: [
            {
              id: 'l3-cmd-b1',
              title: 'Comparar ciphertext vs texto plano',
              language: 'powershell',
              explanation:
                'Ejecuta dos lecturas del mismo parámetro para comprobar cuándo SSM devuelve el bloque cifrado y cuándo invoca a KMS para descifrarlo.',
              code: 'aws ssm get-parameter --name "{{PARAM_PREFIX}}/db-password" --region {{REGION}} --profile {{PROFILE_ADMIN}}\naws ssm get-parameter --name "{{PARAM_PREFIX}}/db-password" --with-decryption --region {{REGION}} --profile {{PROFILE_ADMIN}}',
              commandBreakdown: [
                { command: 'get-parameter (sin bandera)', purpose: 'Devuelve el valor cifrado en Base64 sin llamar a kms:Decrypt.' },
                { command: 'get-parameter --with-decryption', purpose: 'Usa KMS para devolver el secreto en texto plano.' },
              ],
              outcome: 'Comprobaste en vivo la diferencia entre leer el ciphertext y descifrar con KMS.',
            },
          ],
        },
        {
          id: 'l3-b2',
          title: 'Recuperar toda la jerarquía en una sola llamada',
          description: 'Patrón usado por aplicaciones al arrancar para cargar todas sus variables.',
          commands: [
            {
              id: 'l3-cmd-b2',
              title: 'Consultar por ruta recursiva',
              language: 'powershell',
              explanation:
                'Obtiene todos los parámetros de un entorno o aplicación en una sola petición en vez de consultar uno por uno.',
              code: 'aws ssm get-parameters-by-path --path "{{PARAM_PREFIX}}" --recursive --with-decryption --region {{REGION}} --profile {{PROFILE_ADMIN}}',
              outcome: 'Recuperas en lote tanto la configuración String como los secretos SecureString.',
            },
          ],
        },
      ],
    },
  ],
  verification: [
    {
      id: 'l3-v-happy',
      title: 'Caso feliz (Lectura descifrada por ruta)',
      kind: 'happy',
      description: 'Confirma que get-parameters-by-path devuelve db-host y db-password descifrado.',
      command: {
        id: 'l3-cmd-v-happy',
        title: 'Validar nombres y tipos almacenados',
        language: 'powershell',
        code: 'aws ssm get-parameters-by-path --path "{{PARAM_PREFIX}}" --recursive --with-decryption --query "Parameters[*].{Name:Name,Type:Type,Value:Value}" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
      },
      expectedResult: 'Lista ambos parámetros con el valor real de {{SECRET_VALUE}}.',
    },
    {
      id: 'l3-v-neg',
      title: 'Caso de seguridad (Lectura sin --with-decryption)',
      kind: 'negative',
      description: 'Comprueba que sin la bandera de descifrado, el secreto nunca sale en claro.',
      command: {
        id: 'l3-cmd-v-neg',
        title: 'Leer sin descifrar',
        language: 'powershell',
        code: 'aws ssm get-parameter --name "{{PARAM_PREFIX}}/db-password" --query "Parameter.Value" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
      },
      expectedResult: 'Devuelve un bloque Base64 cifrado con KMS, no la contraseña.',
    },
  ],
  troubleshooting: {
    scenario:
      'Una instancia EC2 tiene un IAM Role con ssm:GetParameter y ssm:GetParametersByPath permitidos sobre {{PARAM_PREFIX}}/*, pero al consultar db-password con --with-decryption falla con AccessDeniedException.',
    task: 'Identifica qué permiso adicional exige AWS para parámetros SecureString.',
    hints: [
      {
        title: 'Pista 1 — Dónde mirar primero',
        content: 'La llamada falla solo cuando se incluye --with-decryption sobre un SecureString.',
      },
      {
        title: 'Pista 2 — Qué servicio interviene al descifrar',
        content: 'Parameter Store cifra los SecureString usando AWS KMS (alias/aws/ssm).',
      },
    ],
    solution:
      'El IAM Role necesita también el permiso kms:Decrypt sobre la clave KMS utilizada (y si es una CMK propia, la Key Policy debe autorizarlo).',
  },
  teardown: {
    warning: 'Elimina ambos parámetros creados para dejar tu cuenta exactamente igual que antes.',
    commands: [
      {
        id: 'l3-cmd-td',
        title: 'Eliminar parámetros en SSM',
        language: 'powershell',
        code: 'aws ssm delete-parameters --names "{{PARAM_PREFIX}}/db-host" "{{PARAM_PREFIX}}/db-password" --region {{REGION}} --profile {{PROFILE_ADMIN}}',
      },
    ],
    checklist: [
      { id: 'l3-td-params', label: 'Parámetros {{PARAM_PREFIX}}/db-host y db-password eliminados' },
    ],
  },
  quiz: [
    {
      id: 'l3-q1',
      question:
        'Un equipo debe rotar automáticamente cada 30 días la contraseña de Amazon RDS PostgreSQL sin desarrollar scripts propios. ¿Qué servicio usar?',
      options: [
        { key: 'A', text: 'SSM Parameter Store estándar' },
        { key: 'B', text: 'AWS Secrets Manager' },
        { key: 'C', text: 'Variables de entorno en EC2 User Data' },
        { key: 'D', text: 'Bucket S3 con cifrado SSE-S3' },
      ],
      answer: 'B',
      explanation: 'Secrets Manager ofrece rotación automática nativa integrada con RDS, Aurora y Redshift.',
    },
    {
      id: 'l3-q2',
      question:
        '¿Cuántos parámetros estándar gratuitos por región permite almacenar AWS SSM Parameter Store?',
      options: [
        { key: 'A', text: '100 parámetros por cuenta' },
        { key: 'B', text: '1,000 parámetros globales' },
        { key: 'C', text: '10,000 parámetros estándar por región' },
        { key: 'D', text: 'Solo es gratis durante el primer año de Free Tier' },
      ],
      answer: 'C',
      explanation: 'El nivel estándar de Parameter Store incluye hasta 10,000 parámetros gratuitos por región.',
    },
    {
      id: 'l3-q3',
      question:
        'Una Lambda falla con AccessDenied al llamar GetParameter(WithDecryption=True) sobre un SecureString cifrado con una KMS CMK. Ya tiene ssm:GetParameter. ¿Qué falta?',
      options: [
        { key: 'A', text: 'Permiso kms:Decrypt sobre esa CMK.' },
        { key: 'B', text: 'Cambiar el parámetro a tipo StringList.' },
        { key: 'C', text: 'Mover la Lambda a una subnet pública.' },
        { key: 'D', text: 'Activar AWS Budgets.' },
      ],
      answer: 'A',
      explanation: 'Descifrar un SecureString requiere tanto ssm:GetParameter como kms:Decrypt.',
    },
  ],
};
