import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ArrowUpRight, Feather, Menu, X } from "lucide-react";
import { fetchPoems, type Poem } from "@/services/poems";
import { slugify } from "@/lib/utils";

function formatDate(value: string) {
  return new Date(value).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
}

const Index = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const { data: poems, isLoading } = useQuery<Poem[]>({ queryKey: ["poems"], queryFn: () => fetchPoems() });
  const featuredPoem = poems?.[0];
  const remainingPoems = poems?.slice(1) ?? [];

  return (
    <div className="site-page">
      <header className="site-header">
        <div className="content-shell site-header-inner">
          <Link to="/" className="brand-lockup" aria-label="Adriaan's Hidden Corner home">
            <span className="brand-mark"><Feather size={19} strokeWidth={1.8} /></span>
            <span>
              <span className="brand-name">Adriaan&apos;s Hidden Corner</span>
              <span className="brand-caption">A personal poetry archive</span>
            </span>
          </Link>
          <nav className="site-nav" aria-label="Main navigation">
            <a href="#latest-poems" className="nav-link">Archive</a>
            <Link to="/admin" className="nav-link nav-link-accent">Writing desk</Link>
          </nav>
          <button type="button" className="mobile-menu-trigger" aria-label={menuOpen ? "Close navigation menu" : "Open navigation menu"} aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
        {menuOpen && (
          <div className="mobile-nav-panel content-shell">
            <a href="#latest-poems" className="nav-link" onClick={() => setMenuOpen(false)}>Archive</a>
            <Link to="/admin" className="nav-link nav-link-accent" onClick={() => setMenuOpen(false)}>Writing desk</Link>
          </div>
        )}
      </header>

      <main>
        <section className="content-shell site-hero">
          <div className="hero-copy animate-fade-in">
            <p className="eyebrow">Personal poetry archive</p>
            <h1 className="hero-title">A small place for <em>big feelings.</em></h1>
            <p className="hero-intro">A quiet collection of verses, observations, and unfinished thoughts — kept here for the days that ask to be remembered.</p>
          </div>
          <aside className="hero-note animate-fade-in" style={{ animationDelay: "100ms" }}>
            <p>“The right words do not arrive loudly. They stay until you are ready to hear them.”</p>
            <small>Adriaan&apos;s Hidden Corner · an ongoing collection</small>
          </aside>
        </section>

        <section className="content-shell" aria-labelledby="featured-heading">
          {isLoading ? (
            <div className="feature-card animate-fade-in" aria-label="Loading latest poem">
              <div className="feature-media" />
              <div className="feature-copy"><div className="loading-bar" /></div>
            </div>
          ) : featuredPoem ? (
            <Link to={`/poem/${featuredPoem.slug || slugify(featuredPoem.title)}`} className="feature-card animate-fade-in">
              <div className="feature-media">{featuredPoem.image_url && <img src={featuredPoem.image_url} alt="" />}</div>
              <div className="feature-copy">
                <div>
                  <p className="eyebrow" id="featured-heading">The latest entry</p>
                  <h2 className="feature-title">{featuredPoem.title}</h2>
                  <p className="poem-meta">{featuredPoem.author || "Adriaan"} · {formatDate(featuredPoem.created_at)}</p>
                  <p className="poem-excerpt">{featuredPoem.excerpt || featuredPoem.content.slice(0, 280)}</p>
                </div>
                <span className="text-link">Read the poem <ArrowUpRight size={16} /></span>
              </div>
            </Link>
          ) : null}
        </section>

        <section id="latest-poems" className="content-shell archive-section" aria-labelledby="archive-heading">
          <div className="section-header">
            <h2 id="archive-heading" className="section-title">The archive</h2>
            <span className="section-count">{remainingPoems.length + (featuredPoem ? 1 : 0)} entries</span>
          </div>
          {isLoading ? (
            <div className="poem-grid" aria-label="Loading archive">{[1, 2, 3].map((item) => <div key={item} className="poem-card" />)}</div>
          ) : remainingPoems.length > 0 ? (
            <div className="poem-grid">
              {remainingPoems.map((poem, index) => (
                <Link key={poem.id} to={`/poem/${poem.slug || slugify(poem.title)}`} className="poem-card animate-fade-in" style={{ animationDelay: `${index * 80}ms` }}>
                  <div className="poem-card-media">{poem.image_url && <img src={poem.image_url} alt="" />}</div>
                  <div className="poem-card-body">
                    <span className="index-number">{String(index + 2).padStart(2, "0")}</span>
                    <h3 className="poem-card-title">{poem.title}</h3>
                    <p className="poem-card-excerpt">{poem.excerpt || poem.content.slice(0, 150)}</p>
                    <div className="poem-card-footer"><span>{formatDate(poem.created_at)}</span><span className="text-link">Read <ArrowUpRight size={14} /></span></div>
                  </div>
                </Link>
              ))}
            </div>
          ) : featuredPoem ? (
            <div className="empty-state">The archive currently holds one entry. More poems will appear here.</div>
          ) : (
            <div className="empty-state"><Feather size={32} strokeWidth={1.5} /><p>The archive is waiting for its first entry.</p></div>
          )}
        </section>
      </main>
    </div>
  );
};

export default Index;
