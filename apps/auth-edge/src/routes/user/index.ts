import { Hono } from 'hono';

import type { HonoContext } from '@/types';

const userRouter = new Hono<HonoContext>();

userRouter.route('/', userRouter);

export default userRouter;
