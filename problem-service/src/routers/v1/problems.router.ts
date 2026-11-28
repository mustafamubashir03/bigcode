import express from 'express';
import { validateQueryParams, validateRequestBody } from '../../validators';
import {
    createProblemSchema,
    findByDifficultySchema,
    searchProblemsSchema,
    updateProblemSchema
} from '../../validators/problem.validator';
import { createProblemController } from '../../controllers/problem.controller';
import { ProblemRepository } from '../../repositories/problem.repository';
import { ProblemService } from '../../services/problems.service';

const problemRouter = express.Router();

const problemRepository = new ProblemRepository();
const problemService = new ProblemService(problemRepository);
const problemController = createProblemController(problemService);

problemRouter.post('/', validateRequestBody(createProblemSchema), problemController.createProblem);
problemRouter.get('/health', (req, res) => {
    res.status(200).send('OK');
});
problemRouter.get('/difficulty', validateQueryParams(findByDifficultySchema), problemController.findDifficulty);
problemRouter.get('/search', validateQueryParams(searchProblemsSchema), problemController.searchProblems);
problemRouter.get('/', problemController.getAllProblems);
problemRouter.put('/:id', validateRequestBody(updateProblemSchema), problemController.updateProblem);
problemRouter.delete('/:id', problemController.deleteProblem);
problemRouter.get('/:id', problemController.getProblemById);

export default problemRouter;
