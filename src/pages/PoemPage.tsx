import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, Feather } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useEffect } from "react";
import { fetchPoem, fetchPoems, type Poem } from "@/services/poems";
import { slugify } from "@/lib/utils";

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function formatPublishedDate(value: string) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Date unavailable" : date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

const PoemPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { data: poem, isLoading } = useQuery<Poem>({
    queryKey: ["poem", slug],
    queryFn: async () => {
      if (!slug) throw new Error("Missing poem identifier");
      if (UUID_PATTERN.test(slug)) return fetchPoem(slug);
      const poems = await fetchPoems();
      const match = poems.find((item) => item.slug === slug || slugify(item.title) === slug);
      if (!match) throw new Error("Failed to fetch poem");
      return match;
    },
    enabled: Boolean(slug),
  });

  const canonicalSlug = poem ? poem.slug || slugify(poem.title ?? "") : null;

  useEffect(() => {
    if (slug && canonicalSlug && slug !== canonicalSlug) navigate(`/poem/${canonicalSlug}`, { replace: true });
  }, [canonicalSlug, navigate, slug]);

  if (isLoading) {
    return <div className="reading-page"><div className="loading-panel animate-fade-in"><p className="eyebrow">Opening the archive</p><h1 className="loading-title">Preparing the page.</h1><div className="loading-bar" /></div></div>;
  }

  if (!poem) {
    return <div className="reading-page"><div className="empty-state" style={{ margin: "120px auto", width: "min(560px, calc(100% - 48px))" }}><Feather size={32} strokeWidth={1.5} /><p>That poem could not be found.</p><Link to="/" className="text-link">Return to the archive <ArrowLeft size={15} /></Link></div></div>;
  }

  return (
    <div className="reading-page">
      <main className="reading-layout">
        <Link to="/" className="back-link"><ArrowLeft size={15} /> Back to the archive</Link>
        {poem.image_url && <div className="reading-cover animate-fade-in"><img src={poem.image_url} alt="" /></div>}
        <article className="animate-fade-in">
          <header className="reading-header">
            <p className="eyebrow">A poem from the archive</p>
            <h1 className="reading-title">{poem.title}</h1>
            <p className="poem-meta">{poem.author || "Adriaan"} · {formatPublishedDate(poem.created_at)}</p>
          </header>
          <div className="poem-paper">
            <div className="poem-content">{poem.content?.trim() || "This poem is missing its content."}</div>
          </div>
        </article>
      </main>
    </div>
  );
};

export default PoemPage;
