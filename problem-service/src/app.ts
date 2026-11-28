import express from 'express';
import v1Router from './routers/v1/index.router';
import v2Router from './routers/v2/index.router';
import { attachCorrelationIdMiddleware } from './middlewares/correlation.middleware';
import { appErrorHandler, genericErrorHandler } from './middlewares/error.middleware';

const app = express();

app.use(express.json());

/**
 * Registering all the routers and their corresponding routes with our app server object.
 */
app.use(attachCorrelationIdMiddleware);
app.use('/api/v1', v1Router);
app.use('/api/v2', v2Router);

app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

/**
 * Error handling middleware (must be registered last).
 */
app.use(appErrorHandler);
app.use(genericErrorHandler);

export default app;
