import React from 'react';
import { Bell, CheckCheck, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';

interface NotificationDrawerProps {
  open: boolean;
  onClose: () => void;
}

export const NotificationDrawer: React.FC<NotificationDrawerProps> = ({ open, onClose }) => {
  const {
    notifications,
    markNotificationsRead,
    pushPermission,
    requestBrowserPushPermission,
  } = useStore();

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-900/50 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="flex h-full w-full max-w-md flex-col bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div className="flex items-center gap-2">
            <Bell className="h-5 w-5 text-sky-700" />
            <h2 className="text-base font-semibold text-slate-900">Alerts & Dispatch Log</h2>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={markNotificationsRead}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100"
            >
              <CheckCheck className="h-3.5 w-3.5" />
              Read all
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close notifications"
              className="flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="border-b border-slate-100 bg-slate-50 px-5 py-3 flex items-center justify-between gap-3">
          <span className="text-xs text-slate-600">
            Browser Push:{' '}
            <strong className="text-slate-900">
              {pushPermission === 'granted'
                ? 'Active'
                : pushPermission === 'denied'
                ? 'Blocked'
                : pushPermission === 'unsupported'
                ? 'In-App Only'
                : 'Off'}
            </strong>
          </span>
          {pushPermission === 'default' && (
            <button
              type="button"
              onClick={requestBrowserPushPermission}
              className="rounded-lg bg-sky-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-sky-800 whitespace-nowrap"
            >
              Enable Push
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2">
          {notifications.length === 0 ? (
            <div className="py-16 text-center text-xs text-slate-500">
              No notifications for this role yet.
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`rounded-xl p-3.5 transition-colors ${
                  n.read ? 'bg-white' : 'bg-sky-50/50'
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500">
                  <span className="font-medium text-sky-800">{n.channel}</span>
                  <span>{new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                </div>
                <p className="mt-1 text-sm font-semibold text-slate-900">{n.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-600">{n.body}</p>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};
