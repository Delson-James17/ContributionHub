import { api } from "./axiosClient";

export interface WalletInfo {
  balance: number;
}

export interface WalletHistoryItem {
  id: string;
  amount: number;
  type: "deduction" | "deposit";
  description: string;
  date: string;
}

export const walletApi = {
  getBalance: () => api.get<WalletInfo>("/wallet"),
  getHistory: () => api.get<WalletHistoryItem[]>("/wallet/history"),
};
