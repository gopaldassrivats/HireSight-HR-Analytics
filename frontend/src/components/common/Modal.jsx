import { X } from "lucide-react";

export default function Modal({ title, children, onClose, onSubmit, submitLabel = "Save changes", busy = false }) {
    return (
        <div className="modal-backdrop" onMouseDown={onClose}>
            <form
                className="modal-card"
                onSubmit={onSubmit}
                onMouseDown={(event) => event.stopPropagation()}
            >
                <div className="modal-header">
                    <div>
                        <div className="eyebrow">RECRUITMENT WORKSPACE</div>
                        <h2>{title}</h2>
                    </div>
                    <button type="button" className="icon-button" onClick={onClose}>
                        <X size={19} />
                    </button>
                </div>

                <div className="modal-body">{children}</div>

                <div className="modal-footer">
                    <button type="button" className="button button-secondary" onClick={onClose}>
                        Cancel
                    </button>
                    <button type="submit" className="button button-primary" disabled={busy}>
                        {busy ? "Saving..." : submitLabel}
                    </button>
                </div>
            </form>
        </div>
    );
}
