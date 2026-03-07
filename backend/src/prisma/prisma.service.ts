import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { withOptimize } from '@prisma/extension-optimize';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  constructor() {
    super();
    if (process.env.OPTIMIZE_API_KEY) {
      const extended = this.$extends(withOptimize({ apiKey: process.env.OPTIMIZE_API_KEY })) as any;
      extended.onModuleInit = this.onModuleInit.bind(extended);
      return extended;
    }
  }

  async onModuleInit() {
    await this.$connect();
  }
}
