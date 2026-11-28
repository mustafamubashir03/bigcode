import express from 'express';
import pingRouter from './ping.router';
import problemRouter from './problems.router';

const v1Router = express.Router();



v1Router.use('/ping', pingRouter);
v1Router.use('/problem', problemRouter)

export default v1Router;