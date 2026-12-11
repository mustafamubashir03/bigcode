import mongoose, { Document, model } from "mongoose";
export enum SubmissionStatus {
    PENDING = "PENDING",
    COMPILING = "COMPILING",
    PROCESSING = "PROCESSING",
    COMPLETED = "COMPLETED",
    FAILED = "FAILED"
}

export enum Language {
    CPP = "cpp",
    PYTHON = "python",
}



export interface ISubmission extends Document {
    problemId: string;
    code: string;
    language: Language;
    status: SubmissionStatus;
}

const submissionSchema = new mongoose.Schema<ISubmission>({
    problemId: {
        type: String,
        required: [true, "Problem Id required for the submission"]
    },
    code: {
        type: String,
        required: [true, "Code is required for evaluation"]
    },
    language: {
        type: String,
        required: true,
        enum: Object.values(Language)
    },
    status: {
        type: String,
        required: true,
        default: SubmissionStatus.PENDING,
        enum: Object.values(SubmissionStatus)
    }
}, {
    timestamps: true
})

submissionSchema.index({ status: 1, createdAt: -1 })


export const Submission = model<ISubmission>('Submission', submissionSchema)