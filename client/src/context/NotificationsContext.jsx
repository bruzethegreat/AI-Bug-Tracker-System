import { createContext, useContext, useEffect } from 'react';

const NotificationsContext = createContext();

export const useNotifications = () => {
  const context = useContext(NotificationsContext);
  if (!context) {
    throw new Error('useNotifications must be used within NotificationsProvider');
  }
  return context;
};

export const NotificationsProvider = ({ children }) => {
  useEffect(() => {
    // Request notification permission on load
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  const showNotification = (title, options = {}) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        icon: '/vite.svg',
        badge: '/vite.svg',
        ...options
      });
    }
  };

  const showBugAssignmentNotification = (bug) => {
    showNotification('New Bug Assigned', {
      body: `You have been assigned: ${bug.title}`,
      tag: `bug-assignment-${bug._id}`,
    });
  };

  const showBugUpdateNotification = (bug, message) => {
    showNotification('Bug Updated', {
      body: message || `Bug "${bug.title}" has been updated`,
      tag: `bug-update-${bug._id}`,
    });
  };

  const showDueDateReminder = (bug, daysUntilDue) => {
    const isOverdue = daysUntilDue < 0;
    showNotification(
      isOverdue ? 'Bug Overdue' : 'Bug Due Soon',
      {
        body: isOverdue
          ? `"${bug.title}" is ${Math.abs(daysUntilDue)} days overdue`
          : `"${bug.title}" is due ${daysUntilDue === 0 ? 'today' : `in ${daysUntilDue} day${daysUntilDue === 1 ? '' : 's'}`}`,
        tag: `bug-due-${bug._id}`,
        requireInteraction: isOverdue,
      }
    );
  };

  const value = {
    showNotification,
    showBugAssignmentNotification,
    showBugUpdateNotification,
    showDueDateReminder,
    isSupported: 'Notification' in window,
    permission: 'Notification' in window ? Notification.permission : 'unsupported'
  };

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
};