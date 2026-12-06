"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { prepareUploadAction, finalizeUploadAction } from "@/app/admin/_actions/bookings";

export function DeliverableUploader({
  bookingId,
  maxBytes,
}: {
  bookingId: string;
  maxBytes: number;
}) {
  const router = useRouter();
  const [kind, setKind] = useState<"RECORDING" | "REPORT_PDF" | "OTHER">("REPORT_PDF");
  const [file, setFile] = useState<File | null>(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");

  async function upload() {
    if (!file) return setError("Choose a file");
    if (file.size > maxBytes) return setError("File exceeds the 25 MB limit");
    try {
      const target = await prepareUploadAction({
        bookingId,
        kind,
        fileName: file.name,
        mimeType: file.type || "application/octet-stream",
        sizeBytes: file.size,
      });
      if (target.uploadUrl) {
        await new Promise<void>((resolve, reject) => {
          const xhr = new XMLHttpRequest();
          xhr.upload.onprogress = (event) => {
            if (event.lengthComputable) setProgress(Math.round((event.loaded / event.total) * 100));
          };
          xhr.onload = () =>
            xhr.status >= 200 && xhr.status < 300
              ? resolve()
              : reject(new Error(`Upload failed (${xhr.status})`));
          xhr.onerror = () => reject(new Error("Upload failed"));
          xhr.open("PUT", target.uploadUrl as string);
          xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
          xhr.send(file);
        });
        await finalizeUploadAction({
          bookingId,
          key: target.key,
          kind,
          fileName: file.name,
          mimeType: file.type || "application/octet-stream",
        });
      } else {
        const form = new FormData();
        form.set("bookingId", bookingId);
        form.set("kind", kind);
        form.set("file", file);
        const response = await fetch("/api/admin/deliverables", { method: "POST", body: form });
        if (!response.ok) throw new Error(await response.text());
      }
      router.refresh();
      setError("");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Upload failed");
    }
  }

  return (
    <div className="mt-4 space-y-3">
      <select
        value={kind}
        onChange={(event) => setKind(event.target.value as typeof kind)}
        className="h-10 rounded border px-3"
      >
        <option value="RECORDING">Recording</option>
        <option value="REPORT_PDF">Report PDF</option>
        <option value="OTHER">Other</option>
      </select>
      <input type="file" onChange={(event) => setFile(event.target.files?.[0] ?? null)} />
      <progress value={progress} max={100} className="block w-full" />
      {error ? (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      ) : null}
      <button
        type="button"
        onClick={upload}
        className="rounded bg-primary px-4 py-2 text-primary-foreground"
      >
        Upload
      </button>
    </div>
  );
}
