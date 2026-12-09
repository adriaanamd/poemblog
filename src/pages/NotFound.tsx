import { Link, useLocation } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

const NotFound = () => {
  const location = useLocation();
  return (
    <div className="site-page" style={{ display: "grid", placeItems: "center", padding: "36px 0" }}>
      <section className="not-found-panel animate-fade-in">
        <p className="eyebrow">A missing page</p>
        <p className="not-found-code">404</p>
        <h1 className="not-found-title">This page did not make it into the archive.</h1>
        <p className="not-found-copy">There is no entry at <span style={{ fontFamily: "var(--font-ui)", color: "var(--ink)" }}>{location.pathname}</span>. The rest of the collection is still close by.</p>
        <Link to="/" className="organic-button" style={{ marginTop: "28px" }}><ArrowLeft size={15} /> Return to archive</Link>
      </section>
    </div>
  );
};

export default NotFound;
