import { Bot } from "lucide-react";
import styles from "./MessageList.module.css";
import ChatMessage from "../ChatMessage/ChatMessage";

const MessageList = ({
  conversations,
  isLoading,
  messagesEndRef,
  onDeleteMessage,
  deletingMessageId,
}) => {
  const messages = Array.isArray(conversations) ? conversations : [];

  return (
    <div className={styles.messages}>
      {messages.length === 0 ? (
        <div className={styles.empty}>What are you working on?</div>
      ) : (
        messages.map((msg) => (
          <ChatMessage
            key={msg.id}
            id={msg.id}
            role={msg.role}
            content={msg.content}
            onDelete={onDeleteMessage}
            isDeleting={deletingMessageId === msg.id}
            canDelete={!(isLoading && msg.isPending)}
          />
        ))
      )}
      {isLoading && (
        <div className={styles.loadingContainer}>
          <div className={styles.loadingAvatar}>
            <Bot size={18} color="white" />
          </div>
          <div className={styles.loading}>
            <div className={styles.loadingDot}></div>
            <div className={styles.loadingDot}></div>
            <div className={styles.loadingDot}></div>
          </div>
        </div>
      )}
      <div ref={messagesEndRef} />
    </div>
  );
};

export default MessageList;
