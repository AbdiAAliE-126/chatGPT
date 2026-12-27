import { useState, useEffect, useRef } from "react";
import Sidebar from "./components/Sidebar/Sidebar.jsx";
import ChatHeader from "./components/ChatHeader/ChatHeader.jsx";
import MessageList from "./components/MessageList/MessageList.jsx";
import ChatInput from "./components/ChatInput/ChatInput.jsx";
import axios from "axios";

const API_BASE =
  import.meta.env.VITE_API_BASE_URL ||
  (window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1"
    ? "http://localhost:3000/api/chat"
    : "/api/chat");

const App = () => {
  const [conversations, setConversations] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [deletingMessageId, setDeletingMessageId] = useState(null);
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [conversations, isLoading]);

  useEffect(() => {
    let isMounted = true;

    axios
      .get(`${API_BASE}/conversations`)
      .then((response) => {
        const rows = response.data?.data;
        if (isMounted && response.data?.success) {
          setConversations(Array.isArray(rows) ? rows : []);
        }
      })
      .catch((error) => {
        console.error("Error fetching conversations:", error);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  async function handleDeleteMessage(messageId) {
    const targetMsg = conversations.find((msg) => msg.id === messageId);
    if (!targetMsg) return;

    if (targetMsg.isLocal) {
      setConversations((prev) => prev.filter((msg) => msg.id !== messageId));
      return;
    }

    setDeletingMessageId(messageId);
    try {
      await axios.delete(`${API_BASE}/conversations/${messageId}`);
      setConversations((prev) => prev.filter((msg) => msg.id !== messageId));
    } catch (error) {
      console.error("Error deleting message:", error);
      if (error.response?.status === 404) {
        setConversations((prev) => prev.filter((msg) => msg.id !== messageId));
      }
    } finally {
      setDeletingMessageId(null);
    }
  }

  async function handleSendMessage(question) {
    if (!question.trim()) return;

    const userQuestion = {
      id: `temp-${Date.now()}`,
      content: question,
      role: "user",
      isLocal: true,
      isPending: true,
    };

    setConversations((prev) => [...prev, userQuestion]);
    setIsLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/conversations`, {
        question,
      });
      if (response.data.success) {
        const { userConversation, assistantConversation } = response.data.data;
        setConversations((prev) => {
          const filtered = prev.filter((msg) => msg.id !== userQuestion.id);
          return [...filtered, userConversation, assistantConversation];
        });
      }
    } catch (error) {
      console.error("Error posting conversation:", error);

      const errorMessage =
        error.response?.data?.message ||
        "There was an error generating a response.";

      const errorConversation = {
        id: `error-${Date.now() + 1}`,
        role: "assistant",
        content: errorMessage,
        isLocal: true,
      };

      setConversations((prev) =>
        prev
          .map((msg) =>
            msg.id === userQuestion.id ? { ...msg, isPending: false } : msg,
          )
          .concat(errorConversation),
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <div className="app">
      <Sidebar />
      <main className="chat">
        <ChatHeader />
        <MessageList
          conversations={conversations}
          isLoading={isLoading}
          messagesEndRef={messagesEndRef}
          onDeleteMessage={handleDeleteMessage}
          deletingMessageId={deletingMessageId}
        />
        <ChatInput
          handleSendMessage={handleSendMessage}
          isLoading={isLoading}
        />
      </main>
    </div>
  );
};

export default App;
