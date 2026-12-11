import { useModalStore } from '../../store/useModalStore';

function ModalPopup() {
  const isOpen = useModalStore((state) => state.isOpen);
  const title = useModalStore((state) => state.title);
  const message = useModalStore((state) => state.message);
  const confirmText = useModalStore((state) => state.confirmText);
  const cancelText = useModalStore((state) => state.cancelText);
  const isDestructive = useModalStore((state) => state.isDestructive);
  const isAwait = useModalStore((state) => state.isAwait);
  const closeModal = useModalStore((state) => state.closeModal);
  const confirmModalAction = useModalStore((state) => state.confirmModalAction);

  if (!isOpen) return null;

  return (
    <div
      className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 px-4"
      role="dialog"
      aria-modal="true"
      aria-busy={isAwait}
      aria-label={title}
      onClick={isAwait ? undefined : closeModal}
    >
      <div
        className="inline-flex w-80 flex-col items-center gap-6 rounded-2xl bg-white p-10 shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex flex-col items-center gap-5 self-stretch">
          <h2 className="text-xl font-bold text-black text-center">{title}</h2>
          {message && (
            <p className="whitespace-pre-line break-keep text-center text-sm font-normal text-neutral-600">
              {message}
            </p>
          )}
        </div>

        <div className="flex flex-col items-start gap-2.5 self-stretch">
          <button
            type="button"
            className={`app-submit-btn text-body p-3 self-stretch ${isDestructive ? 'app-submit-btn-warning' : 'app-submit-btn-brand'}`}
            onClick={confirmModalAction}
            disabled={isAwait}
          >
            {confirmText}
          </button>
          <button
            type="button"
            className={`app-submit-btn text-body p-3 self-stretch ${isDestructive ? 'app-submit-btn-grey' : 'app-submit-sub-btn-brand'}`}
            onClick={closeModal}
            disabled={isAwait}
          >
            {cancelText}
          </button>
        </div>
      </div>
    </div>
  );
}

export default ModalPopup;
