import styles from "./Sidebar.module.css";
import {
  MessageSquare,
  Search,
  Image as ImageIcon,
  LayoutGrid,
  Microscope,
  Code2,
  FolderKanban,
  PanelLeftClose,
} from "lucide-react";

const Sidebar = () => {
  const navItems = [
    { label: "New Chat", icon: MessageSquare },
    { label: "Search", icon: Search },
    { label: "Images", icon: ImageIcon },
    { label: "Apps", icon: LayoutGrid },
    { label: "Deep Research", icon: Microscope },
    { label: "Code", icon: Code2 },
    { label: "Projects", icon: FolderKanban },
  ];

  return (
    <aside className={styles.sidebar}>
      <div className={styles.header}>
        <div className={styles.logo}>
          <button type="button" className={styles.iconBtn}>
            <PanelLeftClose size={20} />
          </button>
        </div>
        <button type="button" className={styles.iconBtn}>
          <MessageSquare size={20} />
        </button>
      </div>

      <nav className={styles.nav}>
        {navItems.map(({ label, icon: Icon }) => (
          <a href="#" className={styles.item} key={label}>
            <Icon size={20} />
            <span>{label}</span>
          </a>
        ))}
      </nav>
    </aside>
  );
};

export default Sidebar;
