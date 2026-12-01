# AWS Cloud Development Kit (CDK) con TypeScript

## 1. Introducción

Este laboratorio tiene como objetivo aprender a utilizar **AWS Cloud Development Kit (AWS CDK)** para definir, aprovisionar y administrar infraestructura en Amazon Web Services mediante código. Se utiliza TypeScript como lenguaje de programación y AWS CDK v2 como framework de infraestructura como código (_Infrastructure as Code_, IaC).

El ejercicio parte del tutorial oficial de AWS CDK, en el que se desarrolla una función AWS Lambda que responde al mensaje `Hello World!` mediante una URL HTTP. Posteriormente, se extiende esta implementación para crear un bucket de Amazon S3 y cargar automáticamente un archivo de texto cuyo contenido es `hola mundo`. De esta manera, se exploran tanto los fundamentos de CDK como su aplicación práctica para automatizar la creación y configuración de recursos de AWS.

## 2. ¿Qué es AWS CDK?

AWS Cloud Development Kit (CDK) es un framework de desarrollo de software de código abierto que permite definir infraestructura de nube utilizando lenguajes de programación conocidos, como TypeScript, Python, Java, JavaScript, C# y Go.

Tradicionalmente, la infraestructura en AWS puede definirse mediante plantillas declarativas de AWS CloudFormation, utilizando formatos como JSON o YAML. CDK ofrece una alternativa que permite expresar esa misma infraestructura mediante código, aprovechando las ventajas de un lenguaje de programación: reutilización, abstracciones, estructuras de control, organización modular y tipado.

CDK no reemplaza a CloudFormation. Su función es permitir que el desarrollador describa la infraestructura mediante código y convertir posteriormente esas definiciones en plantillas de CloudFormation. Estas plantillas son las que AWS utiliza para crear, actualizar y eliminar los recursos correspondientes.

### 2.1. Relación entre CDK y CloudFormation

El flujo general de trabajo es:

1. El desarrollador define la infraestructura utilizando TypeScript y constructs de CDK.
2. CDK interpreta el código y realiza el proceso de síntesis (_synthesis_).
3. Se genera una plantilla de AWS CloudFormation.
4. CloudFormation utiliza esa plantilla para aprovisionar y administrar los recursos en AWS.
5. Los recursos quedan disponibles en la cuenta y región configuradas.

```text
Código TypeScript
       |
       v
    AWS CDK
       |
       | cdk synth
       v
Plantilla CloudFormation
       |
       | cdk deploy
       v
 AWS CloudFormation
       |
       v
Recursos en AWS
(Lambda, S3, IAM, etc.)
```

### 2.2. Conceptos fundamentales

Para comprender cómo se desarrolla infraestructura con CDK es importante conocer los siguientes conceptos:

**Construct**

Un construct es el bloque fundamental de construcción de una aplicación CDK. Representa una pieza de infraestructura o una abstracción que agrupa recursos y configuraciones relacionadas.

Por ejemplo, `lambda.Function` es un construct que permite definir una función Lambda mediante propiedades como el runtime, el handler y el código. De manera similar, `s3.Bucket` permite definir un bucket de almacenamiento.

Los constructs reciben normalmente tres elementos:

- `scope`: indica el elemento padre dentro de la jerarquía de la aplicación. Por ejemplo, `this` representa el stack actual.
- `id`: identificador único del construct dentro de su ámbito.
- `props`: objeto con las propiedades que permiten configurar el recurso.

CDK ofrece distintos niveles de constructs. Los L1 representan directamente recursos de CloudFormation; los L2 proporcionan abstracciones de mayor nivel con configuraciones y comportamientos convenientes; y los L3 representan patrones que combinan varios recursos para resolver necesidades más completas.

**Stack**

Un stack es una unidad de despliegue de CDK que se materializa como un stack de AWS CloudFormation. Dentro de él se declaran los constructs que conforman una solución.

En este laboratorio se utiliza un único stack, `S2026Q4BCdkFredyLopezStack`, que contiene la función Lambda, su URL de invocación, el bucket S3 y los elementos necesarios para cargar el archivo.

**App**

Una aplicación CDK (_App_) es el contenedor principal que agrupa uno o varios stacks. Se instancia mediante `new cdk.App()` y funciona como punto de partida de la aplicación.

**Template**

Una plantilla (_template_) es el documento generado durante la síntesis de CDK. Contiene la descripción declarativa de los recursos que CloudFormation debe crear o administrar. En este laboratorio se genera dentro de `cdk.out/`.

**Synthesis (síntesis)**

Es el proceso mediante el cual CDK transforma los constructs definidos en código en una plantilla de CloudFormation. Se ejecuta mediante `cdk synth`.

**Bootstrap**

Es el proceso de preparación de una cuenta y región de AWS para permitir despliegues con CDK. Crea recursos de soporte, como el stack `CDKToolkit`, que pueden incluir almacenamiento de assets y roles utilizados durante el despliegue.

**Deployment (despliegue)**

Es el proceso de aplicar la infraestructura definida en el código sobre el entorno de AWS. Se realiza mediante `cdk deploy`, que utiliza CloudFormation para aprovisionar o actualizar los recursos.

## 3. Tecnologías y herramientas utilizadas

| Tecnología                    | Descripción y utilización                                                                  |
| ----------------------------- | ------------------------------------------------------------------------------------------ |
| AWS CDK v2                    | Framework utilizado para definir la infraestructura mediante código.                       |
| TypeScript                    | Lenguaje utilizado para implementar la aplicación CDK.                                     |
| Node.js                       | Entorno de ejecución utilizado por el proyecto y sus herramientas.                         |
| npm                           | Administrador de paquetes utilizado para instalar dependencias y ejecutar scripts.         |
| AWS CLI v2                    | Herramienta de línea de comandos para autenticarse e interactuar con AWS.                  |
| AWS IAM Identity Center (SSO) | Mecanismo utilizado para acceder a la cuenta empresarial mediante credenciales temporales. |
| AWS CloudFormation            | Servicio que administra el aprovisionamiento de los recursos definidos por CDK.            |
| AWS Lambda                    | Servicio de cómputo sin servidor utilizado para ejecutar el código de ejemplo.             |
| Amazon S3                     | Servicio de almacenamiento de objetos utilizado para guardar el archivo de texto.          |

### 3.1. Entorno de desarrollo

El laboratorio se desarrolló en Ubuntu 26.04.1 LTS con las siguientes versiones:

| Herramienta | Versión   |
| ----------- | --------- |
| Node.js     | v26.13.0  |
| npm         | 11.20.0   |
| AWS CDK CLI | 2.1149.0  |
| AWS CLI     | Versión 2 |

El runtime configurado para la función Lambda es Node.js 22.x. Esta versión es independiente de la versión de Node.js instalada localmente: una corresponde al entorno de desarrollo y la otra al entorno de ejecución de la función en AWS.

## 4. Preparación y configuración del proyecto

### 4.1. Instalación de AWS CLI

Se instaló AWS CLI versión 2 para poder interactuar con la cuenta empresarial de AWS desde la terminal.

En Ubuntu se utilizaron los siguientes comandos:

```bash
sudo apt update
sudo apt install -y curl unzip

curl "https://awscli.amazonaws.com/awscli-exe-linux-x86_64.zip" -o "awscliv2.zip"
unzip awscliv2.zip
sudo ./aws/install
```

Se verificó la instalación:

```bash
aws --version
```

### 4.2. Configuración del acceso empresarial mediante SSO

La cuenta utilizada pertenece a una organización empresarial y el acceso se realiza mediante un portal de AWS IAM Identity Center.

Este mecanismo permite autenticarse mediante el sistema corporativo y obtener credenciales temporales, sin necesidad de almacenar claves de acceso permanentes en el proyecto.

Se ejecutó:

```bash
aws configure sso
```

Durante el asistente se configuraron los siguientes datos:

| Parámetro               | Configuración                       |
| ----------------------- | ----------------------------------- |
| SSO session name        | `semillero-blend`                   |
| SSO start URL           | Portal de acceso de la organización |
| SSO region              | Región de IAM Identity Center       |
| SSO registration scopes | `sso:account:access`                |
| Default client Region   | `us-east-1`                         |
| Output format           | `json`                              |
| Profile name            | `semillero-blend`                   |

La región `us-east-1` corresponde a N. Virginia y se utilizó como región predeterminada para el laboratorio.

Una vez configurado el perfil, se inició sesión:

```bash
aws sso login --profile semillero-blend
```

Se verificó la identidad autenticada:

```bash
aws sts get-caller-identity --profile semillero-blend
```

Este comando permitió comprobar que la autenticación fue exitosa y que la CLI podía acceder a la cuenta empresarial.

Para facilitar los comandos posteriores, se estableció el perfil como variable de entorno en la terminal:

```bash
export AWS_PROFILE=semillero-blend
```

De esta forma, los comandos de CDK y AWS CLI utilizaron el perfil seleccionado sin tener que especificarlo en cada ejecución.

### 4.3. Creación del proyecto CDK

Se creó el directorio del repositorio y se inicializó una aplicación CDK utilizando TypeScript:

```bash
mkdir s2026q4b-cdk-FredyLopez
cd s2026q4b-cdk-FredyLopez

cdk init app --language typescript
```

El comando `cdk init` genera la estructura inicial del proyecto, instala las dependencias y crea una aplicación con un stack inicial.

La estructura principal es:

```text
s2026q4b-cdk-FredyLopez/
├── bin/
│   └── s2026q4b-cdk-fredy_lopez.ts
├── lib/
│   └── s2026q4b-cdk-fredy_lopez-stack.ts
├── test/
├── cdk.json
├── package.json
├── package-lock.json
├── tsconfig.json
├── .gitignore
└── README.md
```

**Descripción de los archivos principales:**

- `bin/`: contiene el punto de entrada de la aplicación CDK. Allí se instancia la aplicación y se crean los stacks.
- `lib/`: contiene la definición de la infraestructura. Aquí se implementaron Lambda y S3.
- `test/`: contiene las pruebas automatizadas del proyecto.
- `cdk.json`: especifica cómo se ejecuta la aplicación CDK y puede contener configuraciones adicionales.
- `package.json`: administra las dependencias del proyecto y sus scripts.
- `package-lock.json`: registra las versiones exactas de las dependencias instaladas.
- `tsconfig.json`: define las opciones de compilación de TypeScript.
- `.gitignore`: especifica los archivos y directorios que Git no debe incluir en el repositorio.

### 4.4. Verificación inicial

Se ejecutaron los siguientes comandos:

```bash
node -v
npm -v
cdk --version
aws --version
```

Después se verificó la compilación de TypeScript y el reconocimiento del stack:

```bash
npm run build
npx cdk list
```

El resultado mostró el stack:

```text
S2026Q4BCdkFredyLopezStack
```

Esto confirmó que el proyecto se había inicializado correctamente y que CDK podía reconocer la aplicación.

## 5. Escenario 1: creación de una función AWS Lambda

### 5.1. Objetivo

El primer escenario sigue el tutorial oficial de AWS CDK. Consiste en crear una función Lambda que devuelva el mensaje `Hello World!` cuando sea invocada mediante una URL HTTP(S).

La infraestructura se define desde el código TypeScript, sin necesidad de crear manualmente la función desde la consola de AWS.

### 5.2. Configuración del entorno de despliegue

En el archivo ubicado en `bin/`, se definió el stack y se especificó la cuenta y región mediante las variables de entorno que CDK obtiene del perfil activo.

```typescript
const app = new cdk.App();

new S2026Q4BCdkFredyLopezStack(app, "S2026Q4BCdkFredyLopezStack", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
```

Esto permite que el stack se despliegue en la cuenta y región asociadas al perfil de AWS utilizado.

### 5.3. Definición de la infraestructura

La implementación principal se encuentra en el archivo:

```text
lib/s2026q4b-cdk-fredy_lopez-stack.ts
```

Se importaron los módulos necesarios:

```typescript
import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import * as lambda from "aws-cdk-lib/aws-lambda";
```

Posteriormente, se definió el stack y se creó la función Lambda:

```typescript
export class S2026Q4BCdkFredyLopezStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Crear la función Lambda
    const myFunction = new lambda.Function(this, "HelloWorldFunction", {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: "index.handler",
      code: lambda.Code.fromInline(`
        exports.handler = async function(event) {
          return {
            statusCode: 200,
            body: JSON.stringify('Hello World!'),
          };
        };
      `),
    });

    // Crear una URL pública para invocar la Lambda
    const myFunctionUrl = myFunction.addFunctionUrl({
      authType: lambda.FunctionUrlAuthType.NONE,
    });

    // Mostrar la URL como salida del stack
    new cdk.CfnOutput(this, "myFunctionUrlOutput", {
      value: myFunctionUrl.url,
    });
  }
}
```

### 5.4. Explicación del código

La clase `S2026Q4BCdkFredyLopezStack` extiende `cdk.Stack`, lo que significa que representa una unidad de despliegue administrada por CloudFormation.

Dentro del constructor se llama a `super(scope, id, props)` para inicializar el stack heredado. Después se definen los constructs que conforman la infraestructura.

La función se crea mediante `new lambda.Function()`. El primer argumento, `this`, establece que la función pertenece al stack actual. El segundo argumento, `HelloWorldFunction`, es el identificador del construct. El tercer argumento contiene las propiedades que configuran la función.

Las propiedades principales son:

- `runtime`: define el entorno de ejecución de la función, en este caso Node.js 22.x.
- `handler`: identifica el punto de entrada del código. `index.handler` indica que se ejecutará la función `handler` del archivo `index`.
- `code`: define el código que ejecutará Lambda. Se utiliza `Code.fromInline()` para incluirlo directamente en la definición de infraestructura.

La función devuelve un objeto con código HTTP `200` y el cuerpo `Hello World!`.

Posteriormente, `addFunctionUrl()` configura una URL de invocación para la función. Se utiliza `FunctionUrlAuthType.NONE`, lo que permite invocaciones sin autenticación. Por ello, el endpoint es público y debe utilizarse únicamente para este ejercicio.

Finalmente, `CfnOutput` define una salida de CloudFormation para mostrar la URL generada después del despliegue.

### 5.5. Preparación y despliegue

Primero se compiló el proyecto:

```bash
npm run build
```

Luego se generó la plantilla de CloudFormation:

```bash
npx cdk synth
```

Este comando permitió comprobar la infraestructura que CDK generaría y creó los artefactos de síntesis en `cdk.out/`.

Para preparar la cuenta y región de AWS se ejecutó:

```bash
npx cdk bootstrap --profile semillero-blend
```

El bootstrap creó los recursos de soporte necesarios para los despliegues de CDK, agrupados en el stack `CDKToolkit`.

Finalmente, se desplegó la aplicación:

```bash
npx cdk deploy --profile semillero-blend
```

CDK envió la plantilla a CloudFormation, que aprovisionó los recursos necesarios para la función Lambda y su URL.

### 5.6. Prueba y resultado

Al finalizar el despliegue, CloudFormation mostró la URL de la función como salida del stack. Se utilizó dicha dirección para invocar la Lambda y comprobar su respuesta.

La respuesta esperada fue:

```text
"Hello World!"
```

También se comprobó el funcionamiento accediendo a la URL desde el navegador.

**Evidencia del escenario 1:**

![Resultado de la función Lambda](./evidence/01-lambda-hello-world.pn.png)

_Figura 1. Respuesta de la función Lambda mediante su Function URL._

Este primer escenario permitió comprobar que CDK puede definir una función Lambda, configurar sus propiedades, generar la plantilla correspondiente y desplegarla en AWS sin crear manualmente los recursos desde la consola.

## 6. Escenario 2: extensión del tutorial mediante Amazon S3

### 6.1. Objetivo

Como extensión del tutorial oficial, se modificó el stack existente para agregar un bucket de Amazon S3 y cargar automáticamente un archivo de texto llamado `hola-mundo.txt`, cuyo contenido es exactamente:

```text
hola mundo
```

El propósito es demostrar cómo una aplicación CDK puede administrar varios servicios de AWS dentro de un mismo stack y cómo se pueden automatizar operaciones adicionales durante el despliegue.

### 6.2. Módulos utilizados

Se agregaron las siguientes importaciones al archivo del stack:

```typescript
import * as s3 from "aws-cdk-lib/aws-s3";
import * as s3deploy from "aws-cdk-lib/aws-s3-deployment";
```

El primer módulo permite definir buckets S3. El segundo proporciona constructs para desplegar archivos y contenido en un bucket como parte del proceso de despliegue de CDK.

### 6.3. Código agregado para S3

Dentro del constructor del stack se agregó la siguiente definición:

```typescript
// Crear el bucket S3
const bucket = new s3.Bucket(this, "HelloWorldBucket", {
  removalPolicy: cdk.RemovalPolicy.DESTROY,
  autoDeleteObjects: true,
});

// Cargar automáticamente el archivo en el bucket
new s3deploy.BucketDeployment(this, "UploadHelloWorldFile", {
  sources: [s3deploy.Source.data("hola-mundo.txt", "hola mundo")],
  destinationBucket: bucket,
});

// Mostrar el nombre del bucket como salida
new cdk.CfnOutput(this, "BucketNameOutput", {
  value: bucket.bucketName,
});
```

### 6.4. Explicación del código

La primera parte utiliza `new s3.Bucket()` para definir el bucket. Al igual que con Lambda, se crea un construct dentro del stack actual, identificado como `HelloWorldBucket`.

Se configuran dos propiedades importantes:

- `removalPolicy: cdk.RemovalPolicy.DESTROY`: indica que el bucket puede eliminarse cuando se destruya el stack.
- `autoDeleteObjects: true`: permite eliminar automáticamente los objetos del bucket durante su eliminación.

Estas opciones se utilizan para facilitar la limpieza del entorno de práctica. No son configuraciones recomendadas para buckets que almacenen información importante o de producción, porque permiten eliminar datos.

La segunda parte utiliza `s3deploy.BucketDeployment`. Este construct permite transferir contenido hacia el bucket durante el despliegue de la infraestructura.

La instrucción `s3deploy.Source.data('hola-mundo.txt', 'hola mundo')` define tanto el nombre del archivo como su contenido. No es necesario crear manualmente el archivo en el computador para que CDK pueda desplegarlo.

La propiedad `destinationBucket` indica el bucket de destino.

Finalmente, `CfnOutput` permite mostrar el nombre del bucket una vez que CloudFormation termina el despliegue.

Es importante distinguir los dos constructs principales: `s3.Bucket` define el recurso de almacenamiento, mientras que `s3deploy.BucketDeployment` se encarga de publicar el archivo dentro de él. Para realizar esta operación, CDK utiliza recursos auxiliares de despliegue, incluyendo un proveedor basado en Lambda.

### 6.5. Código completo del stack

Después de la extensión, el archivo completo quedó de la siguiente manera:

```typescript
import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import * as lambda from "aws-cdk-lib/aws-lambda";
import * as s3 from "aws-cdk-lib/aws-s3";
import * as s3deploy from "aws-cdk-lib/aws-s3-deployment";

export class S2026Q4BCdkFredyLopezStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // 1. Crear la función Lambda
    const myFunction = new lambda.Function(this, "HelloWorldFunction", {
      runtime: lambda.Runtime.NODEJS_22_X,
      handler: "index.handler",
      code: lambda.Code.fromInline(`
        exports.handler = async function(event) {
          return {
            statusCode: 200,
            body: JSON.stringify('Hello World!'),
          };
        };
      `),
    });

    // 2. Crear una URL pública para invocar la Lambda
    const myFunctionUrl = myFunction.addFunctionUrl({
      authType: lambda.FunctionUrlAuthType.NONE,
    });

    // 3. Mostrar la URL como salida del stack
    new cdk.CfnOutput(this, "myFunctionUrlOutput", {
      value: myFunctionUrl.url,
    });

    // 4. Crear el bucket S3
    const bucket = new s3.Bucket(this, "HelloWorldBucket", {
      removalPolicy: cdk.RemovalPolicy.DESTROY,
      autoDeleteObjects: true,
    });

    // 5. Cargar automáticamente el archivo en el bucket
    new s3deploy.BucketDeployment(this, "UploadHelloWorldFile", {
      sources: [s3deploy.Source.data("hola-mundo.txt", "hola mundo")],
      destinationBucket: bucket,
    });

    // 6. Mostrar el nombre del bucket
    new cdk.CfnOutput(this, "BucketNameOutput", {
      value: bucket.bucketName,
    });
  }
}
```

Este código representa la infraestructura completa de los dos escenarios. La función Lambda y el bucket S3 se administran desde el mismo stack, lo que facilita su despliegue y mantenimiento como una única solución.

### 6.6. Compilación, síntesis y comparación de cambios

Después de modificar el código se volvió a compilar:

```bash
npm run build
```

Se generó nuevamente la plantilla de CloudFormation:

```bash
npx cdk synth
```

También se utilizó:

```bash
npx cdk diff --profile semillero-blend
```

El comando `cdk diff` permite comparar la infraestructura actualmente desplegada con la nueva definición del código. De esta manera se pueden identificar los recursos que se agregarán, modificarán o eliminarán antes de aplicar los cambios.

### 6.7. Despliegue de la extensión

Se ejecutó nuevamente:

```bash
npx cdk deploy --profile semillero-blend
```

CDK y CloudFormation aplicaron los cambios y aprovisionaron el bucket S3 junto con los recursos auxiliares necesarios para cargar el archivo.

### 6.8. Verificación del archivo en S3

Para obtener las salidas del stack se ejecutó:

```bash
aws cloudformation describe-stacks \
  --stack-name S2026Q4BCdkFredyLopezStack \
  --profile semillero-blend \
  --query "Stacks[0].Outputs"
```

A partir del nombre del bucket obtenido, se verificó su contenido:

```bash
aws s3 ls s3://NOMBRE-DEL-BUCKET --profile semillero-blend
```

El resultado mostró el archivo:

```text
hola-mundo.txt
```

Posteriormente, se comprobó su contenido descargándolo directamente a la salida estándar:

```bash
aws s3 cp s3://NOMBRE-DEL-BUCKET/hola-mundo.txt - --profile semillero-blend
```

La respuesta obtenida fue:

```text
hola mundo
```

Esto confirmó que el bucket fue creado correctamente y que el archivo se cargó automáticamente durante el despliegue.

**Evidencias del escenario 2:**

![Archivo hola-mundo.txt en Amazon S3](./evidence/02-s3-object.png)

_Figura 2. Archivo `hola-mundo.txt` almacenado en el bucket S3._

## 7. Comandos principales de AWS CDK utilizados

La siguiente tabla resume los comandos más importantes del laboratorio y su propósito:

| Comando                                       | Función                                                     |
| --------------------------------------------- | ----------------------------------------------------------- |
| `cdk init app --language typescript`          | Inicializa una aplicación CDK con TypeScript.               |
| `npm install`                                 | Instala las dependencias del proyecto.                      |
| `npm run build`                               | Compila y verifica el código TypeScript.                    |
| `npx cdk list`                                | Muestra los stacks definidos en la aplicación.              |
| `npx cdk synth`                               | Genera la plantilla de CloudFormation.                      |
| `npx cdk bootstrap --profile semillero-blend` | Prepara la cuenta y región para despliegues CDK.            |
| `npx cdk diff --profile semillero-blend`      | Compara el código actual con la infraestructura desplegada. |
| `npx cdk deploy --profile semillero-blend`    | Despliega o actualiza la infraestructura.                   |
| `npx cdk destroy --profile semillero-blend`   | Elimina los recursos administrados por el stack.            |

## 8. Limpieza de recursos

Una vez finalizadas las pruebas se ejecutó:

```bash
npx cdk destroy --profile semillero-blend
```

Esta operación elimina los recursos administrados por el stack del laboratorio, incluyendo la función Lambda, su Function URL, el bucket S3 y los recursos auxiliares asociados a su despliegue.

El stack `CDKToolkit` creado durante el bootstrap permanece en la cuenta. No se eliminó porque es infraestructura de soporte de CDK y puede ser utilizada por otros proyectos.

## 9. Conclusiones

El laboratorio permitió comprender cómo AWS CDK facilita la definición y administración de infraestructura mediante código, utilizando un lenguaje de programación como TypeScript en lugar de crear manualmente cada recurso desde la consola o escribir directamente plantillas de CloudFormation.

En el primer escenario se implementó una función Lambda con una URL de invocación pública, lo que permitió conocer la estructura de una aplicación CDK, el funcionamiento de los constructs, los stacks, la síntesis y el despliegue. También se comprobó cómo CloudFormation administra los recursos generados por CDK.

En el segundo escenario se extendió la infraestructura para incorporar un bucket S3 y automatizar la carga de un archivo mediante `BucketDeployment`. Esto permitió observar cómo diferentes servicios de AWS pueden integrarse dentro de un mismo stack y cómo una modificación en el código puede traducirse en cambios controlados sobre la infraestructura desplegada.

En conclusión, AWS CDK permite aplicar principios de desarrollo de software a la infraestructura, facilitando la reutilización, automatización, mantenimiento y reproducibilidad de los entornos en la nube. El ejercicio demuestra que los recursos de AWS pueden definirse como código, versionarse mediante Git y desplegarse de forma consistente, lo cual constituye una base importante para trabajar con prácticas de infraestructura como código en proyectos reales.

## 10. Referencias

- [AWS CDK - Documentación oficial](https://docs.aws.amazon.com/cdk/v2/guide/home.html)
- [Tutorial: Create your first AWS CDK app](https://docs.aws.amazon.com/cdk/v2/guide/hello_world.html)
- [AWS CDK Construct Library](https://docs.aws.amazon.com/cdk/api/v2/docs/aws-construct-library.html)
- [AWS CloudFormation](https://docs.aws.amazon.com/AWSCloudFormation/latest/UserGuide/Welcome.html)
- [AWS Lambda](https://docs.aws.amazon.com/lambda/latest/dg/welcome.html)
- [Amazon S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/Welcome.html)
- [AWS IAM Identity Center](https://docs.aws.amazon.com/singlesignon/latest/userguide/what-is.html)
