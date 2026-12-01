#!/usr/bin/env node
import * as cdk from "aws-cdk-lib/core";
import { S2026Q4BCdkFredyLopezStack } from "../lib/s2026q4b-cdk-fredy_lopez-stack";

const app = new cdk.App();
new S2026Q4BCdkFredyLopezStack(app, "S2026Q4BCdkFredyLopezStack", {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION,
  },
});
