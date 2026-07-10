// Replace this with your actual live production application backend URL:
export const BACKEND_URL = "https://ais-pre-cwaffez5xn2gesskbsonv7-294816980518.europe-west1.run.app";

async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${BACKEND_URL}${endpoint}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP error! status: ${response.status}`);
  }
  return response.json();
}

export const adminApi = {
  getSettings: () => apiFetch<any>("/api/settings"),
  saveSettings: (settings: any) =>
    apiFetch<any>("/api/settings", {
      method: "POST",
      body: JSON.stringify(settings),
    }),
  getUsers: () => apiFetch<any[]>("/api/users"),
  getWithdrawals: () => apiFetch<any[]>("/api/withdrawals"),
  updateWithdrawal: (id: string, status: "approved" | "rejected", txHash?: string, note?: string) =>
    apiFetch<any>("/api/withdrawals/status", {
      method: "POST",
      body: JSON.stringify({ id, status, txHash, note }),
    }),
  getDeposits: () => apiFetch<any[]>("/api/deposits"),
  updateDeposit: (id: string, status: "approved" | "rejected") =>
    apiFetch<any>("/api/deposits/status", {
      method: "POST",
      body: JSON.stringify({ id, status }),
    }),
  getReports: () => apiFetch<any[]>("/api/reports"),
  dismissReport: (id: string) =>
    apiFetch<any>("/api/reports/dismiss", {
      method: "POST",
      body: JSON.stringify({ id }),
    }),
  deletePost: (postId: string) =>
    apiFetch<any>(`/api/posts/delete`, {
      method: "POST",
      body: JSON.stringify({ postId }),
    }),
  toggleBlockUser: (userId: string) =>
    apiFetch<any>("/api/user/toggle-block", {
      method: "POST",
      body: JSON.stringify({ userId }),
    }),
  adjustUserBalances: (userId: string, action: "add" | "deduct", amount: number, walletType: "crd" | "ton") =>
    apiFetch<any>("/api/user/adjust-balances", {
      method: "POST",
      body: JSON.stringify({ userId, action, amount, walletType }),
    }),
  broadcastAnnouncement: (text: string) =>
    apiFetch<any>("/api/admin/broadcast", {
      method: "POST",
      body: JSON.stringify({ text }),
    }),
  getNotificationLogs: () => apiFetch<any[]>("/api/notifications/logs"),
};
