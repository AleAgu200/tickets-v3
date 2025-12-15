"use client";

import { useState, useRef } from "react";
import { Upload, X, File as FileIcon, Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { saveFileMetadata } from "@/app/actions/files";

interface FileUploaderProps {
  context: "TICKET" | "COMMENT" | "KB" | "AVATAR";
  contextId?: string | number;
  onUploadComplete?: (file: any) => void;
  onFileSelect?: (file: File) => void;
  className?: string;
  accept?: string;
  maxSize?: number;
  mode?: "auto" | "manual";
}

export function FileUploader({
  context,
  contextId,
  onUploadComplete,
  onFileSelect,
  className,
  accept = "*/*",
  maxSize = 10 * 1024 * 1024,
  mode = "auto",
}: FileUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const validateAndSetFile = (file: File) => {
    setError(null);
    if (file.size > maxSize) {
      setError(`File size exceeds limit (${Math.round(maxSize / 1024 / 1024)}MB)`);
      return;
    }
    
    if (mode === "manual") {
        onFileSelect?.(file);
        // In manual mode, we don't necessarily keep local state if parent handles it, 
        // but for this component's preview, we might. 
        // Actually, if manual, we usually just pass it up and clear or let parent handle display.
        // Let's clear internal state so user can select another if needed, 
        // OR if this component is meant to show the single selected file:
        // User asked for "capture when you click the x the file should be deleted",
        // implying the list is managed by parent or this component manages one file.
        // Let's assume this component manages ONE file at a time.
        setFile(file);
    } else {
        setFile(file);
    }
  };

  const uploadFile = async () => {
    if (!file) return;

    setUploading(true);
    setError(null);

    try {
      const res = await fetch("/api/files/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          filename: file.name,
          contentType: file.type,
          size: file.size,
          context,
          contextId,
        }),
      });

      if (!res.ok) {
        throw new Error("Failed to get upload URL");
      }

      const { url, key } = await res.json();

      const uploadRes = await fetch(url, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
      });

      if (!uploadRes.ok) {
        if (uploadRes.status === 404) {
             throw new Error("Storage bucket not found. Please contact admin.");
        }
        throw new Error("Upload failed");
      }

      let savedFile = null;
      if (contextId) {
        const metadataRes = await saveFileMetadata({
          key,
          name: file.name,
          size: file.size,
          mimeType: file.type,
          context,
          contextId,
        });
        if (metadataRes.success) {
            savedFile = metadataRes.file;
        }
      } else {
        savedFile = {
            key,
            name: file.name,
            size: file.size,
            mimeType: file.type,
            bucket: "tickets"
        };
      }

      onUploadComplete?.(savedFile);
      setFile(null); 
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong");
    } finally {
      setUploading(false);
    }
  };
  
  // Helper for manual mode external trigger (not used in current flow but good utility)
  // For manual mode, the UI here is just selection.

  if (mode === "manual") {
      // In manual mode, if we have a file, we might want to show it?
      // Or does the parent show it?
      // The user said: "in the capture when you click the x the file should be deleted"
      // This implies the list/preview is visible.
      // If `onFileSelect` is used, parent likely adds it to a list.
      // So this component should probably just be the "Click to upload" box
      // and reset immediately after selection so user can add more?
      // "so the upload should be done when you submit the ticket not submitting one by one"
      // This implies multiple files.
      
      // Pattern: This component is JUST the dropzone. Parent handles the list.
      // So if mode is manual, we don't show the file preview HERE after selection.
      // We just pass it up and clear.
      
      if (file) {
          // If we have a file in manual mode, it means we just selected it.
          // We passed it up in validateAndSetFile.
          // We should clear it immediately to allow next selection?
          // Or wait?
          // Let's clear it in a useEffect or just not set it in state if manual?
          // Better: setFile(null) at end of validateAndSetFile if manual.
      }
  }

  return (
    <div className={cn("w-full", className)}>
      {(!file || mode === "manual") && (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "border-2 border-dashed rounded-lg p-6 flex flex-col items-center justify-center cursor-pointer transition-colors",
            isDragging ? "border-primary bg-primary/5" : "border-muted-foreground/25 hover:border-primary/50",
            error ? "border-destructive/50" : ""
          )}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            onChange={handleFileSelect}
            accept={accept}
          />
          <Upload className="w-8 h-8 text-muted-foreground mb-2" />
          <p className="text-sm text-muted-foreground text-center">
            <span className="font-semibold text-primary">Click to upload</span> or drag and drop
          </p>
          <p className="text-xs text-muted-foreground mt-1">
            Max size: {Math.round(maxSize / 1024 / 1024)}MB
          </p>
        </div>
      )}

      {file && mode === "auto" && (
        <div className="border rounded-lg p-4 bg-card">
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center space-x-3 overflow-hidden">
              <div className="bg-primary/10 p-2 rounded">
                <FileIcon className="w-4 h-4 text-primary" />
              </div>
              <div className="truncate">
                <p className="text-sm font-medium truncate max-w-[200px]">{file.name}</p>
                <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(1)} KB</p>
              </div>
            </div>
            {!uploading && (
              <Button variant="ghost" size="icon" onClick={() => setFile(null)}>
                <X className="w-4 h-4" />
              </Button>
            )}
          </div>

          {uploading ? (
            <div className="space-y-2">
               <div className="flex items-center text-xs text-muted-foreground">
                 <Loader2 className="w-3 h-3 animate-spin mr-2" />
                 Uploading...
               </div>
               <div className="h-1 w-full bg-secondary rounded-full overflow-hidden">
                 <div className="h-full bg-primary w-full animate-pulse" />
               </div>
            </div>
          ) : (
             <Button size="sm" onClick={uploadFile} className="w-full mt-2">
               Upload File
             </Button>
          )}
        </div>
      )}

      {error && (
        <div className="flex items-center text-destructive text-sm mt-2">
          <AlertCircle className="w-4 h-4 mr-2" />
          {error}
        </div>
      )}
    </div>
  );
}

// Utility to upload a file manually from parent
export async function uploadFileToS3(file: File, context: string, contextId?: string | number) {
    // 1. Get Presigned URL
    const res = await fetch("/api/files/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            filename: file.name,
            contentType: file.type,
            size: file.size,
            context,
            contextId,
        }),
    });

    if (!res.ok) throw new Error("Failed to get upload URL");
    const { url, key } = await res.json();

    // 2. Upload
    const uploadRes = await fetch(url, {
        method: "PUT",
        body: file,
        headers: { "Content-Type": file.type },
    });

    if (!uploadRes.ok) {
         if (uploadRes.status === 404) {
             throw new Error("Storage bucket not found. Please contact admin.");
        }
        throw new Error("Upload failed");
    }

    // 3. Metadata
    let savedFile = null;
    if (contextId) {
        const metadataRes = await saveFileMetadata({
            key,
            name: file.name,
            size: file.size,
            mimeType: file.type,
            context: context as any,
            contextId,
        });
        if (metadataRes.success) savedFile = metadataRes.file;
    } else {
         savedFile = {
            key,
            name: file.name,
            size: file.size,
            mimeType: file.type,
            bucket: "tickets"
        };
    }
    return savedFile;
}
