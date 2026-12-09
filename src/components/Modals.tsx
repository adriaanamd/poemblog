import { type ReactNode, useEffect } from "react";
import { X } from "lucide-react";

interface ModalProps { open: boolean; title: string; description: string; children: ReactNode; onClose: () => void; }

const Modal = ({ open, title, description, children, onClose }: ModalProps) => {
  useEffect(() => {
    if (!open) return;
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = originalOverflow; };
  }, [open]);
  if (!open) return null;
  return (
    <div className="modal-backdrop">
      <div role="dialog" aria-modal="true" aria-labelledby="modal-title" aria-describedby="modal-description" className="modal-card">
        <button type="button" onClick={onClose} className="modal-close" aria-label="Close dialog"><X size={16} /></button>
        <h2 id="modal-title">{title}</h2>
        <p id="modal-description">{description}</p>
        <div>{children}</div>
      </div>
    </div>
  );
};

interface ConfirmModalProps { open: boolean; title: string; description: string; confirmLabel?: string; cancelLabel?: string; onConfirm: () => void; onCancel: () => void; }

const ConfirmModal = ({ open, title, description, confirmLabel = "Confirm", cancelLabel = "Cancel", onConfirm, onCancel }: ConfirmModalProps) => (
  <Modal open={open} title={title} description={description} onClose={onCancel}>
    <div className="modal-actions">
      <button type="button" onClick={onCancel} className="organic-button-outline">{cancelLabel}</button>
      <button type="button" onClick={onConfirm} className="organic-button-danger">{confirmLabel}</button>
    </div>
  </Modal>
);

export { ConfirmModal, Modal };
