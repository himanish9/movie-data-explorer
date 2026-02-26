import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import type { User } from "@shared/schema";

interface ActiveUserContextType {
  activeUser: User | null;
  setActiveUser: (user: User | null) => void;
}

const ActiveUserContext = createContext<ActiveUserContextType | undefined>(undefined);

export function ActiveUserProvider({ children }: { children: ReactNode }) {
  const [activeUser, setActiveUserState] = useState<User | null>(() => {
    try {
      const stored = localStorage.getItem("movie_app_active_user");
      return stored ? JSON.parse(stored) : null;
    } catch {
      return null;
    }
  });

  const setActiveUser = (user: User | null) => {
    setActiveUserState(user);
    if (user) {
      localStorage.setItem("movie_app_active_user", JSON.stringify(user));
    } else {
      localStorage.removeItem("movie_app_active_user");
    }
  };

  return (
    <ActiveUserContext.Provider value={{ activeUser, setActiveUser }}>
      {children}
    </ActiveUserContext.Provider>
  );
}

export function useActiveUser() {
  const context = useContext(ActiveUserContext);
  if (context === undefined) {
    throw new Error("useActiveUser must be used within an ActiveUserProvider");
  }
  return context;
}
