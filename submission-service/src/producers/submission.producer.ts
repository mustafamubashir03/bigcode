import { IProblemDetails } from "../api/problem.api";
import logger from "../config/logger.config";
import { Language } from "../models/submission.model";
import { submissionQueue } from "../queues/submission.queue";

export interface ISubmissionJob {
    submissionId: string;
    problem: IProblemDetails;
    code: string;
    language: Language;
}


export async function addSubmissionToQueue(data: ISubmissionJob): Promise<string | null> {
    try {
        const job = await submissionQueue.add("evaluate-submission", data)
        logger.info(`Submission job added : ${job}`)
        return job.id || null

    } catch (error) {
        logger.error(`Failed to add submission job: ${error}`)
        return null

    }
}