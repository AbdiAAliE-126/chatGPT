import styles from './ChatHeader.module.css';
import { ChevronDown } from 'lucide-react';
const ChatHeader = () => {
    return (
        <div className={styles.header}>
            <div className={styles.left}>
                <span>ChatGPT</span>
                <ChevronDown size={16}/>
                </div>
            <div className={styles.right}>
                <div className={styles.avatar}>
                    ST
                </div>
            </div>
        </div>
    );
}

export default ChatHeader;
