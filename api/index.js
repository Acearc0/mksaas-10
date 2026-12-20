/**
 * Vercel Serverless Function entry point for every /api/* request.
 *
 * vercel.json rewrites /api/:path* to this file. The NestJS application is
 * created once per warm function instance and then reused across invocations.
 */
if (!process.env.NODE_ENV) {
  process.env.NODE_ENV = 'production';
}

let appPromise = null;

async function getApp() {
  if (!appPromise) {
    appPromise = (async () => {
      // Literal require so Vercel's file tracer (@vercel/nft) follows the whole
      // compiled NestJS module graph (dist/server + dist/shared + dependencies).
      const { createGoldenStalkApp } = require('../dist/server/bootstrap.js');
      const app = await createGoldenStalkApp();
      await app.init();
      return app;
    })().catch((error) => {
      // Allow the next invocation to retry a failed cold start (e.g. a
      // transient database connection error).
      appPromise = null;
      throw error;
    });
  }
  return appPromise;
}

module.exports = async function handler(req, res) {
  try {
    const app = await getApp();
    const expressApp = app.getHttpAdapter().getInstance();
    return expressApp(req, res);
  } catch (error) {
    console.error('[api] Failed to handle request', error);
    if (!res.headersSent) {
      res.statusCode = 500;
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
    }
    if (!res.writableEnded) {
      res.end(JSON.stringify({ statusCode: 500, message: 'Internal server error' }));
    }
  }
};
