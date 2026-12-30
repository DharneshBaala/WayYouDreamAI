import { Router } from 'express';
import { healthRouter } from './health.routes.js';
import { authRouter } from './auth.routes.js';
import { tripsRouter } from './trips.routes.js';
import { aiRouter } from './ai.routes.js';
import { placesRouter } from './places.routes.js';
import { shareRouter } from './share.routes.js';

export const apiRouter = Router();

apiRouter.use('/health', healthRouter);
apiRouter.use('/auth', authRouter);
apiRouter.use('/trips', tripsRouter);
apiRouter.use('/ai', aiRouter);
apiRouter.use('/places', placesRouter);
apiRouter.use('/shared', shareRouter);
