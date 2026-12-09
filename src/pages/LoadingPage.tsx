interface LoadingPageProps { pendingRequests: number; }

const LoadingPage = ({ pendingRequests }: LoadingPageProps) => (
  <div className="fixed inset-0 z-[100] grid place-items-center bg-[var(--sand)]" role="status" aria-live="polite" aria-busy="true">
    <section className="loading-panel animate-fade-in">
      <p className="eyebrow">Adriaan&apos;s Hidden Corner</p>
      <h1 className="loading-title">Gathering the archive.</h1>
      <p className="loading-copy">One moment while the latest page comes into view.</p>
      <div className="loading-bar" />
      <p className="loading-meta">{pendingRequests} request{pendingRequests === 1 ? "" : "s"} in progress</p>
    </section>
  </div>
);

export default LoadingPage;
