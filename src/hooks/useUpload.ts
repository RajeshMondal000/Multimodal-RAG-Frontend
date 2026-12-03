
import { useState } from "react";

import {
    getJobProgress,
    uploadDocuments,
    type UploadResponse,
} from "../services/documentService";

import { getErrorMessage } from "../utils/apiError";

export interface UploadFailure {
    fileName: string;
    message: string;
}

export interface UploadBatchResult {
    successful: UploadResponse[];
    failed: UploadFailure[];
}

const POLL_INTERVAL_MS = 1000;
const MAX_PROCESSING_TIME_MS = 10 * 60 * 1000;

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

export function useUpload() {
    const [uploadProgress, setUploadProgress] = useState(0);
    const [processingProgress, setProcessingProgress] = useState(0);
    const [progress, setProgress] = useState(0);
    const [status, setStatus] = useState("");
    const [stage, setStage] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [uploading, setUploading] = useState(false);

    async function upload(
        files: File[]
    ): Promise<UploadBatchResult> {
        try {
            setUploading(true);
            setProgress(0);
            setUploadProgress(0);
            setProcessingProgress(0);
            setStatus("Uploading files...");
            setStage("uploading");
            setError(null);

            // Upload files and obtain an individual job ID for each.
            const uploaded = await uploadDocuments(
                files,
                (value) => {
                    setUploadProgress(value);
                    setProgress(Math.round(value * 0.2));
                    setStatus("Uploading files...");
                    setStage("uploading");
                }
            );

            if (!uploaded.length) {
                throw new Error("No upload results were returned.");
            }

            const progressByJob = uploaded.map(() => 0);

            // Poll ALL jobs instead of only result[0].jobId.
            const outcomes = await Promise.all(
                uploaded.map(async (item, index) => {
                    const deadline =
                        Date.now() + MAX_PROCESSING_TIME_MS;

                    let lastStatusError = "";

                    while (Date.now() < deadline) {
                        try {
                            const job = await getJobProgress(item.jobId);
                            lastStatusError = "";

                            const jobProgress = Math.max(
                                0,
                                Math.min(100, job.progress ?? 0)
                            );

                            progressByJob[index] = jobProgress;

                            const averageProgress =
                                progressByJob.reduce(
                                    (sum, value) => sum + value,
                                    0
                                ) / uploaded.length;

                            setProcessingProgress(
                                Math.round(averageProgress)
                            );

                            setProgress(
                                20 + Math.round(averageProgress * 0.8)
                            );

                            setStatus(
                                uploaded.length > 1
                                    ? `${item.fileName}: ${job.message}`
                                    : job.message
                            );

                            setStage(job.stage);

                            if (job.stage === "complete") {
                                return {
                                    ok: true as const,
                                    item,
                                };
                            }

                            if (job.stage === "failed") {
                                return {
                                    ok: false as const,
                                    failure: {
                                        fileName: item.fileName,
                                        message:
                                            job.message ||
                                            "Document processing failed.",
                                    },
                                };
                            }

                        } catch (pollError) {
                            // A temporarily missing KV job read should
                            // not immediately mark the upload as failed.
                            lastStatusError = getErrorMessage(
                                pollError,
                                "Unable to read job status."
                            );
                        }

                        await sleep(POLL_INTERVAL_MS);
                    }

                    return {
                        ok: false as const,
                        failure: {
                            fileName: item.fileName,
                            message: lastStatusError
                                ? `Timed out waiting for processing. Last status error: ${lastStatusError}`
                                : "Document processing timed out.",
                        },
                    };
                })
            );

            const successful = outcomes.flatMap((outcome) =>
                outcome.ok ? [outcome.item] : []
            );

            const failed = outcomes.flatMap((outcome) =>
                outcome.ok ? [] : [outcome.failure]
            );

            setProgress(100);
            setStage(failed.length ? "failed" : "complete");

            setStatus(
                failed.length
                    ? "Some documents could not be processed."
                    : "All documents are ready."
            );

            if (failed.length) {
                setError(
                    failed
                        .map(
                            (item) =>
                                `${item.fileName}: ${item.message}`
                        )
                        .join("\n")
                );
            }

            return {
                successful,
                failed,
            };

        } catch (err) {
            setError(
                getErrorMessage(err, "Upload failed.")
            );

            throw err;

        } finally {
            setUploading(false);
        }
    }

    return {
        upload,
        uploading,
        progress,
        uploadProgress,
        processingProgress,
        status,
        stage,
        error,
    };
}
