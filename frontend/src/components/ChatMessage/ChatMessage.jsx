import { User, Bot, Trash2 } from "lucide-react";
import styles from "./ChatMessage.module.css";
import ReactMarkdown from "react-markdown";

const ChatMessage = ({
  id,
  role,
  content,
  onDelete,
  isDeleting = false,
  canDelete = true,
}) => {
  const Icon = role === "user" ? User : Bot;

  return (
    <div className={`${styles.message} ${styles[role]}`}>
      <div className={`${styles.avatar} ${styles[role]}`}>
        <Icon size={18} color="white" />
      </div>

      <div className={styles.body}>
        <div className={styles.content}>
          {role === "user" ? (
            content
          ) : (
            <div className={styles.markdownBody}>
              <ReactMarkdown>{content}</ReactMarkdown>
            </div>
          )}
        </div>

        {canDelete && onDelete && (
          <button
            type="button"
            className={styles.deleteBtn}
            onClick={() => onDelete(id)}
            disabled={isDeleting}
            aria-label="Delete message"
            title="Delete message"
          >
            <Trash2 size={14} />
          </button>
        )}
      </div>
    </div>
  );
};

export default ChatMessage;
