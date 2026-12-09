import { useRef, useState } from "react";
import { ArrowLeft, ImagePlus, X } from "lucide-react";
import { type Poem } from "@/services/poems";
import { uploadPoemImage } from "@/services/storage";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { ConfirmModal } from "@/components/Modals";
import { toast } from "sonner";
import { slugify } from "@/lib/utils";

interface PoemEditorProps { poem: Poem | null; onSave: (poem: Partial<Poem>) => void; onCancel: () => void; saving: boolean; }

const PoemEditor = ({ poem, onSave, onCancel, saving }: PoemEditorProps) => {
  const [title, setTitle] = useState(poem?.title || "");
  const [slug, setSlug] = useState(poem?.slug || slugify(poem?.title || ""));
  const [slugEdited, setSlugEdited] = useState(Boolean(poem?.slug));
  const [content, setContent] = useState(poem?.content || "");
  const [author, setAuthor] = useState(poem?.author || "");
  const [excerpt, setExcerpt] = useState(poem?.excerpt || "");
  const [published, setPublished] = useState(poem?.published || false);
  const [imageUrl, setImageUrl] = useState(poem?.image_url || "");
  const [uploading, setUploading] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try { setUploading(true); setImageUrl(await uploadPoemImage(file)); toast.success("Cover image uploaded."); }
    catch { toast.error("Failed to upload image."); }
    finally { setUploading(false); }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSave({ title, slug: slugify(slug || title), content, author, excerpt: excerpt || null, image_url: imageUrl || null, published });
  };

  const hasUnsavedChanges = title !== (poem?.title ?? "") || slug !== (poem?.slug ?? slugify(poem?.title || "")) || content !== (poem?.content ?? "") || author !== (poem?.author ?? "") || excerpt !== (poem?.excerpt ?? "") || published !== (poem?.published ?? false) || imageUrl !== (poem?.image_url ?? "");
  const handleCancel = () => hasUnsavedChanges ? setShowDiscardConfirm(true) : onCancel();

  return (
    <div className="editor-shell">
      <header className="studio-header">
        <div className="studio-main studio-header-inner">
          <Button variant="ghost" size="icon" onClick={handleCancel} className="back-link" aria-label="Back to writing desk"><ArrowLeft size={18} /></Button>
          <div style={{ flex: 1 }}><p className="eyebrow">Writing desk</p><h1 className="auth-card-title" style={{ fontSize: "1.55rem", marginTop: "3px" }}>{poem ? "Edit poem" : "New poem"}</h1></div>
        </div>
      </header>

      <main className="editor-main">
        <form onSubmit={handleSubmit} className="editor-panel animate-fade-in">
          <div className="editor-grid">
            <div className="field-group field-span"><Label className="field-label">Title</Label><Input value={title} onChange={(event) => { const next = event.target.value; setTitle(next); if (!slugEdited) setSlug(slugify(next)); }} className="field-input" placeholder="Give the poem a name" required /></div>
            <div className="field-group"><Label className="field-label">Slug</Label><Input value={slug} onChange={(event) => { setSlugEdited(true); setSlug(slugify(event.target.value)); }} className="field-input" placeholder="the-poem-name" required /><p className="field-help">Used in the poem&apos;s link.</p></div>
            <div className="field-group"><Label className="field-label">Author</Label><Input value={author} onChange={(event) => setAuthor(event.target.value)} className="field-input" placeholder="Adriaan" /></div>

            <div className="field-group field-span"><Label className="field-label">Cover image <span style={{ fontWeight: 400, letterSpacing: 0, textTransform: "none" }}>(optional)</span></Label><input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />{imageUrl ? <div className="cover-uploader"><div className="cover-preview"><img src={imageUrl} alt="Current cover" /></div><Button type="button" variant="outline" className="organic-button-outline" onClick={() => setImageUrl("")}><X size={14} /> Remove image</Button></div> : <div className="cover-uploader"><ImagePlus size={21} color="var(--terracotta)" /><div style={{ flex: 1 }}><p style={{ color: "var(--ink)", fontFamily: "var(--font-ui)", fontSize: ".8rem", fontWeight: 600 }}>Add a visual cue</p><p className="field-help">JPG, PNG, or WebP. It will appear on the archive card.</p></div><Button type="button" variant="outline" className="organic-button-outline" disabled={uploading} onClick={() => fileRef.current?.click()}>{uploading ? "Uploading…" : "Choose image"}</Button></div>}</div>

            <div className="field-group field-span"><Label className="field-label">Poem content</Label><p className="field-help">Line breaks are preserved exactly as written.</p><Textarea value={content} onChange={(event) => setContent(event.target.value)} spellCheck={false} className="field-textarea" placeholder="Begin with the line that keeps returning to you…" required /></div>
            <div className="field-group field-span"><Label className="field-label">Excerpt <span style={{ fontWeight: 400, letterSpacing: 0, textTransform: "none" }}>(optional)</span></Label><Textarea value={excerpt} onChange={(event) => setExcerpt(event.target.value)} spellCheck={false} className="field-textarea" style={{ minHeight: "110px" }} placeholder="A short preview for the archive." /></div>
            <div className="publish-row field-span"><div><Label className="field-label" style={{ color: "var(--ink)" }}>Publish</Label><p className="field-help">Make this poem visible in the public archive.</p></div><Switch checked={published} onCheckedChange={setPublished} /></div>
          </div>
          <div className="editor-actions"><Button type="button" variant="outline" onClick={handleCancel} className="organic-button-outline">Cancel</Button><Button type="submit" disabled={saving || uploading} className="organic-button">{saving ? "Saving…" : poem ? "Update poem" : "Create poem"}</Button></div>
        </form>
      </main>

      <ConfirmModal open={showDiscardConfirm} title="Discard changes?" description="You have unsaved changes in the editor. If you leave now, they will be lost." confirmLabel="Discard" cancelLabel="Continue editing" onCancel={() => setShowDiscardConfirm(false)} onConfirm={() => { setShowDiscardConfirm(false); onCancel(); }} />
    </div>
  );
};

export default PoemEditor;
