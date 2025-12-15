"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { ticketSchema } from "@/lib/validations";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { createTicket } from "@/app/actions/tickets";
import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FileUploader, uploadFileToS3 } from "@/components/file-uploader";
import { X, File as FileIcon, Loader2 } from "lucide-react";

export function TicketForm() {
  const { data: session } = authClient.useSession();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successId, setSuccessId] = useState<number | null>(null);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const form = useForm<z.infer<typeof ticketSchema>>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      subject: "",
      description: "",
      priority: "MEDIUM",
      email: session?.user?.email || "",
      phone: "",
      name: session?.user?.name || "",
      attachments: [],
    },
  });

  async function onSubmit(values: z.infer<typeof ticketSchema>) {
    setIsSubmitting(true);
    setSuccessId(null);
    try {
      // 1. Upload files first
      const uploadedKeys: string[] = [];
      
      for (const file of selectedFiles) {
          try {
              const uploaded = await uploadFileToS3(file, "TICKET");
              if (uploaded && uploaded.key) {
                  uploadedKeys.push(uploaded.key);
              }
          } catch (err) {
              console.error("Failed to upload file:", file.name, err);
              alert(`Error al subir archivo ${file.name}: ${err instanceof Error ? err.message : 'Error desconocido'}`);
              setIsSubmitting(false);
              return; // Stop submission on upload error
          }
      }

      // 2. Submit ticket with keys
      const res = await createTicket({
        ...values,
        attachments: uploadedKeys,
      });
      
      if (res.success && res.ticket) {
        setSuccessId(res.ticket.id);
        form.reset();
        setSelectedFiles([]);
      } else {
        console.error(res.error);
        alert("Error creating ticket. Please check the fields.");
      }
    } catch (e) {
      console.error(e);
      alert("Unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  }
  
  const removeFile = (index: number) => {
    setSelectedFiles(prev => prev.filter((_, i) => i !== index));
  };

  if (successId) {
    return (
      <Card className="w-full max-w-lg mx-auto mt-10">
        <CardHeader>
          <CardTitle className="text-green-600">¡Ticket Creado!</CardTitle>
        </CardHeader>
        <CardContent>
          <p>Tu ticket #{successId} ha sido creado exitosamente.</p>
          <p className="mt-2 text-sm text-gray-500">
            Hemos enviado un correo de confirmación a la dirección proporcionada.
          </p>
          <Button
            className="mt-4"
            variant="outline"
            onClick={() => setSuccessId(null)}
          >
            Crear Otro Ticket
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg mx-auto mt-10">
      <CardHeader>
        <CardTitle>Crear Nuevo Ticket</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {!session && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Correo Electrónico</FormLabel>
                      <FormControl>
                        <Input placeholder="tu@ejemplo.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nombre (Opcional)</FormLabel>
                      <FormControl>
                        <Input placeholder="Juan Pérez" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Teléfono (Opcional)</FormLabel>
                      <FormControl>
                        <Input placeholder="+1234567890" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            )}

            <FormField
              control={form.control}
              name="subject"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Asunto</FormLabel>
                  <FormControl>
                    <Input placeholder="Resumen del problema..." {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="priority"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prioridad</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar prioridad" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="LOW">Baja</SelectItem>
                      <SelectItem value="MEDIUM">Media</SelectItem>
                      <SelectItem value="HIGH">Alta</SelectItem>
                      <SelectItem value="URGENT">Urgente</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Descripción</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Describe el problema en detalle..."
                      className="resize-none h-32"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* File Upload Section */}
            <div className="space-y-4">
                <FormLabel>Adjuntos (Opcional)</FormLabel>
                <FileUploader
                    context="TICKET"
                    mode="manual"
                    onFileSelect={(file) => {
                        setSelectedFiles(prev => [...prev, file]);
                    }}
                />
                
                {selectedFiles.length > 0 && (
                    <div className="space-y-2">
                        {selectedFiles.map((file, index) => (
                            <div key={`${file.name}-${index}`} className="flex items-center justify-between p-2 border rounded bg-muted/20">
                                <div className="flex items-center space-x-2 overflow-hidden">
                                    <FileIcon className="w-4 h-4 text-muted-foreground" />
                                    <span className="text-sm truncate max-w-[200px]">{file.name}</span>
                                    <span className="text-xs text-muted-foreground">({(file.size/1024).toFixed(1)} KB)</span>
                                </div>
                                <Button
                                    type="button"
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => removeFile(index)}
                                >
                                    <X className="w-4 h-4" />
                                </Button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Enviando y subiendo archivos...
                  </>
              ) : "Enviar Ticket"}
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
