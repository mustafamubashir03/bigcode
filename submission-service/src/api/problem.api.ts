import axios, { AxiosResponse } from "axios";
import { serverConfig } from "../config";
import { InternalServerError } from "../utils/errors/app.error";
import logger from "../config/logger.config";

export interface ITestCase {
    input: string;
    output: string;
}

export interface IProblemDetails extends Document {
    title: string;
    description: string;
    difficulty: 'easy' | 'medium' | 'hard';
    createdAt: Date;
    updatedAt: Date;
    editorial?: string;
    testCases: ITestCase[];
}


export async function getProblemById(problemId: string): Promise<IProblemDetails | null> {
    try {
        const response: AxiosResponse = await axios.get(`${serverConfig.PROBLEM_SERVICE}/problems/${problemId}`)
        if (response.data.success) {
            return response.data.data
        }
        throw new InternalServerError("Failed to get problem details")

    } catch (error) {
        logger.error("Failed to get problem details", error)
        return null

    }


}