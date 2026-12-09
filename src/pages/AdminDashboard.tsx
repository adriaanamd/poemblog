import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Feather, FileText, LogOut, Plus, BarChart3 } from "lucide-react";
import { fetchPoems, createPoem, updatePoem, deletePoem, type Poem } from "@/services/poems";
import { checkAdmin, logout } from "@/services/auth";
import AdminLogin from "@/components/AdminLogin";
import PoemEditor from "@/components/PoemEditor";
import AdminPostsList from "@/components/AdminPostsList";
import AdminStatistics from "@/components/AdminStatistics";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ConfirmModal } from "@/components/Modals";
import { toast } from "sonner";

const AdminDashboard = () => {
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [editingPoem, setEditingPoem] = useState<Poem | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => { checkAdmin().then(setIsAdmin); }, []);

  const { data: poems, isLoading } = useQuery<Poem[]>({ queryKey: ["admin-poems"], queryFn: () => fetchPoems(true), enabled: isAdmin === true });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: ["admin-poems"] });
    queryClient.invalidateQueries({ queryKey: ["poems"] });
    queryClient.invalidateQueries({ queryKey: ["poem"] });
    queryClient.invalidateQueries({ queryKey: ["poem-stats"] });
  };

  const createMutation = useMutation({
    mutationFn: (poem: Partial<Poem>) => createPoem(poem),
    onSuccess: () => { invalidate(); setShowEditor(false); toast.success("Poem created."); },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Failed to create poem"),
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...poem }: Partial<Poem> & { id: string }) => updatePoem(id, poem),
    onSuccess: () => { invalidate(); setEditingPoem(null); setShowEditor(false); toast.success("Poem updated."); },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Failed to update poem"),
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deletePoem(id),
    onSuccess: () => { invalidate(); toast.success("Poem deleted."); },
    onError: (error) => toast.error(error instanceof Error ? error.message : "Failed to delete poem"),
  });

  const openNewPoem = () => { setEditingPoem(null); setShowEditor(true); };
  const handleSave = (poem: Partial<Poem>) => editingPoem ? updateMutation.mutate({ id: editingPoem.id, ...poem }) : createMutation.mutate(poem);
  const handleLogout = async () => { await logout(); setIsAdmin(false); };
  const totalPoems = poems?.length ?? 0;
  const publishedPoems = poems?.filter((poem) => poem.published).length ?? 0;
  const draftPoems = Math.max(totalPoems - publishedPoems, 0);
  const latestTitle = poems?.[0]?.title;

  if (isAdmin === null) return <div className="studio-page" style={{ display: "grid", placeItems: "center" }}><div className="loading-panel"><p className="eyebrow">Writing desk</p><h1 className="loading-title">Checking access.</h1><div className="loading-bar" /></div></div>;
  if (!isAdmin) return <AdminLogin onLogin={() => setIsAdmin(true)} />;
  if (showEditor) return <PoemEditor poem={editingPoem} onSave={handleSave} onCancel={() => { setShowEditor(false); setEditingPoem(null); }} saving={createMutation.isPending || updateMutation.isPending} />;

  return (
    <div className="studio-page">
      <header className="studio-header">
        <div className="studio-main studio-header-inner">
          <Link to="/" className="brand-lockup studio-brand" aria-label="Return to archive">
            <span className="brand-mark"><Feather size={18} strokeWidth={1.8} /></span>
            <span><span className="brand-name">Writing desk</span><span className="brand-caption">Adriaan&apos;s Hidden Corner</span></span>
          </Link>
          <div className="studio-actions">
            <Button onClick={openNewPoem} className="organic-button"><Plus size={16} /> New poem</Button>
            <Button onClick={() => setLogoutConfirmOpen(true)} variant="outline" className="organic-button-outline"><LogOut size={15} /><span>Log out</span></Button>
          </div>
        </div>
      </header>

      <ConfirmModal open={logoutConfirmOpen} title="Log out of the writing desk?" description="Any unsaved changes in the editor will be lost." confirmLabel="Log out" cancelLabel="Stay here" onCancel={() => setLogoutConfirmOpen(false)} onConfirm={() => { handleLogout(); setLogoutConfirmOpen(false); }} />

      <main className="studio-main">
        <Tabs defaultValue="posts">
          <section className="studio-overview">
            <div className="overview-intro">
              <p className="eyebrow">Your collection</p>
              <h1 className="overview-title">{latestTitle || "Your archive is ready"}</h1>
              <p className="overview-copy">Shape the work, then decide what belongs in the public archive.</p>
            </div>
            <div className="overview-intro overview-value"><span className="meta-label">Total</span><strong>{totalPoems}</strong></div>
            <div className="overview-intro overview-value"><span className="meta-label">Published</span><strong>{publishedPoems}</strong></div>
            <div className="overview-intro overview-value"><span className="meta-label">Drafts</span><strong>{draftPoems}</strong></div>
          </section>

          <TabsList className="tabs-list">
            <TabsTrigger value="posts" className="tabs-trigger"><FileText size={15} /> Posts</TabsTrigger>
            <TabsTrigger value="statistics" className="tabs-trigger"><BarChart3 size={15} /> Statistics</TabsTrigger>
          </TabsList>
          <TabsContent value="posts"><AdminPostsList poems={poems} isLoading={isLoading} onNew={openNewPoem} onEdit={(poem) => { setEditingPoem(poem); setShowEditor(true); }} onDelete={(id) => deleteMutation.mutate(id)} /></TabsContent>
          <TabsContent value="statistics"><AdminStatistics poems={poems} /></TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default AdminDashboard;
