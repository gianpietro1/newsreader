import React, {
  createContext,
  useCallback,
  useContext,
  useState,
} from 'react';
import type { ReactNode } from 'react';

type UnreadContextValue = {
  unreadCount: number;
  setUnreadCount: (n: number) => void;
  clearUnread: () => void;
};

const UnreadContext = createContext<UnreadContextValue | null>(null);

export function UnreadProvider({ children }: { children: ReactNode }) {
  const [unreadCount, setUnreadCount] = useState(0);
  const clearUnread = useCallback(() => setUnreadCount(0), []);

  return (
    <UnreadContext.Provider value={{ unreadCount, setUnreadCount, clearUnread }}>
      {children}
    </UnreadContext.Provider>
  );
}

export function useUnread(): UnreadContextValue {
  const ctx = useContext(UnreadContext);
  if (!ctx) {
    throw new Error('useUnread must be used within an UnreadProvider');
  }
  return ctx;
}
