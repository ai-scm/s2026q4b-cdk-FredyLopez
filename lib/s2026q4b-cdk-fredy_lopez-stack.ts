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

    new cdk.CfnOutput(this, "BucketNameOutput", {
      value: bucket.bucketName,
    });
  }
}
