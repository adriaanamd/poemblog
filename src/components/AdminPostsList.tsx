import { useState } from "react";
import { CalendarDays, FileText, Pencil, Plus, Trash2 } from "lucide-react";
import { type Poem } from "@/services/poems";
import { Button } from "@/components/ui/button";
import { ConfirmModal } from "@/components/Modals";

interface AdminPostsListProps {
  poems: Poem[] | undefined;
  isLoading: boolean;
  onNew: () => void;
  onEdit: (poem: Poem) => void;
  onDelete: (id: string) => void;
}

const AdminPostsList = ({ poems, isLoading, onNew, onEdit, onDelete }: AdminPostsListProps) => {
  const [poemToDelete, setPoemToDelete] = useState<Poem | null>(null);

  if (isLoading) return <div className="admin-panel"><div className="loading-bar" /></div>;

  if (!poems || poems.length === 0) {
    return (
      <div className="admin-panel empty-state">
        <FileText size={34} strokeWidth={1.5} />
        <p>Your writing desk is empty.</p>
        <Button onClick={onNew} className="organic-button" style={{ marginTop: "22px" }}><Plus size={15} /> Create your first poem</Button>
      </div>
    );
  }

  return (
    <div className="admin-panel">
      <div className="admin-post-list">
        {poems.map((poem) => (
          <article key={poem.id} className="post-row animate-fade-in">
            <div className="post-summary">
              <div className="cover-thumb">{poem.image_url ? <img src={poem.image_url} alt="" style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : <FileText size={21} strokeWidth={1.5} />}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: "8px" }}>
                  <h2 className="post-title">{poem.title}</h2>
                  <span className={`status-badge ${poem.published ? "status-published" : "status-draft"}`}>{poem.published ? "Published" : "Draft"}</span>
                </div>
                <div className="post-meta"><span>{poem.author || "No author"}</span><span><CalendarDays size={12} style={{ verticalAlign: "-2px", marginRight: "4px" }} />{new Date(poem.created_at).toLocaleDateString()}</span></div>
              </div>
            </div>
            <div className="post-actions">
              <Button variant="outline" onClick={() => onEdit(poem)} className="organic-button-outline"><Pencil size={14} /> Edit</Button>
              <Button variant="outline" onClick={() => setPoemToDelete(poem)} className="organic-button-danger"><Trash2 size={14} /> Delete</Button>
            </div>
          </article>
        ))}
      </div>
      <ConfirmModal open={Boolean(poemToDelete)} title="Delete this poem?" description={poemToDelete ? `This will permanently remove “${poemToDelete.title}”.` : "This action cannot be undone."} confirmLabel="Delete" cancelLabel="Keep it" onCancel={() => setPoemToDelete(null)} onConfirm={() => { if (poemToDelete) onDelete(poemToDelete.id); setPoemToDelete(null); }} />
    </div>
  );
};

export default AdminPostsList;
