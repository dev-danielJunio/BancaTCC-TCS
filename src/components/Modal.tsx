import { useEffect, useId, useRef } from 'react';
import type { ReactNode } from 'react';

interface ModalProps {
  show: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  closeDisabled?: boolean;
  amplo?: boolean;
}

export default function Modal({
  show,
  title,
  onClose,
  children,
  closeDisabled = false,
  amplo = false,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (show && !dialog?.open) dialog?.showModal();
    if (!show && dialog?.open) dialog.close();
  }, [show]);

  return (
    <dialog
      ref={dialogRef}
      className="m-auto border-0 rounded-3 p-0 shadow"
      style={{ width: amplo ? 'min(55rem, calc(100% - 2rem))' : 'min(32rem, calc(100% - 2rem))' }}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        if (!closeDisabled) onClose();
      }}
    >
      <div className="d-flex align-items-center justify-content-between gap-3 border-bottom p-3">
        <h2 className="h5 mb-0" id={titleId}>{title}</h2>
        <button
          type="button"
          className="btn-close"
          aria-label="Fechar"
          disabled={closeDisabled}
          onClick={onClose}
        />
      </div>
      <div className="p-3">{children}</div>
    </dialog>
  );
}
