import type { Context } from 'hono';
import { getConnInfo } from 'hono/cloudflare-workers';

export class ClientService {
  getIpAddress = (c: Context): string => {
    try {
      const connInfo = getConnInfo(c);
      return (
        connInfo?.remote?.address ||
        c.req.header('cf-connecting-ip') ||
        c.req.header('x-real-ip') ||
        c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
        ''
      );
    } catch {
      return (
        c.req.header('cf-connecting-ip') ||
        c.req.header('x-real-ip') ||
        c.req.header('x-forwarded-for')?.split(',')[0]?.trim() ||
        ''
      );
    }
  };

  getUserAgent = (c: Context): string => {
    return c.req.header('user-agent') ?? '';
  };

  getClientInfo = (c: Context) => {
    return {
      ip: this.getIpAddress(c),
      userAgent: this.getUserAgent(c),
    };
  };
}
