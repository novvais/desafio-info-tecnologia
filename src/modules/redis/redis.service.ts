import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Redis from 'ioredis';

@Injectable()
export class RedisService implements OnModuleInit, OnModuleDestroy {
  private redisClient: Redis;
  private defaultTTL: number;

  constructor(private readonly configService: ConfigService) {}

  onModuleInit() {
    this.redisClient = new Redis({
      host: this.configService.get<string>('REDIS_HOST', 'localhost'),
      port: this.configService.get<number>('REDIS_PORT', 6379),
    });
    this.defaultTTL = this.configService.get<number>('REDIS_TTL', 3600);
  }

  onModuleDestroy() {
    this.redisClient.disconnect();
  }

  async get<T>(key: string): Promise<T | null> {
    const data = await this.redisClient.get(key);

    if (!data) {
      return null;
    }

    return JSON.parse(data) as T;
  }

  async set(key: string, value: any, ttl?: number): Promise<void> {
    const expiresIn = ttl || this.defaultTTL;
    await this.redisClient.set(key, JSON.stringify(value), 'EX', expiresIn);
  }

  async invalidatePrefix(prefix: string): Promise<void> {
    const stream = this.redisClient.scanStream({ match: prefix, count: 100 });

    const keys: string[] = [];

    await new Promise<void>((resolve, reject) => {
      stream.on('data', (found: string[]) => keys.push(...found));
      stream.on('end', resolve);
      stream.on('error', reject);
    });

    if (keys.length > 0) {
      const pipeline = this.redisClient.pipeline();

      keys.forEach((key) => pipeline.del(key));

      await pipeline.exec();
    }
  }
}
