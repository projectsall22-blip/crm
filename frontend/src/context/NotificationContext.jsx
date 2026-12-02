import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import api from '../services/api.js';
import { useAuth } from './AuthContext.jsx';

const NotificationContext = createContext(null);

const POLL_INTERVAL_MS  = 60_000;
const MAX_STORED_IDS    = 500; // prune localStorage beyond this

export function NotificationProvider({ children }) {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount]     = useState(0);
  const [summary, setSummary]             = useState({});
  const [loading, setLoading]             = useState(false);
  const [panelOpen, setPanelOpen]         = useState(false);

  // Read state stored locally — prune if too large
  const [readIds, setReadIds] = useState(() => {
    try {
      const stored = JSON.parse(localStorage.getItem('crm_notif_read') || '[]');
      // Keep only the most recent MAX_STORED_IDS entries
      const pruned = stored.slice(-MAX_STORED_IDS);
      return new Set(pruned);
    } catch { return new Set(); }
  });

  const intervalRef = useRef(null);

  const saveReadIds = useCallback((ids) => {
    const arr = [...ids].slice(-MAX_STORED_IDS); // prune on every save
    try { localStorage.setItem('crm_notif_read', JSON.stringify(arr)); } catch {}
  }, []);

  const applyReadState = useCallback((items, currentReadIds) => {
    const withRead = items.map((n) => ({ ...n, read: currentReadIds.has(n.id) }));
    const count    = withRead.filter((n) => !n.read).length;
    return { withRead, count };
  }, []);

  const fetchNotifications = useCallback(async () => {
    if (!isAuthenticated) return;
    // Extra guard: token must exist in localStorage before polling
    const token = localStorage.getItem('crm_access_token');
    if (!token) return;
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      const { notifications: items = [], summary: sum = {} } = res.data;
      setReadIds((currentIds) => {
        const { withRead, count } = applyReadState(items, currentIds);
        setNotifications(withRead);
        setSummary(sum);
        setUnreadCount(count);
        return currentIds; // readIds unchanged
      });
    } catch (err) {
      // 401 = token expired — api.js interceptor will refresh automatically
      // Don't warn on 401 since it's expected during token refresh cycle
      if (err?.response?.status !== 401) {
        console.warn('[notifications] fetch failed:', err?.response?.status);
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, applyReadState]);

  useEffect(() => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      clearInterval(intervalRef.current);
      return;
    }
    fetchNotifications();
    intervalRef.current = setInterval(fetchNotifications, POLL_INTERVAL_MS);
    return () => clearInterval(intervalRef.current);
  }, [isAuthenticated, fetchNotifications]);

  const markAsRead = useCallback((id) => {
    setReadIds((prev) => {
      const next = new Set(prev);
      next.add(id);
      saveReadIds(next);
      setNotifications((ns) => ns.map((n) => n.id === id ? { ...n, read: true } : n));
      setUnreadCount((c) => Math.max(0, c - 1));
      return next;
    });
  }, [saveReadIds]);

  const markAllAsRead = useCallback(() => {
    setNotifications((ns) => {
      const next = new Set(readIds);
      ns.forEach((n) => next.add(n.id));
      saveReadIds(next);
      setReadIds(next);
      setUnreadCount(0);
      return ns.map((n) => ({ ...n, read: true }));
    });
  }, [readIds, saveReadIds]);

  const openPanel   = useCallback(() => setPanelOpen(true),  []);
  const closePanel  = useCallback(() => setPanelOpen(false), []);
  const togglePanel = useCallback(() => setPanelOpen((o) => !o), []);

  // Auto-mark all read after panel open for 3 seconds
  useEffect(() => {
    if (!panelOpen) return;
    const t = setTimeout(() => markAllAsRead(), 3000);
    return () => clearTimeout(t);
  }, [panelOpen, markAllAsRead]);

  return (
    <NotificationContext.Provider value={{
      notifications, unreadCount, summary, loading,
      panelOpen, openPanel, closePanel, togglePanel,
      markAsRead, markAllAsRead, refresh: fetchNotifications,
    }}>
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error('useNotifications must be used within NotificationProvider');
  return ctx;
}

export default NotificationContext;
