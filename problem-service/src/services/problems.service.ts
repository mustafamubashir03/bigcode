import { IProblem } from "../models/problem.model";
import { IProblemRepository } from "../repositories/problem.repository";
import { NotFoundError } from "../utils/errors/app.error";
import { sanitizeMarkdown } from "../utils/helpers/markdown-sanitizer";
import { CreateProblemDTO, UpdateProblemDTO } from "../validators/problem.validator";

export interface IProblemService {
    createProblem(problem: Partial<IProblem>): Promise<IProblem>;
    getProblemById(id: string): Promise<IProblem | null>;
    getAllProblems(): Promise<{ problems: IProblem[], count: number }>;
    updateProblem(id: string, updateData: Partial<IProblem>): Promise<IProblem | null>
    deleteProblem(id: string): Promise<boolean>;
    findDifficulty(difficulty: "easy" | "hard" | "medium"): Promise<IProblem[]>
    searchProblems(query: string): Promise<IProblem[]>
}


export class ProblemService implements IProblemService {
    private problemRepository: IProblemRepository
    constructor(problemRepository: IProblemRepository) {
        this.problemRepository = problemRepository

    }
    async createProblem(problem: CreateProblemDTO): Promise<IProblem> {
        const sanitizedPayload = {
            ...problem,
            description: await sanitizeMarkdown(problem.description),
            editorial: problem.editorial && await sanitizeMarkdown(problem.editorial)
        }
        return await this.problemRepository.createProblem(sanitizedPayload)
    }
    async getProblemById(id: string): Promise<IProblem | null> {
        const problem = await this.problemRepository.getProblemById(id)
        if (!problem) {
            throw new NotFoundError("Problem not found")
        }
        return problem
    }
    async getAllProblems(): Promise<{ problems: IProblem[]; count: number; }> {
        return await this.problemRepository.getAllProblems()
    }
    async updateProblem(id: string, updateData: UpdateProblemDTO): Promise<IProblem | null> {
        const sanitizedPayload: Partial<IProblem> = {
            ...updateData
        }
        if (updateData.description) {
            sanitizedPayload.description = await sanitizeMarkdown(updateData.description)
        }
        if (updateData.editorial) {
            sanitizedPayload.editorial = await sanitizeMarkdown(updateData.editorial)
        }

        return await this.problemRepository.updateProblem(id, sanitizedPayload)

    }
    async deleteProblem(id: string): Promise<boolean> {
        return await this.problemRepository.deleteProblem(id)
    }
    async findDifficulty(difficulty: "easy" | "hard" | "medium"): Promise<IProblem[]> {
        return await this.problemRepository.findDifficulty(difficulty)
    }
    async searchProblems(query: string): Promise<IProblem[]> {
        return await this.problemRepository.searchProblems(query)
    }
}