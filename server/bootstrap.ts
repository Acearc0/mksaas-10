import { NestFactory } from '@nestjs/core';
import { configureApp } from '@lark-apaas/fullstack-nestjs-core';
import { join } from 'path';
import { __express as hbsExpressEngine } from 'hbs';

import type { NestExpressApplication } from '@nestjs/platform-express';
import { AppModule } from './app.module';

/**
 * Standalone deployment defaults (Vercel has no Miaoda gateway).
 * - DATABASE_URL is the conventional name on Vercel; platform data access
 *   reads SUDA_DATABASE_URL, so mirror it when only DATABASE_URL is present.
 * - PlatformHttpClientService (constructed eagerly by PlatformModule) insists on
 *   FORCE_AUTHN_INNERAPI_DOMAIN even though the storefront never calls platform
 *   inner APIs. Point it at an unroutable local address so startup succeeds
 *   without any Miaoda credentials.
 */
function applyStandaloneDefaults(): void {
  if (!process.env.SUDA_DATABASE_URL && process.env.DATABASE_URL) {
    process.env.SUDA_DATABASE_URL = process.env.DATABASE_URL;
  }
  if (!process.env.FORCE_AUTHN_INNERAPI_DOMAIN) {
    process.env.FORCE_AUTHN_INNERAPI_DOMAIN = 'http://127.0.0.1:9';
  }
  if (!process.env.FORCE_AUTHN_ACCESS_KEY) process.env.FORCE_AUTHN_ACCESS_KEY = 'local';
  if (!process.env.FORCE_AUTHN_ACCESS_SECRET) process.env.FORCE_AUTHN_ACCESS_SECRET = 'local';
}

/**
 * Creates (but does not listen on) the Nest application.
 * Shared by the long-running Node server and the Vercel Serverless Function.
 */
export async function createGoldenStalkApp(): Promise<NestExpressApplication> {
  applyStandaloneDefaults();

  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    abortOnError: process.env.NODE_ENV !== 'development',
  });

  await configureApp(app, {
    disableSwagger: true,
  });

  // NestJS view engine for the legacy single-server rendering mode.
  // On Vercel the HTML is served statically and only /api/* reaches Nest.
  app.setBaseViewsDir(join(process.cwd(), 'dist/client'));
  app.setViewEngine('html');
  app.engine('html', hbsExpressEngine);

  return app;
}
