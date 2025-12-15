import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Plus, Eye, Edit, Trash2 } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";

export default async function AdminKBPage() {
  const articles = await prisma.knowledgeBaseArticle.findMany({
    include: {
      category: true,
      author: true,
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold tracking-tight">Base de Conocimiento</h1>
        <Link href="/admin/knowledge-base/new">
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Nuevo Artículo
          </Button>
        </Link>
      </div>

      <div className="grid gap-4">
        {articles.map((article) => (
          <Card key={article.id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div className="space-y-1">
                <div className="flex items-center space-x-2">
                  <h3 className="font-semibold text-lg">{article.title}</h3>
                  <Badge variant={article.isPublished ? "default" : "secondary"}>
                    {article.isPublished ? "Publicado" : "Borrador"}
                  </Badge>
                  <Badge variant="outline">{article.visibility}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {article.category.name} • Por {article.author.name || article.author.email}
                </p>
              </div>
              
              <div className="flex items-center space-x-2">
                <Link href={`/knowledge-base/${article.slug}`} target="_blank">
                  <Button variant="ghost" size="icon">
                    <Eye className="w-4 h-4" />
                  </Button>
                </Link>
                <Link href={`/admin/knowledge-base/edit/${article.id}`}>
                  <Button variant="ghost" size="icon">
                    <Edit className="w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}
        {articles.length === 0 && (
          <div className="text-center py-10 text-muted-foreground">
            No hay artículos todavía.
          </div>
        )}
      </div>
    </div>
  );
}
