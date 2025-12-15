import { getCategories } from "@/app/actions/kb";
import { KBArticleForm } from "@/components/admin/kb-article-form";

export default async function NewKBArticlePage() {
  const categories = await getCategories();

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">Crear Nuevo Artículo</h1>
      <KBArticleForm categories={categories} mode="create" />
    </div>
  );
}
