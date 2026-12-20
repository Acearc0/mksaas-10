import { Logger } from '@nestjs/common';

import { createGoldenStalkApp } from './bootstrap';

async function bootstrap() {
  const app = await createGoldenStalkApp();
  const logger = new Logger('Bootstrap');
  const host = process.env.SERVER_HOST || 'localhost';
  const port = Number(process.env.SERVER_PORT || '3000');

  await app.listen(port, host);
  logger.log(`Server running on ${host}:${port}`);
  logger.log(`API endpoints ready at http://${host}:${port}/api`);
}

bootstrap();
