import { Request, Response } from 'express';
import { Types } from 'mongoose';
import { IProblemService } from '../services/problems.service';
import { BadRequestError, NotFoundError } from '../utils/errors/app.error';

type Difficulty = 'easy' | 'medium' | 'hard';

export interface IProblemController {
    createProblem(req: Request, res: Response): Promise<void>;
    getProblemById(req: Request, res: Response): Promise<void>;
    getAllProblems(req: Request, res: Response): Promise<void>;
    updateProblem(req: Request, res: Response): Promise<void>;
    deleteProblem(req: Request, res: Response): Promise<void>;
    findDifficulty(req: Request, res: Response): Promise<void>;
    searchProblems(req: Request, res: Response): Promise<void>;
}

export class ProblemController implements IProblemController {
    private problemService: IProblemService;

    constructor(problemService: IProblemService) {
        this.problemService = problemService;

        // Express calls handlers without a receiver, so bind them to this instance.
        this.createProblem = this.createProblem.bind(this);
        this.getProblemById = this.getProblemById.bind(this);
        this.getAllProblems = this.getAllProblems.bind(this);
        this.updateProblem = this.updateProblem.bind(this);
        this.deleteProblem = this.deleteProblem.bind(this);
        this.findDifficulty = this.findDifficulty.bind(this);
        this.searchProblems = this.searchProblems.bind(this);
    }

    private validateId(id: string): void {
        if (!Types.ObjectId.isValid(id)) {
            throw new BadRequestError('Invalid problem id');
        }
    }

    async createProblem(req: Request, res: Response): Promise<void> {
        const problem = await this.problemService.createProblem(req.body);
        res.status(201).json({
            message: 'Problem created successfully',
            data: problem,
            success: true
        });
    }

    async updateProblem(req: Request, res: Response): Promise<void> {
        this.validateId(req.params.id);
        const problem = await this.problemService.updateProblem(req.params.id, req.body);
        if (!problem) {
            throw new NotFoundError('Problem not found');
        }
        res.status(200).json({
            message: 'Problem updated successfully',
            data: problem,
            success: true
        });
    }

    async getAllProblems(req: Request, res: Response): Promise<void> {
        const problems = await this.problemService.getAllProblems();
        res.status(200).json({
            message: 'Problems fetched successfully',
            data: problems,
            success: true
        });
    }

    async getProblemById(req: Request, res: Response): Promise<void> {
        this.validateId(req.params.id);
        const problem = await this.problemService.getProblemById(req.params.id);
        if (!problem) {
            throw new NotFoundError('Problem not found');
        }
        res.status(200).json({
            message: 'Problem fetched successfully',
            data: problem,
            success: true
        });
    }

    async deleteProblem(req: Request, res: Response): Promise<void> {
        this.validateId(req.params.id);
        const deleted = await this.problemService.deleteProblem(req.params.id);
        if (!deleted) {
            throw new NotFoundError('Problem not found');
        }
        res.status(200).json({
            message: 'Problem deleted successfully',
            data: deleted,
            success: true
        });
    }

    async findDifficulty(req: Request, res: Response): Promise<void> {
        const difficulty = req.query.difficulty as Difficulty;
        if (!difficulty) {
            throw new BadRequestError('difficulty query param is required');
        }
        const problems = await this.problemService.findDifficulty(difficulty);
        res.status(200).json({
            message: 'Difficulty fetched successfully',
            data: problems,
            success: true
        });
    }

    async searchProblems(req: Request, res: Response): Promise<void> {
        const query = req.query.q as string;
        if (!query) {
            throw new BadRequestError('q query param is required');
        }
        const problems = await this.problemService.searchProblems(query);
        res.status(200).json({
            message: 'Problems Searched successfully',
            data: problems,
            success: true
        });
    }
}
