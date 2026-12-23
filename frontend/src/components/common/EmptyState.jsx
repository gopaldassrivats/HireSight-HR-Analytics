import { SearchX } from "lucide-react";

export default function EmptyState({ title = "No records found", description = "Try changing your search or add a new record." }) {
    return (
        <div className="empty-state">
            <div className="empty-icon"><SearchX size={22} /></div>
            <strong>{title}</strong>
            <p>{description}</p>
        </div>
    );
}
