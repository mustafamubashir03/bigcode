import { IProblem, Problem } from "../models/problem.model";

export interface IProblemRepository {
    createProblem(problem: Partial<IProblem>): Promise<IProblem>;
    getProblemById(id: string): Promise<IProblem | null>;
    getAllProblems(): Promise<{ problems: IProblem[], count: number }>;
    updateProblem(id: string, updateData: Partial<IProblem>): Promise<IProblem | null>
    deleteProblem(id: string): Promise<boolean>;
    findDifficulty(difficulty: "easy" | "hard" | "medium"): Promise<IProblem[]>
    searchProblems(query: string): Promise<IProblem[]>
}


export class ProblemRepository implements IProblemRepository {
    async createProblem(problem: Partial<IProblem>): Promise<IProblem> {
        const newProblem = new Problem(problem)
        return await newProblem.save()
    }
    async getProblemById(id: string): Promise<IProblem | null> {
        return await Problem.findById(id)

    }
    async getAllProblems(): Promise<{ problems: IProblem[], count: number }> {
        const problems = await Problem.find().sort({ createdAt: -1 })
        const count = await Problem.countDocuments()
        return { problems, count }

    }
    async updateProblem(id: string, updateData: Partial<IProblem>): Promise<IProblem | null> {
        return await Problem.findByIdAndUpdate(id, updateData, { new: true })
    }
    async deleteProblem(id: string): Promise<boolean> {
        const result = await Problem.findByIdAndDelete(id)
        return result !== null
    }
    async findDifficulty(difficulty: "easy" | "hard" | "medium"): Promise<IProblem[]> {
        return await Problem.find({ difficulty })
    }
    async searchProblems(query: string): Promise<IProblem[]> {
        const regex = new RegExp(query, "i");
        return await Problem.find({ $or: [{ title: regex }, { description: regex }] }).sort({ createdAt: -1 })

    }



}