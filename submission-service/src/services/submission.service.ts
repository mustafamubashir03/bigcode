import { getProblemById } from "../api/problem.api";
import logger from "../config/logger.config";
import { ISubmission, SubmissionStatus } from "../models/submission.model";
import { addSubmissionToQueue } from "../producers/submission.producer";
import { ISubmissionRepository } from "../repositories/submission.repository";
import { BadRequestError } from "../utils/errors/app.error";

export interface ISubmissionService {
    create(submissionData: Partial<ISubmission>): Promise<ISubmission>;
    findById(id: string): Promise<ISubmission | null>
    findByProblemId(id: string): Promise<ISubmission[]>
    deleteById(id: string): Promise<boolean>
    updateStatus(id: string, status: SubmissionStatus): Promise<ISubmission | null>
}

export class SubmissionService implements ISubmissionService {
    constructor(private readonly submissionRepository: ISubmissionRepository) {
        this.submissionRepository = submissionRepository
    }
    async create(submissionData: Partial<ISubmission>): Promise<ISubmission> {

        //call the problemService to get the problem and check if it exists
        if (!submissionData.problemId) {
            throw new BadRequestError("Problem ID is required")
        }
        const problem = await getProblemById(submissionData.problemId)
        if (!problem) {
            throw new BadRequestError("Problem not found")
        }

        //add submission payload to db
        const submission = await this.submissionRepository.create(submissionData)
        //submission to redis queue
        const jobId = await addSubmissionToQueue({
            submissionId: submission._id.toString(),
            problem,
            code: submission.code,
            language: submission.language


        })
        logger.info(`Submission job added `, jobId)
        return submission
    }
    async findById(id: string): Promise<ISubmission | null> {
        const result = await this.submissionRepository.findById(id)
        if (!result) {
            throw new Error("Submission not found")
        }
        return result
    }
    async findByProblemId(id: string): Promise<ISubmission[]> {
        const result = await this.submissionRepository.findByProblemId(id)
        if (!result) {
            throw new Error("Submission not found")
        }
        return result
    }
    async deleteById(id: string): Promise<boolean> {
        const result = await this.submissionRepository.deleteById(id)
        if (!result) {
            throw new Error("Submission not found")
        }
        return result
    }
    async updateStatus(id: string, status: SubmissionStatus): Promise<ISubmission | null> {
        const result = await this.submissionRepository.updateStatus(id, status)
        return result
    }

}