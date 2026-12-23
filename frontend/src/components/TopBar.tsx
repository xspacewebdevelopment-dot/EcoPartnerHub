import React, { useState } from 'react';
import {
  Bell,
  Briefcase,
  CheckCircle2,
  LogOut,
  RotateCcw,
  ShieldAlert,
  ShoppingBag,
  UserCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

export const TopBar: React.FC = () => {
  const {
    currentUser,
    route,
    navigate,
    loginAsDemo,
    logout,
    notifications,
    markNotificationRead,
    resetDemoData,
    applications,
  } = useApp();

  const [showNotifs, setShowNotifs] = useState(false);

  const userNotifs = currentUser
    ? notifications.filter((n) => n.user_id === currentUser.user_id)
    : [];
  const unreadCount = userNotifs.filter((n) => !n.read).length;
  const pendingReviewCount = applications.filter(
    (a) => a.review_status === 'Under Review'
  ).length;

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
      <div className="mx-auto flex h-13 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Left: Brand & Portal Link */}
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => navigate(currentUser ? (currentUser.user_type === 'customer' && currentUser.account_status === 'Active' ? 'customer-dashboard' : 'login') : 'login')}
            className="flex items-center gap-2 text-left"
          >
            <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#06522E] text-white">
              <ShoppingBag className="h-4 w-4" />
            </div>
            <span className="font-heading text-sm font-bold text-slate-900">
              EcomPartnerHub
            </span>
          </button>

          <span className="hidden h-4 w-px bg-slate-200 sm:inline-block" />

          <button
            type="button"
            onClick={() => navigate('operations-review')}
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
              route === 'operations-review'
                ? 'bg-[#06522E] text-white'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Operations Review
            {pendingReviewCount > 0 && (
              <span className="ml-0.5 rounded-full bg-amber-500 px-1.5 py-0.2 text-[10px] font-bold text-white">
                {pendingReviewCount}
              </span>
            )}
          </button>
        </div>

        {/* Right: Demo Switcher + User Status + Notifications */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Quick Demo Switcher */}
          <div className="hidden items-center gap-1.5 md:flex">
            <span className="text-[11px] font-medium text-slate-400">Quick Demo:</span>
            <button
              type="button"
              onClick={() => loginAsDemo('usr_cust_demo')}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-600 hover:text-emerald-700"
            >
              <UserCheck className="h-3 w-3" /> Customer
            </button>
            <button
              type="button"
              onClick={() => loginAsDemo('usr_ag_review')}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-600 hover:text-emerald-700"
            >
              <Briefcase className="h-3 w-3" /> Agency (Review)
            </button>
            <button
              type="button"
              onClick={() => loginAsDemo('usr_ag_approved')}
              className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:border-emerald-600 hover:text-emerald-700"
            >
              <CheckCircle2 className="h-3 w-3" /> Agency (Approved)
            </button>
          </div>

          {currentUser && (
            <>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setShowNotifs((s) => !s)}
                  className="relative rounded-full p-1.5 text-slate-600 hover:bg-slate-100"
                  title="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {unreadCount > 0 && (
                    <span className="absolute top-0.5 right-0.5 h-2 w-2 rounded-full bg-emerald-600" />
                  )}
                </button>

                {showNotifs && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3 shadow-xl">
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">
                        Notifications ({userNotifs.length})
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowNotifs(false)}
                        className="text-[11px] text-slate-400 hover:text-slate-600"
                      >
                        Close
                      </button>
                    </div>
                    {userNotifs.length === 0 ? (
                      <p className="py-4 text-center text-xs text-slate-400">
                        No notifications yet.
                      </p>
                    ) : (
                      <div className="max-h-64 space-y-2 overflow-y-auto">
                        {userNotifs.map((n) => (
                          <div
                            key={n.id}
                            onClick={() => markNotificationRead(n.id)}
                            className={`cursor-pointer rounded-xl border p-2.5 text-xs transition ${
                              n.read
                                ? 'border-slate-100 bg-slate-50/50 text-slate-600'
                                : 'border-emerald-200 bg-emerald-50/60 text-slate-900'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <span className="font-semibold">{n.title}</span>
                              <span className="rounded bg-white px-1.5 py-0.5 text-[10px] font-medium text-slate-500 ring-1 ring-slate-200">
                                {n.channel}
                              </span>
                            </div>
                            <p className="mt-1 text-[11px] leading-snug text-slate-600">
                              {n.message}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="hidden items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-2.5 py-1 sm:flex">
                <span className="text-xs font-medium text-slate-700">
                  {currentUser.full_name}
                </span>
                <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-semibold text-emerald-800">
                  {currentUser.account_status}
                </span>
              </div>

              <button
                type="button"
                onClick={logout}
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          )}

          <button
            type="button"
            onClick={resetDemoData}
            title="Reset Demo Data"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </header>
  );
};
