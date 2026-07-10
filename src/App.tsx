import React, { useState, useEffect } from 'react';
import { 
  Settings, Users, ArrowUpRight, ArrowDownLeft, ShieldAlert, 
  Send, Sparkles, Check, X, RefreshCw, AlertCircle, Ban, Search, Coins, HelpCircle
} from 'lucide-react';
import { adminApi, BACKEND_URL } from './api';

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'settings' | 'users' | 'withdrawals' | 'deposits' | 'reports'>('overview');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // States
  const [settings, setSettings] = useState<any>({});
  const [users, setUsers] = useState<any[]>([]);
  const [withdrawals, setWithdrawals] = useState<any[]>([]);
  const [deposits, setDeposits] = useState<any[]>([]);
  const [reports, setReports] = useState<any[]>([]);
  const [logs, setLogs] = useState<any[]>([]);

  // Action Inputs
  const [announcement, setAnnouncement] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [txHashes, setTxHashes] = useState<Record<string, string>>({});
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [adjustAmounts, setAdjustAmounts] = useState<Record<string, string>>({});

  const loadAllData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [fetchedSettings, fetchedUsers, fetchedWithdrawals, fetchedDeposits, fetchedReports, fetchedLogs] = await Promise.all([
        adminApi.getSettings(),
        adminApi.getUsers(),
        adminApi.getWithdrawals(),
        adminApi.getDeposits(),
        adminApi.getReports(),
        adminApi.getNotificationLogs()
      ]);
      setSettings(fetchedSettings);
      setUsers(fetchedUsers);
      setWithdrawals(fetchedWithdrawals);
      setDeposits(fetchedDeposits);
      setReports(fetchedReports);
      setLogs(fetchedLogs);
    } catch (err: any) {
      setError(err.message || "Failed to connect to the backend server.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Save Settings Handler
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await adminApi.saveSettings(settings);
      alert("Settings updated successfully!");
      loadAllData();
    } catch (err: any) {
      alert("Failed to save settings: " + err.message);
    }
  };

  // Broadcast Handler
  const handleBroadcast = async () => {
    if (!announcement.trim()) return;
    try {
      await adminApi.broadcastAnnouncement(announcement);
      alert("Announcement broadcasted successfully to all users!");
      setAnnouncement('');
      loadAllData();
    } catch (err: any) {
      alert("Broadcast failed: " + err.message);
    }
  };

  // Adjust User Balances
  const handleAdjustBalance = async (userId: string, walletType: 'crd' | 'ton', action: 'add' | 'deduct') => {
    const amountStr = adjustAmounts[userId];
    const amount = parseFloat(amountStr);
    if (isNaN(amount) || amount <= 0) {
      alert("Please enter a valid amount greater than 0");
      return;
    }
    try {
      await adminApi.adjustUserBalances(userId, action, amount, walletType);
      alert("Balance adjusted successfully!");
      setAdjustAmounts(prev => ({ ...prev, [userId]: '' }));
      loadAllData();
    } catch (err: any) {
      alert("Failed to adjust balance: " + err.message);
    }
  };

  // Block User Handler
  const handleToggleBlock = async (userId: string) => {
    try {
      await adminApi.toggleBlockUser(userId);
      loadAllData();
    } catch (err: any) {
      alert("Failed to block/unblock user: " + err.message);
    }
  };

  // Withdrawal processing
  const handleProcessWithdrawal = async (id: string, status: 'approved' | 'rejected') => {
    const txHash = txHashes[id] || '';
    const note = adminNotes[id] || '';
    if (status === 'approved' && !txHash) {
      alert("Please enter a valid Transaction Hash for approved requests.");
      return;
    }
    try {
      await adminApi.updateWithdrawal(id, status, txHash, note);
      alert(`Withdrawal request successfully ${status}!`);
      loadAllData();
    } catch (err: any) {
      alert("Failed to update withdrawal: " + err.message);
    }
  };

  // Deposit Processing
  const handleProcessDeposit = async (id: string, status: 'approved' | 'rejected') => {
    try {
      await adminApi.updateDeposit(id, status);
      alert(`Deposit request successfully ${status}!`);
      loadAllData();
    } catch (err: any) {
      alert("Failed to update deposit status: " + err.message);
    }
  };

  // Report Actions
  const handleDismissReport = async (id: string) => {
    try {
      await adminApi.dismissReport(id);
      loadAllData();
    } catch (err: any) {
      alert("Failed to dismiss report: " + err.message);
    }
  };

  const handleDeleteReportedPost = async (postId: string, reportId: string) => {
    try {
      await adminApi.deletePost(postId);
      await adminApi.dismissReport(reportId);
      alert("Post deleted and report resolved successfully.");
      loadAllData();
    } catch (err: any) {
      alert("Failed to delete reported post: " + err.message);
    }
  };

  const filteredUsers = users.filter(u => 
    u.username.toLowerCase().includes(searchQuery.toLowerCase()) || 
    u.id.includes(searchQuery)
  );

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      {/* Header */}
      <header className="border-b border-slate-900 bg-slate-900/40 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-indigo-600 p-2 rounded-xl text-white shadow-lg shadow-indigo-500/20">
              <Settings className="w-6 h-6 animate-spin-slow" />
            </div>
            <div>
              <h1 className="text-lg font-black tracking-tight text-white flex items-center gap-2">
                Ecosystem Control Panel <span className="text-[10px] bg-indigo-500/10 text-indigo-400 px-2 py-0.5 rounded-full font-bold">Admin Standalone</span>
              </h1>
              <p className="text-xs text-slate-400">Target Backend: <span className="font-mono text-[10px] text-indigo-300">{BACKEND_URL}</span></p>
            </div>
          </div>
          <button 
            onClick={loadAllData} 
            disabled={loading}
            className="flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-slate-300 px-4 py-2 rounded-xl text-sm font-bold border border-slate-800 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>
      </header>

      {/* Main Container */}
      <div className="max-w-7xl mx-auto px-6 py-8 flex flex-col md:flex-row gap-8">
        
        {/* Navigation Sidebar */}
        <aside className="w-full md:w-64 shrink-0 flex flex-col gap-2">
          {[
            { id: 'overview', label: 'Dashboard Overview', icon: Sparkles },
            { id: 'settings', label: 'Ecosystem Settings', icon: Settings },
            { id: 'users', label: 'Users & Balances', icon: Users },
            { id: 'withdrawals', label: 'Withdrawal Requests', icon: ArrowUpRight, badge: withdrawals.filter(w => w.status === 'pending').length },
            { id: 'deposits', label: 'Verification Deposits', icon: ArrowDownLeft, badge: deposits.filter(d => d.status === 'pending').length },
            { id: 'reports', label: 'Reported Content', icon: ShieldAlert, badge: reports.length }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center justify-between w-full p-3.5 rounded-xl text-sm font-bold transition-all border ${
                  activeTab === tab.id 
                    ? 'bg-indigo-600 text-white border-indigo-500 shadow-md shadow-indigo-500/10' 
                    : 'bg-slate-900/40 text-slate-400 hover:text-slate-200 border-transparent hover:bg-slate-900'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </div>
                {tab.badge !== undefined && tab.badge > 0 && (
                  <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full font-extrabold animate-pulse">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </aside>

        {/* Dynamic Workspace */}
        <main className="flex-1 min-w-0">
          {error && (
            <div className="mb-6 p-4 bg-rose-500/10 border border-rose-500/20 text-rose-400 rounded-2xl flex items-start gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm">Backend Connectivity Error</p>
                <p className="text-xs text-rose-400/80 mt-1">{error}</p>
              </div>
            </div>
          )}

          {/* OVERVIEW TAB */}
          {activeTab === 'overview' && (
            <div className="flex flex-col gap-8">
              {/* Stats Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-900 flex flex-col gap-1">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Ecosystem Members</span>
                  <span className="text-3xl font-black text-white mt-2">{users.length}</span>
                </div>
                <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-900 flex flex-col gap-1">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pending Withdrawals</span>
                  <span className="text-3xl font-black text-indigo-400 mt-2">
                    {withdrawals.filter(w => w.status === 'pending').length}
                  </span>
                </div>
                <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-900 flex flex-col gap-1">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Pending Depositors</span>
                  <span className="text-3xl font-black text-amber-400 mt-2">
                    {deposits.filter(d => d.status === 'pending').length}
                  </span>
                </div>
              </div>

              {/* Broadcast Center */}
              <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-900 flex flex-col gap-4">
                <div>
                  <h3 className="text-base font-black text-white">Interactive Announcements</h3>
                  <p className="text-xs text-slate-400 mt-1">Broadcast high-priority notifications live into user-client feeds instantly.</p>
                </div>
                <textarea
                  value={announcement}
                  onChange={(e) => setAnnouncement(e.target.value)}
                  placeholder="Enter announcement body text here..."
                  className="w-full bg-slate-950 border border-slate-900 rounded-xl p-4 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 h-24"
                />
                <button
                  onClick={handleBroadcast}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-5 py-2.5 rounded-xl text-xs flex items-center gap-2 self-start transition-all cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  Broadcast Live Announcement
                </button>
              </div>

              {/* Activity Logs */}
              <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-900 flex flex-col gap-4">
                <h3 className="text-base font-black text-white">Live Operations Log</h3>
                <div className="max-h-60 overflow-y-auto border border-slate-900 rounded-xl bg-slate-950 p-4 font-mono text-[11px] text-slate-400 flex flex-col gap-2">
                  {logs.length === 0 ? (
                    <span className="text-slate-600">No operational activities logged in this cycle.</span>
                  ) : (
                    logs.map((log) => (
                      <div key={log.id} className="border-b border-slate-900/50 pb-1.5 last:border-0">
                        <span className="text-indigo-400">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{" "}
                        <span className="text-indigo-300">[{log.type}]</span>: {log.message}
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          )}

          {/* SETTINGS TAB */}
          {activeTab === 'settings' && (
            <form onSubmit={handleSaveSettings} className="bg-slate-900/40 p-6 rounded-2xl border border-slate-900 flex flex-col gap-6">
              <div>
                <h3 className="text-base font-black text-white">Global Ecosystem Configurations</h3>
                <p className="text-xs text-slate-400 mt-1">Maintain and fine-tune system-wide variables, multiplier fees, and limits.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Task Completion Reward (Credits)</label>
                  <input
                    type="number"
                    value={settings.taskReward || 0}
                    onChange={(e) => setSettings({ ...settings, taskReward: parseInt(e.target.value) })}
                    className="bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Ad Watch Reward (Credits)</label>
                  <input
                    type="number"
                    value={settings.adsReward || 0}
                    onChange={(e) => setSettings({ ...settings, adsReward: parseInt(e.target.value) })}
                    className="bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Liker Reward Rate (Gram/Like)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={settings.likerLikeReward || 0.001}
                    onChange={(e) => setSettings({ ...settings, likerLikeReward: parseFloat(e.target.value) })}
                    className="bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Post Creator Reward Rate (Gram/Like)</label>
                  <input
                    type="number"
                    step="0.0001"
                    value={settings.creatorLikeReward || 0.0015}
                    onChange={(e) => setSettings({ ...settings, creatorLikeReward: parseFloat(e.target.value) })}
                    className="bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Minimum Withdrawal Amount (Gram)</label>
                  <input
                    type="number"
                    step="0.1"
                    value={settings.minWithdraw || 0}
                    onChange={(e) => setSettings({ ...settings, minWithdraw: parseFloat(e.target.value) })}
                    className="bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Withdrawal Fee (%)</label>
                  <input
                    type="number"
                    value={settings.withdrawalFee || 0}
                    onChange={(e) => setSettings({ ...settings, withdrawalFee: parseInt(e.target.value) })}
                    className="bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-slate-400">Post Cost (Credits)</label>
                  <input
                    type="number"
                    value={settings.postCost || 0}
                    onChange={(e) => setSettings({ ...settings, postCost: parseInt(e.target.value) })}
                    className="bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
                <div className="flex flex-col gap-1.5 flex-1">
                  <label className="text-xs font-bold text-slate-400">Top-up Receiver Wallet Address (Gram)</label>
                  <input
                    type="text"
                    value={settings.topUpWalletAddress || ''}
                    onChange={(e) => setSettings({ ...settings, topUpWalletAddress: e.target.value })}
                    className="bg-slate-950 border border-slate-900 rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-indigo-500 font-mono text-indigo-300"
                    placeholder="Enter admin wallet..."
                  />
                </div>
              </div>

              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-500 text-white font-bold px-6 py-2.5 rounded-xl text-xs self-start transition-all cursor-pointer"
              >
                Save System Configs
              </button>
            </form>
          )}

          {/* USERS TAB */}
          {activeTab === 'users' && (
            <div className="bg-slate-900/40 p-6 rounded-2xl border border-slate-900 flex flex-col gap-6">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-black text-white">Ecosystem Member Balances</h3>
                  <p className="text-xs text-slate-400 mt-1">Directly view statuses, toggling restriction modes, and adjusting balances manually.</p>
                </div>
                <div className="relative w-full sm:w-64">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search username or ID..."
                    className="w-full bg-slate-950 border border-slate-900 rounded-xl pl-10 pr-4 py-2 text-xs focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className
