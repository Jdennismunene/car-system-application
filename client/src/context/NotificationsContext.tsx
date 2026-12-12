import { createContext, useContext, useEffect, useState } from "react";

import type { ReactNode } from "react";

const STORAGE_KEY = "carz_notifications";

export interface AppNotification {
  id: number;
  title: string;
  message: string;
  type: string;
  date: string;
  read: boolean;
}

interface NotificationsContextType {
  notifications: AppNotification[];
  unreadCount: number;
  markAsRead: (id: number) => void;
  markAllAsRead: () => void;
  deleteNotification: (id: number) => void;
  clearNotifications: () => void;
  addNotification: (
    notification: Omit<AppNotification, "id" | "date" | "read">,
  ) => void;
}

const NotificationsContext = createContext<
  NotificationsContextType | undefined
>(undefined);

const initialNotifications: AppNotification[] = [
  {
    id: 1,
    title: "Welcome to CaRz!",
    message: "Your automotive journey starts here.",
    type: "system",
    date: new Date().toISOString(),
    read: false,
  },
  {
    id: 2,
    title: "Vehicle listing update",
    message: "Your vehicle marketplace is ready to explore.",
    type: "listing",
    date: new Date().toISOString(),
    read: false,
  },
  {
    id: 3,
    title: "Explore CaRz services",
    message: "Discover vehicle sales, rentals and ride bookings.",
    type: "system",
    date: new Date().toISOString(),
    read: true,
  },
];

function loadNotifications(): AppNotification[] {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return initialNotifications;

    const parsed: unknown = JSON.parse(stored);

    if (!Array.isArray(parsed)) return initialNotifications;

    return parsed;
  } catch {
    return initialNotifications;
  }
}

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [notifications, setNotifications] =
    useState<AppNotification[]>(loadNotifications);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(notifications));
    } catch (error) {
      console.error("Could not save CaRz notifications:", error);
    }
  }, [notifications]);

  const unreadCount = notifications.filter(
    (notification) => !notification.read,
  ).length;

  const markAsRead = (id: number) => {
    setNotifications((previous) =>
      previous.map((notification) =>
        notification.id === id ? { ...notification, read: true } : notification,
      ),
    );
  };

  const markAllAsRead = () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      })),
    );
  };

  const deleteNotification = (id: number) => {
    setNotifications((previous) =>
      previous.filter((notification) => notification.id !== id),
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const addNotification = (
    notification: Omit<AppNotification, "id" | "date" | "read">,
  ) => {
    setNotifications((previous) => [
      {
        ...notification,
        id: Date.now(),
        date: new Date().toISOString(),
        read: false,
      },
      ...previous,
    ]);
  };

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        markAsRead,
        markAllAsRead,
        deleteNotification,
        clearNotifications,
        addNotification,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications() {
  const context = useContext(NotificationsContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used inside NotificationsProvider",
    );
  }

  return context;
}
