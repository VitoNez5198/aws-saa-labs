import type { LabDefinition } from '../../types/lab';

export const lab01GobiernoCuenta: LabDefinition = {
  id: 'lab-01-gobierno-cuenta',
  moduleNumber: '01',
  moduleTitle: 'IAM, Seguridad y Control de Costos',
  labNumber: 'Lab 01',
  title: 'Gobierno de Cuenta, AWS Budgets, CLI y Evaluación de Políticas IAM',
  domain: 'Design Secure Architectures + Design Cost-Optimized Architectures',
  duration: '45–60 min',
  services: ['AWS IAM', 'AWS STS', 'AWS Budgets', 'Cost Explorer', 'AWS CLI v2'],
  totalCostUsd: 0,
  requiresCostApproval: false,
  costNote:
    'Costo USD 0.00. No configures Budget Actions automáticas (cobran después de 2 diarias); usa solo alertas por email.',
  costBreakdown: [
    {
      service: 'AWS IAM (usuarios, políticas, Access Keys)',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'AWS STS (get-caller-identity)',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'AWS Budgets (alertas por email)',
      rate: 'USD 0.00',
      freeTier: 'Gratis sin acciones automáticas',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'Cost Explorer (consola) + Free Tier Alerts',
      rate: 'USD 0.00',
      freeTier: 'Gratis permanente',
      estimatedUsd: 'USD 0.00',
    },
    {
      service: 'ec2:RunInstances --dry-run (bloqueado por IAM)',
      rate: 'USD 0.00',
      freeTier: 'No crea recursos ni volúmenes',
      estimatedUsd: 'USD 0.00',
    },
  ],
  scenario:
    'Una startup inicia operaciones en una cuenta AWS nueva y necesita aplicar gobierno desde el día 1: aislar la cuenta Root, evitar consumos sorpresa con presupuestos preventivos, operar por perfiles CLI dedicados y demostrar con pruebas reales que un guardrail (Explicit Deny) bloquea acciones críticas incluso cuando existen permisos amplios.',
  objectives: [
    'Auditar o asegurar la cuenta Root con MFA y habilitar acceso a Billing para usuarios IAM.',
    'Configurar alertas de gasto cero y presupuesto mensual en AWS Budgets sin costo.',
    'Operar AWS CLI v2 en PowerShell mediante perfiles separados (lab-admin y lab-audit).',
    'Demostrar en vivo la jerarquía de evaluación IAM: Explicit Deny > Explicit Allow > Implicit Deny.',
  ],
  goldenRule:
    'Un Explicit Deny en cualquier política aplicable anula siempre cualquier Allow, incluso AdministratorAccess.',
  diagram: {
    title: 'Gobierno de Cuenta, AWS Budgets y Evaluación de Políticas IAM',
    caption:
      'Flujo completo entre cuenta Root, alertas de costo en USD 0.00 y evaluación de permisos desde PowerShell AWS CLI.',
    imagePath: '/diagrams/lab-01-gobierno-cuenta.png',
    drawioPath:
      'modulos/01-iam-y-seguridad/labs/lab-01-gobierno-cuenta-iam-budgets-cli/assets/arquitectura.drawio',
    flowSteps: [
      'La cuenta Root activa MFA, habilita Billing para IAM, crea alertas en AWS Budgets y genera el usuario diario lab-admin.',
      'Desde PowerShell con AWS CLI v2, se operan perfiles separados (--profile lab-admin y --profile lab-audit).',
      'AWS IAM + STS validan la identidad y evalúan políticas bajo la regla Explicit Deny > Explicit Allow > Implicit Deny.',
      'La lectura en S3 pasa por Explicit Allow (ReadOnlyAccess), mientras RunInstances queda bloqueado por Explicit Deny.',
    ],
  },
  theory: [
    {
      title: 'Identidades en AWS: qué elegir según el escenario',
      table: {
        headers: ['Opción', 'Uso recomendado', 'Criterio SAA-C03'],
        rows: [
          [
            'Cuenta Root',
            'Crear cuenta, configurar Billing, tareas irremplazables',
            'Activar MFA, eliminar Access Keys y no usar en operación diaria.',
          ],
          [
            'IAM Users',
            'Cuenta personal de estudio o integraciones legacy',
            'Evitar credenciales fijas si existe alternativa con roles o SSO.',
          ],
          [
            'IAM Identity Center (SSO)',
            'Acceso humano multi-cuenta o integrado con IdP',
            'Respuesta estándar del examen para equipos en múltiples cuentas.',
          ],
          [
            'IAM Roles + AWS STS',
            'Servicios AWS (EC2, Lambda) y acceso cross-account',
            'Entregar credenciales temporales (AssumeRole) sin llaves fijas.',
          ],
        ],
      },
    },
    {
      title: 'Orden de evaluación de políticas IAM (en una cuenta)',
      bullets: [
        '1. Explicit Deny: cualquier Effect "Deny" aplicable gana siempre, sin excepciones.',
        '2. Organizations SCP / Permission Boundary: actúan como techo máximo permitido.',
        '3. Explicit Allow: debe existir al menos un "Allow" en política de identidad o recurso.',
        '4. Implicit Deny: si ninguna regla aplica, AWS deniega por defecto.',
      ],
    },
    {
      title: 'Control de costos: AWS Budgets vs Cost Explorer vs Billing Alarms',
      table: {
        headers: ['Herramienta', 'Función principal', 'Costo'],
        rows: [
          [
            'AWS Budgets',
            'Alertas por email/SNS sobre gasto real o proyectado (forecasted)',
            'Gratis (solo Budget Actions automáticas cobran tras 2 al día).',
          ],
          [
            'AWS Cost Explorer',
            'Histórico de gasto (12–13 meses) y tendencia futura',
            'Gratis en consola (API GetCostAndUsage cobra USD 0.01/petición).',
          ],
          [
            'CloudWatch Billing Alarms',
            'Alarma sobre métrica EstimatedCharges (solo en us-east-1)',
            'Gratis dentro de las 10 alarmas estándar Free Tier.',
          ],
          [
            'Free Tier Usage Alerts',
            'Aviso automático al 85% y 100% de límites Free Tier',
            'Gratis.',
          ],
        ],
      },
    },
  ],
  examTraps: [
    'Si un usuario con AdministratorAccess recibe AccessDenied, busca un Explicit Deny en otra política, un Permission Boundary o una SCP.',
    'AWS Budgets notifica por defecto; no apaga ni detiene recursos automáticamente salvo que configures Budget Actions explícitas.',
    'Las métricas consolidadas de Billing en CloudWatch (EstimatedCharges) existen únicamente en us-east-1 (N. Virginia).',
  ],
  variables: [
    {
      key: 'PROFILE_ADMIN',
      label: 'Perfil CLI Admin',
      placeholder: 'lab-admin',
      defaultValue: 'lab-admin',
      helper: 'Perfil con permisos administrativos configurado en AWS CLI.',
      group: 'config',
    },
    {
      key: 'PROFILE_AUDIT',
      label: 'Perfil CLI Auditoría',
      placeholder: 'lab-audit',
      defaultValue: 'lab-audit',
      helper: 'Perfil temporal que usaremos para probar Explicit Deny.',
      group: 'config',
    },
    {
      key: 'REGION',
      label: 'Región AWS',
      placeholder: 'us-east-1',
      defaultValue: 'us-east-1',
      helper: 'Mantén us-east-1 para Billing y ejemplos del lab.',
      group: 'config',
    },
    {
      key: 'TEST_USER',
      label: 'Usuario temporal IAM',
      placeholder: 'lab01-audit-user',
      defaultValue: 'lab01-audit-user',
      helper: 'Se crea en la Parte C y se elimina en el Teardown.',
      group: 'config',
    },
    {
      key: 'ACCOUNT_ID',
      label: 'Account ID (12 dígitos)',
      placeholder: '123456789012',
      defaultValue: '',
      helper: 'Pega el número devuelto por aws sts get-caller-identity.',
      group: 'captured',
    },
    {
      key: 'DENY_POLICY_ARN',
      label: 'ARN Política Deny',
      placeholder: 'arn:aws:iam::123456789012:policy/Lab01-Deny-EC2-Run',
      defaultValue: '',
      helper: 'Pega el ARN completo devuelto al crear Lab01-Deny-EC2-Run.',
      group: 'captured',
    },
    {
      key: 'ACCESS_KEY_ID',
      label: 'AccessKeyId temporal',
      placeholder: 'AKIAIOSFODNN7EXAMPLE',
      defaultValue: '',
      helper: 'Pega el AccessKeyId generado para el usuario temporal.',
      group: 'captured',
    },
    {
      key: 'SECRET_ACCESS_KEY',
      label: 'SecretAccessKey temporal (opcional)',
      placeholder: 'PEGA_TU_SECRET_KEY_AQUI',
      defaultValue: '',
      helper: 'Solo en memoria local del navegador; bórrala al terminar el lab.',
      group: 'captured',
    },
  ],
  parts: [
    {
      id: 'parte-a',
      title: 'Parte A — Auditoría o Configuración Inicial (Consola AWS)',
      subtitle: 'Si ya hiciste estos pasos antes en tu cuenta, úsalos como checklist rápido en 2 minutos.',
      partOutcome:
        'Tu cuenta Root quedó aislada con MFA, las alertas gratuitas de gasto están activas y operas diariamente con tu usuario administrativo.',
      steps: [
        {
          id: 'step-a1',
          title: 'Asegurar Cuenta Root y habilitar Billing para IAM',
          description: 'Verifica la protección base de la cuenta antes de operar por CLI.',
          instructions: [
            'Inicia sesión como Root user y abre IAM -> Dashboard.',
            'Confirma que Root tiene MFA activado y cero Access Keys creadas.',
            'Abre Account (esquina superior derecha) -> IAM User and Role Access to Billing Information -> verifica que esté en Activated.',
          ],
        },
        {
          id: 'step-a2',
          title: 'Verificar alertas gratuitas en AWS Budgets y Billing Preferences',
          description: 'Asegura avisos por correo antes de tocar otros servicios.',
          instructions: [
            'Abre Billing and Cost Management -> Budgets -> crea o verifica un Zero spend budget (alerta USD 0.01).',
            'Crea o verifica un Monthly cost budget acorde a tus créditos (ej. USD 5.00) con alertas email al 80% real y 100% forecasted (sin Budget Actions).',
            'En Billing Preferences, marca Receive AWS Free Tier alerts y Receive CloudWatch billing alerts.',
            'Asegúrate de tener tu usuario administrativo lab-admin (grupo Admins + MFA) y cierra la sesión de Root.',
          ],
        },
      ],
    },
    {
      id: 'parte-b',
      title: 'Parte B — Perfiles AWS CLI v2 y Verificación STS',
      subtitle: 'Comprueba la identidad administrativa y consulta presupuestos desde PowerShell.',
      partOutcome:
        'Validaste que tu perfil local lab-admin autentica contra tu cuenta real y puedes consultar AWS Budgets desde PowerShell.',
      steps: [
        {
          id: 'step-b1',
          title: 'Validar perfil administrativo y obtener tu Account ID',
          description: 'Ejecuta estos comandos en PowerShell y pega el Account ID devuelto abajo.',
          commands: [
            {
              id: 'cmd-b1-version',
              title: 'Verificar AWS CLI v2 y perfil admin',
              language: 'powershell',
              explanation:
                'Confirma que AWS CLI v2 está instalado y consulta a AWS STS con qué cuenta e identidad estás autenticado.',
              code: 'aws --version\naws sts get-caller-identity --profile {{PROFILE_ADMIN}} --query "Account" --output text',
              commandBreakdown: [
                { command: 'aws --version', purpose: 'Comprueba la versión instalada de AWS CLI v2.' },
                { command: 'aws sts get-caller-identity', purpose: 'Devuelve el ID de cuenta de 12 dígitos asociado al perfil.' },
              ],
              outcome: 'Obtuviste tu Account ID para reutilizarlo en los comandos siguientes.',
              note: 'Si aún no configuraste el perfil, ejecuta antes: aws configure --profile {{PROFILE_ADMIN}}',
            },
          ],
          captureVariables: ['ACCOUNT_ID'],
          expectedOutput: 'Número de cuenta de 12 dígitos (ej. 123456789012).',
        },
        {
          id: 'step-b2',
          title: 'Listar presupuestos configurados por CLI',
          description: 'Usa automáticamente el Account ID que pegaste arriba.',
          commands: [
            {
              id: 'cmd-b2-budgets',
              title: 'Describir presupuestos en AWS Budgets',
              language: 'powershell',
              explanation: 'Consulta por CLI los presupuestos que configuraste en consola para validar que están activos.',
              code: 'aws budgets describe-budgets --account-id {{ACCOUNT_ID}} --profile {{PROFILE_ADMIN}}',
              outcome: 'Confirmas tus alertas preventivas de gasto sin abrir el navegador.',
            },
          ],
        },
      ],
    },
    {
      id: 'parte-c',
      title: 'Parte C — Evaluación IAM en vivo (Explicit Deny vs Explicit Allow)',
      subtitle: 'Crea un usuario temporal con ReadOnlyAccess + Explicit Deny sobre ec2:RunInstances.',
      partOutcome:
        'Tienes un usuario de pruebas con perfil CLI separado listo para demostrar cómo Explicit Deny anula cualquier Allow.',
      steps: [
        {
          id: 'step-c1',
          title: 'Crear usuario temporal y adjuntar ReadOnlyAccess',
          description: 'El usuario podrá leer recursos, pero no modificar nada.',
          commands: [
            {
              id: 'cmd-c1-user',
              title: 'Crear usuario IAM temporal',
              language: 'powershell',
              explanation: 'Crea la identidad de prueba y le otorga permisos de solo lectura en toda la cuenta.',
              code: 'aws iam create-user --user-name {{TEST_USER}} --profile {{PROFILE_ADMIN}}\naws iam attach-user-policy --user-name {{TEST_USER}} --policy-arn "arn:aws:iam::aws:policy/ReadOnlyAccess" --profile {{PROFILE_ADMIN}}',
              commandBreakdown: [
                { command: 'aws iam create-user', purpose: 'Crea el usuario temporal en IAM.' },
                { command: 'aws iam attach-user-policy', purpose: 'Le adjunta la política administrada ReadOnlyAccess.' },
              ],
              outcome: 'El usuario temporal existe y tiene permiso explícito solo para leer.',
            },
          ],
        },
        {
          id: 'step-c2',
          title: 'Guardar política JSON de Explicit Deny y crearla en IAM',
          description: 'Crea el archivo deny-ec2-run.json localmente o usa el del repo y copia el ARN devuelto.',
          commands: [
            {
              id: 'cmd-c2-json',
              title: 'Contenido de policies/deny-ec2-run.json',
              language: 'json',
              explanation: 'Regla guardrail que bloquea explícitamente ec2:RunInstances sobre cualquier recurso.',
              code: '{\n  "Version": "2012-10-17",\n  "Statement": [\n    {\n      "Sid": "DenyLaunchEC2Instances",\n      "Effect": "Deny",\n      "Action": [\n        "ec2:RunInstances"\n      ],\n      "Resource": "*"\n    }\n  ]\n}',
              outcome: 'Entiendes la estructura de una declaración Effect: Deny antes de aplicarla.',
            },
            {
              id: 'cmd-c2-create-policy',
              title: 'Crear y adjuntar política de Explicit Deny',
              language: 'powershell',
              explanation: 'Registra el JSON como política administrada por el cliente en IAM e imprime su ARN.',
              code: 'aws iam create-policy `\n  --policy-name "Lab01-Deny-EC2-Run" `\n  --policy-document "file://policies/deny-ec2-run.json" `\n  --profile {{PROFILE_ADMIN}} `\n  --query "Policy.Arn" --output text',
              outcome: 'La política de denegación quedó guardada en IAM lista para adjuntarse.',
              note: 'Ejecútalo ubicado dentro de la carpeta del lab en D:\\Proyectos\\aws-saa-labs\\modulos\\01-iam-y-seguridad\\labs\\lab-01-gobierno-cuenta-iam-budgets-cli',
            },
          ],
          captureVariables: ['DENY_POLICY_ARN'],
          expectedOutput: 'arn:aws:iam::<ACCOUNT_ID>:policy/Lab01-Deny-EC2-Run',
        },
        {
          id: 'step-c3',
          title: 'Adjuntar la política Deny y generar llaves temporales',
          description: 'Adjunta el ARN capturado y crea las llaves para el perfil de pruebas.',
          commands: [
            {
              id: 'cmd-c3-attach',
              title: 'Adjuntar política y crear Access Key',
              language: 'powershell',
              explanation: 'Aplica el guardrail al usuario de pruebas y genera credenciales programáticas temporales.',
              code: 'aws iam attach-user-policy --user-name {{TEST_USER}} --policy-arn "{{DENY_POLICY_ARN}}" --profile {{PROFILE_ADMIN}}\naws iam create-access-key --user-name {{TEST_USER}} --profile {{PROFILE_ADMIN}}',
              commandBreakdown: [
                { command: 'aws iam attach-user-policy', purpose: 'Adjunta Lab01-Deny-EC2-Run al usuario de pruebas.' },
                { command: 'aws iam create-access-key', purpose: 'Emite AccessKeyId y SecretAccessKey para probar en CLI.' },
              ],
              outcome: 'Tienes las llaves del usuario restringido listas para guardarlas en el perfil de auditoría.',
            },
          ],
          captureVariables: ['ACCESS_KEY_ID', 'SECRET_ACCESS_KEY'],
        },
        {
          id: 'step-c4',
          title: 'Configurar el perfil CLI temporal para las pruebas',
          description: 'Registra las credenciales capturadas en un perfil separado para no tocar tu perfil admin.',
          commands: [
            {
              id: 'cmd-c4-profile',
              title: 'Configurar perfil temporal en AWS CLI',
              language: 'powershell',
              explanation: 'Guarda las llaves del usuario de prueba bajo un perfil aislado ({{PROFILE_AUDIT}}).',
              code: 'aws configure set aws_access_key_id "{{ACCESS_KEY_ID}}" --profile {{PROFILE_AUDIT}}\naws configure set aws_secret_access_key "{{SECRET_ACCESS_KEY}}" --profile {{PROFILE_AUDIT}}\naws configure set region {{REGION}} --profile {{PROFILE_AUDIT}}\naws configure set output json --profile {{PROFILE_AUDIT}}',
              commandBreakdown: [
                { command: 'aws configure set ... --profile', purpose: 'Aísla llaves, región y formato JSON en un perfil independiente.' },
              ],
              outcome: 'Puedes alternar fácilmente entre --profile {{PROFILE_ADMIN}} y --profile {{PROFILE_AUDIT}}.',
            },
          ],
        },
      ],
    },
  ],
  verification: [
    {
      id: 'verify-happy',
      title: 'Caso feliz (Explicit Allow con ReadOnlyAccess)',
      kind: 'happy',
      description: 'Comprueba que la identidad temporal funciona y puede listar recursos de solo lectura.',
      command: {
        id: 'cmd-verify-happy',
        title: 'Probar identidad y lectura en S3',
        language: 'powershell',
        code: 'aws sts get-caller-identity --profile {{PROFILE_AUDIT}}\naws s3 ls --profile {{PROFILE_AUDIT}}',
      },
      expectedResult: 'Devuelve el ARN de {{TEST_USER}} y la lista de buckets (o vacío sin errores).',
    },
    {
      id: 'verify-implicit-deny',
      title: 'Caso negativo 1 (Implicit Deny)',
      kind: 'negative',
      description: 'Intenta crear otro usuario IAM; ReadOnlyAccess no lo concede y ninguna política lo niega explícitamente.',
      command: {
        id: 'cmd-verify-implicit',
        title: 'Probar acción no concedida',
        language: 'powershell',
        code: 'aws iam create-user --user-name "no-deberia-existir" --profile {{PROFILE_AUDIT}}',
      },
      expectedResult: 'Error AccessDenied: no existe Allow aplicable (Implicit Deny).',
    },
    {
      id: 'verify-explicit-deny',
      title: 'Caso negativo 2 (Explicit Deny vence a FullAccess)',
      kind: 'negative',
      description:
        'Adjunta temporalmente AmazonEC2FullAccess y ejecuta --dry-run para confirmar que Explicit Deny sigue ganando.',
      command: {
        id: 'cmd-verify-explicit',
        title: 'Comprobar que Explicit Deny anula AmazonEC2FullAccess',
        language: 'powershell',
        code: 'aws iam attach-user-policy --user-name {{TEST_USER}} --policy-arn "arn:aws:iam::aws:policy/AmazonEC2FullAccess" --profile {{PROFILE_ADMIN}}\naws ec2 run-instances --image-id ami-0c02fb55956c7d316 --instance-type t2.micro --region {{REGION}} --dry-run --profile {{PROFILE_AUDIT}}',
        note: 'Usa --dry-run para validar permisos sin crear ninguna instancia real.',
      },
      expectedResult: 'Error UnauthorizedOperation con mención a explicit deny in an identity-based policy.',
    },
  ],
  troubleshooting: {
    scenario:
      'Un desarrollador necesita lanzar una instancia EC2 de prueba. Un compañero le adjuntó AdministratorAccess al usuario temporal para desbloquearlo rápido, pero al ejecutar aws ec2 run-instances --dry-run sigue recibiendo AccessDenied / UnauthorizedOperation por "explicit deny in an identity-based policy".',
    task: 'Diagnostica por qué falla teniendo AdministratorAccess y explica qué cambio mínimo lo resuelve sin sobre-privilegiar.',
    hints: [
      {
        title: 'Pista 1 — Dónde mirar primero',
        content:
          'Lista todas las políticas adjuntas al usuario (y a sus grupos) con: aws iam list-attached-user-policies --user-name lab01-audit-user --profile lab-admin.',
      },
      {
        title: 'Pista 2 — Qué revisar en la configuración',
        content:
          'Inspecciona la política personalizada buscando declaraciones con "Effect": "Deny". Ningún Allow (ni siquiera AdministratorAccess) puede anular un Explicit Deny.',
      },
    ],
    solution:
      'La causa raíz es que Lab01-Deny-EC2-Run declara "Effect": "Deny" sobre "ec2:RunInstances". En la evaluación IAM, Explicit Deny vence siempre a Explicit Allow. Para resolverlo con menor privilegio, desadjunta Lab01-Deny-EC2-Run (o acótala con Condition) y asigna solo los permisos mínimos requeridos en vez de AdministratorAccess.',
  },
  teardown: {
    warning:
      'Ejecuta toda la limpieza apenas termines las pruebas y verifica que solo quede tu usuario administrativo.',
    commands: [
      {
        id: 'cmd-teardown-all',
        title: 'Eliminar llaves, políticas adjuntas, usuario temporal y política Deny',
        language: 'powershell',
        code: 'aws iam delete-access-key --user-name {{TEST_USER}} --access-key-id "{{ACCESS_KEY_ID}}" --profile {{PROFILE_ADMIN}}\naws iam detach-user-policy --user-name {{TEST_USER}} --policy-arn "arn:aws:iam::aws:policy/ReadOnlyAccess" --profile {{PROFILE_ADMIN}}\naws iam detach-user-policy --user-name {{TEST_USER}} --policy-arn "{{DENY_POLICY_ARN}}" --profile {{PROFILE_ADMIN}}\naws iam detach-user-policy --user-name {{TEST_USER}} --policy-arn "arn:aws:iam::aws:policy/AmazonEC2FullAccess" --profile {{PROFILE_ADMIN}}\naws iam delete-user --user-name {{TEST_USER}} --profile {{PROFILE_ADMIN}}\naws iam delete-policy --policy-arn "{{DENY_POLICY_ARN}}" --profile {{PROFILE_ADMIN}}',
        note: 'Si no adjuntaste AmazonEC2FullAccess durante la prueba, esa línea devolverá NoSuchEntity y puedes continuar con las dos siguientes.',
      },
    ],
    checklist: [
      { id: 'td-key', label: 'Access key de {{TEST_USER}} eliminada' },
      { id: 'td-user', label: 'Usuario {{TEST_USER}} eliminado de IAM' },
      { id: 'td-policy', label: 'Política Lab01-Deny-EC2-Run eliminada' },
      { id: 'td-billing', label: 'Verificado en IAM y Billing que solo queda lab-admin y costo USD 0.00' },
    ],
  },
  quiz: [
    {
      id: 'q1',
      question:
        'Un usuario IAM pertenece a un grupo con PowerUserAccess, pero también tiene una política inline con "Effect": "Deny" para s3:DeleteBucket. ¿Qué ocurre cuando intenta borrar un bucket vacío?',
      options: [
        { key: 'A', text: 'Puede borrarlo porque PowerUserAccess permite todas las acciones de S3.' },
        { key: 'B', text: 'Falla por Explicit Deny, ya que un Deny explícito anula cualquier Allow.' },
        { key: 'C', text: 'Depende de si el bucket tiene una Bucket Policy con Allow.' },
        { key: 'D', text: 'Solo falla si existe además una SCP en AWS Organizations.' },
      ],
      answer: 'B',
      explanation:
        'En AWS IAM, cualquier Explicit Deny en políticas aplicables anula por completo cualquier Allow en políticas de identidad o recurso.',
    },
    {
      id: 'q2',
      question:
        'Una empresa con 15 cuentas AWS quiere centralizar el inicio de sesión usando su proveedor de identidad corporativo sin crear usuarios IAM en cada cuenta. ¿Qué debe recomendar el arquitecto?',
      options: [
        { key: 'A', text: 'Crear usuarios IAM idénticos en las 15 cuentas con MFA obligatorio.' },
        { key: 'B', text: 'Compartir Access Keys administrativas entre equipos mediante Secrets Manager.' },
        { key: 'C', text: 'Configurar AWS IAM Identity Center integrado con el IdP y asignar Permission Sets.' },
        { key: 'D', text: 'Usar la cuenta Root de la organización para asignar permisos diarios.' },
      ],
      answer: 'C',
      explanation:
        'IAM Identity Center es la solución estándar de AWS para acceso humano centralizado multi-cuenta con credenciales temporales.',
    },
    {
      id: 'q3',
      question:
        'Un equipo necesita recibir un correo electrónico apenas el gasto mensual proyectado de desarrollo supere los USD 20, con el menor costo operativo posible. ¿Qué solución cumple el requisito?',
      options: [
        {
          key: 'A',
          text: 'Configurar AWS Budgets de tipo costo con umbral Forecasted a USD 20 y notificación por email.',
        },
        { key: 'B', text: 'Consultar la API GetCostAndUsage de Cost Explorer cada hora desde una Lambda.' },
        { key: 'C', text: 'Activar AWS Trusted Advisor Business Support solo para alertas de gasto.' },
        { key: 'D', text: 'Crear Budget Actions automáticas que detengan todas las instancias cada hora.' },
      ],
      answer: 'A',
      explanation:
        'Las alertas por email/SNS de AWS Budgets soportan gasto real y forecasted sin costo; la API de Cost Explorer cobra por petición.',
    },
    {
      id: 'q4',
      question:
        'Al intentar crear una alarma de facturación en CloudWatch desde la consola en sa-east-1 (São Paulo), el ingeniero no encuentra la métrica EstimatedCharges. ¿Cuál es la causa?',
      options: [
        { key: 'A', text: 'Las métricas de facturación de CloudWatch solo están disponibles en us-east-1.' },
        { key: 'B', text: 'EstimatedCharges requiere contratar AWS Enterprise Support.' },
        { key: 'C', text: 'CloudWatch no registra costos estimados; solo AWS Budgets lo hace.' },
        { key: 'D', text: 'Debe activar primero AWS CloudTrail en todas las regiones.' },
      ],
      answer: 'A',
      explanation:
        'Las métricas de facturación consolidada se publican únicamente en us-east-1 (N. Virginia), tras habilitar billing alerts en Billing Preferences.',
    },
  ],
};
