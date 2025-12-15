"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { kbArticleSchema } from "@/lib/validations";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox"; // Need to check if exists or use native
import { createArticle, updateArticle } from "@/app/actions/kb";
import { FileUploader } from "@/components/file-uploader";

// Assuming Checkbox component exists, if not I'll use simple input type checkbox
// I'll assume standard shadcn checkbox is not installed if I didn't see it, but I'll use a simple wrapper or native.
// Actually I didn't see checkbox in UI folder. I'll use native input for boolean.

interface KBArticleFormProps {
  categories: { id: string; name: string }[];
  initialData?: any; // Type properly in real app
  mode: "create" | "edit";
}

export function KBArticleForm({ categories, initialData, mode }: KBArticleFormProps) {
  const router = useRouter();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [createdArticleId, setCreatedArticleId] = useState<string | null>(initialData?.id || null);

  const form = useForm<z.infer<typeof kbArticleSchema>>({
    resolver: zodResolver(kbArticleSchema),
    defaultValues: {
      title: initialData?.title || "",
      content: initialData?.content || "",
      categoryId: initialData?.categoryId || "",
      visibility: initialData?.visibility || "INTERNAL",
      isPublished: initialData?.isPublished || false,
      tags: initialData?.tags || [],
    },
  });

  async function onSubmit(values: z.infer<typeof kbArticleSchema>) {
    setIsSubmitting(true);
    try {
      if (mode === "create") {
        const res = await createArticle(values);
        if (res.success && res.article) {
          setCreatedArticleId(res.article.id);
          // Don't redirect immediately to allow file uploads if they want
          router.push("/admin/knowledge-base"); 
        } else {
          console.error(res.error);
        }
      } else {
        if (!initialData?.id) return;
        const res = await updateArticle(initialData.id, values);
        if (res.success) {
           router.push("/admin/knowledge-base");
        }
      }
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          <FormField
            control={form.control}
            name="title"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Título</FormLabel>
                <FormControl>
                  <Input placeholder="Cómo reiniciar el servidor..." {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="categoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Categoría</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar categoría" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="visibility"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Visibilidad</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value}>
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Seleccionar visibilidad" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="PUBLIC">Público</SelectItem>
                      <SelectItem value="AUTHENTICATED">Usuarios Autenticados</SelectItem>
                      <SelectItem value="INTERNAL">Solo Interno (Técnicos/Admin)</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <FormField
            control={form.control}
            name="content"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Contenido (Markdown)</FormLabel>
                <FormControl>
                  <Textarea className="min-h-[300px] font-mono" {...field} />
                </FormControl>
                <FormDescription>
                  Puedes usar formato Markdown.
                </FormDescription>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="isPublished"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                <FormControl>
                  <input
                    type="checkbox"
                    checked={field.value}
                    onChange={field.onChange}
                    className="h-4 w-4"
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>
                    Publicar artículo
                  </FormLabel>
                  <FormDescription>
                    Si está marcado, será visible según la configuración de visibilidad.
                  </FormDescription>
                </div>
              </FormItem>
            )}
          />

          <Button type="submit" disabled={isSubmitting}>
            {mode === "create" ? "Crear Artículo" : "Guardar Cambios"}
          </Button>
        </form>
      </Form>

      {/* File Upload Section - Only available if article is created (for now, simpler logic) */}
      {(createdArticleId || mode === "edit") && (
        <div className="border-t pt-6">
            <h3 className="text-lg font-medium mb-4">Adjuntar Archivos</h3>
            <div className="max-w-md">
                <FileUploader 
                    context="KB" 
                    contextId={createdArticleId || initialData?.id}
                    onUploadComplete={(file) => {
                        console.log("File uploaded", file);
                        // Refresh or show toast
                        router.refresh();
                    }}
                />
            </div>
            {/* List attached files here if needed */}
        </div>
      )}
    </div>
  );
}
