"use client";

import { useCallback, useState } from "react";
import { useDropzone, FileRejection } from "react-dropzone";
import { UploadCloud } from "lucide-react";

type FileUploadProps = {
  label: string;
  description: string;
  accept: Record<string, string[]>;
  multiple?: boolean;
  maxSizeMB?: number;
  onFiles: (files: File[]) => void;
};

const formatAcceptedTypes = (accept: Record<string, string[]>) =>
  Object.keys(accept)
    .map((type) => {
      if (type === "application/pdf") return "PDF";
      if (type.startsWith("image/")) return "Image";
      if (type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") return "DOCX";
      if (type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet") return "XLSX";
      return type;
    })
    .join(" • ");

const getRejectionMessage = (rejection: FileRejection, maxSizeMB: number) => {
  const messages: string[] = [];

  rejection.errors.forEach((error) => {
    if (error.code === "file-too-large") {
      messages.push(`File is too large. Maximum size is ${maxSizeMB} MB.`);
    } else if (error.code === "file-invalid-type") {
      messages.push("Unsupported file type. Please upload a valid file.");
    } else if (error.code === "too-many-files") {
      messages.push("Too many files. Please upload fewer files.");
    } else {
      messages.push(error.message);
    }
  });

  return messages.join(" ");
};

export default function FileUpload({
  label,
  description,
  accept,
  multiple = false,
  maxSizeMB = 25,
  onFiles,
}: FileUploadProps) {
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    (acceptedFiles: File[], fileRejections: FileRejection[]) => {
      if (fileRejections.length > 0) {
        setError(getRejectionMessage(fileRejections[0], maxSizeMB));
        return;
      }

      setError(null);
      onFiles(acceptedFiles);
    },
    [maxSizeMB, onFiles],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept,
    multiple,
    maxSize: maxSizeMB * 1024 * 1024,
    onDrop,
  });

  return (
    <div className="space-y-3">
      <div className="card">
        <div
          {...getRootProps()}
          tabIndex={0}
          role="button"
          aria-pressed={isDragActive}
          aria-describedby={`${label}-desc`}
          className={`cursor-pointer rounded-md p-3 transition-all duration-150 ${isDragActive ? "border-blue-600 bg-blue-50" : ""}`}
        >
          <input {...getInputProps()} aria-label={label} />
          <UploadCloud className="mx-auto h-10 w-10 text-blue-600" aria-hidden="true" />
          <h2 className="mt-2 text-lg font-semibold text-slate-900 dark:text-slate-100">{label}</h2>
          <p id={`${label}-desc`} className="mt-1 text-sm text-slate-500 dark:text-slate-400">{description}</p>
          <p className="mt-2 text-sm font-medium text-blue-600">{formatAcceptedTypes(accept)}</p>

          <div className="mt-2 text-sm text-slate-600 dark:text-slate-400">Maximum file size: {maxSizeMB} MB</div>
        </div>

        {/* Selected files */}
        <div className="mt-3 px-2">
          <div className="flex items-center justify-between">
            <div className="text-sm text-slate-600 dark:text-slate-400">Click or drag files here. Press Enter to open file picker.</div>
            <div className="text-xs text-slate-600 dark:text-slate-300">{multiple ? "Multiple" : "Single"}</div>
          </div>
        </div>
      </div>

      {error && (
        <div className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-600 dark:bg-red-950 dark:text-red-300" role="alert">
          {error}
        </div>
      )}
    </div>
  );
}
