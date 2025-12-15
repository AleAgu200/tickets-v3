"use client";

import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { addComment } from "@/app/actions/comments";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { FileUploader, uploadFileToS3 } from "@/components/file-uploader";
import { AudioRecorder } from "@/components/audio-recorder";
import { Paperclip, X, File as FileIcon, Loader2, Play } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";

export function TicketChat({ 
    ticketId, 
    comments, 
    currentUserEmail,
    editCode 
}: { 
    ticketId: number, 
    comments: any[], 
    currentUserEmail?: string,
    editCode?: string 
}) {
    const [content, setContent] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
    
    // Helper to focus input
    const textareaRef = useRef<HTMLTextAreaElement>(null);

    const handleSubmit = async () => {
        if (!content.trim() && selectedFiles.length === 0) return;
        setSubmitting(true);
        try {
            // 1. Upload files first
            const uploadedKeys: string[] = [];
            for (const file of selectedFiles) {
                try {
                    const uploaded = await uploadFileToS3(file, "COMMENT");
                    if (uploaded && uploaded.key) {
                        uploadedKeys.push(uploaded.key);
                    }
                } catch (err) {
                    console.error(err);
                    alert(`Error al subir archivo: ${file.name}`);
                    setSubmitting(false);
                    return;
                }
            }

            // 2. Add Comment
            const res = await addComment({ 
                ticketId, 
                content: content || "(Adjunto enviado)", 
                editCode,
                attachments: uploadedKeys 
            });
            
            if (res.success) {
                setContent("");
                setSelectedFiles([]);
            } else {
                alert("Error al enviar mensaje");
            }
        } catch (e) {
            console.error(e);
        } finally {
            setSubmitting(false);
        }
    };
    
    const removeFile = (index: number) => {
        setSelectedFiles(prev => prev.filter((_, i) => i !== index));
    };

    return (
        <Card className="h-[600px] flex flex-col">
            <CardHeader>
                <CardTitle>Actividad del Ticket</CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col gap-4">
                <ScrollArea className="flex-1 pr-4">
                    <div className="space-y-4">
                        {comments.length === 0 && (
                            <p className="text-center text-gray-500 py-4">No hay mensajes aún.</p>
                        )}
                        {comments.map((comment) => {
                             const isMe = comment.user?.email === currentUserEmail || (!comment.userId && !currentUserEmail); 
                             
                            return (
                                <div key={comment.id} className={`flex gap-3 ${isMe ? "flex-row-reverse" : "flex-row"}`}>
                                    <Avatar className="h-8 w-8">
                                        <AvatarFallback>
                                            {comment.userId ? "S" : "G"} 
                                        </AvatarFallback>
                                    </Avatar>
                                    <div className={`p-3 rounded-lg max-w-[80%] text-sm space-y-2 ${
                                        isMe ? "bg-primary text-primary-foreground" : "bg-muted"
                                    }`}>
                                        {comment.content && <p className="whitespace-pre-wrap">{comment.content}</p>}
                                        
                                        {/* Attachments in comment */}
                                        {comment.attachments && comment.attachments.length > 0 && (
                                            <div className="flex flex-col gap-1 mt-2">
                                                {comment.attachments.map((file: any) => (
                                                    <a 
                                                        key={file.id} 
                                                        href={`/api/files/${file.id}`} 
                                                        target="_blank" 
                                                        rel="noopener noreferrer"
                                                        className={`flex items-center gap-2 p-2 rounded text-xs ${
                                                            isMe ? "bg-primary-foreground/10 hover:bg-primary-foreground/20" : "bg-background/50 hover:bg-background/80"
                                                        }`}
                                                    >
                                                        {file.mimeType.startsWith('audio/') ? (
                                                            <>
                                                                <Play className="w-3 h-3" />
                                                                <span>Audio Clip ({Math.round(file.size/1024)} KB)</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <FileIcon className="w-3 h-3" />
                                                                <span className="truncate max-w-[150px]">{file.name}</span>
                                                            </>
                                                        )}
                                                    </a>
                                                ))}
                                            </div>
                                        )}

                                        <span className="text-xs opacity-70 block mt-1" suppressHydrationWarning>
                                            {new Date(comment.createdAt).toLocaleString()}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </ScrollArea>
                
                {/* File Preview Area */}
                {selectedFiles.length > 0 && (
                    <div className="flex flex-wrap gap-2 px-2 pb-2">
                        {selectedFiles.map((file, i) => (
                            <div key={i} className="flex items-center gap-1 bg-muted p-1 px-2 rounded-full text-xs">
                                <span className="max-w-[100px] truncate">{file.name}</span>
                                <button onClick={() => removeFile(i)} className="text-muted-foreground hover:text-foreground">
                                    <X className="w-3 h-3" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                <div className="pt-4 border-t flex gap-2 items-end">
                    {/* File Attachment Button */}
                    <div className="flex gap-1">
                        <Popover>
                            <PopoverTrigger asChild>
                                <Button variant="ghost" size="icon" title="Adjuntar archivo">
                                    <Paperclip className="w-4 h-4" />
                                </Button>
                            </PopoverTrigger>
                            <PopoverContent className="w-80 p-0" align="start">
                                <div className="p-4">
                                    <h4 className="font-medium mb-2 text-sm">Adjuntar archivo</h4>
                                    <FileUploader 
                                        context="COMMENT" 
                                        mode="manual" 
                                        onFileSelect={(f) => {
                                            setSelectedFiles(prev => [...prev, f]);
                                            // Close popover logic would go here ideally
                                        }} 
                                    />
                                </div>
                            </PopoverContent>
                        </Popover>

                        <AudioRecorder 
                            onRecordingComplete={(file) => setSelectedFiles(prev => [...prev, file])}
                        />
                    </div>

                    <Textarea 
                        ref={textareaRef}
                        placeholder="Escribe tu mensaje..." 
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        className="resize-none min-h-[40px] max-h-[120px]"
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSubmit();
                            }
                        }}
                    />
                    <Button onClick={handleSubmit} disabled={submitting} className="h-auto px-4">
                        {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : "Enviar"}
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
}
