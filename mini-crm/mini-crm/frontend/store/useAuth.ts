import { create } from 'zustand';
import { api } from '@/lib/api';

type User = { email: string; name: string; role: 'admin'|'agent' };
type State = {
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
};

export const useAuth = create<State>((set) => ({
  user: null,
  login: async (email, password) => {
    const data = await api('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    set({ user: data.user });
  },
  logout: async () => {
    await api('/auth/logout', { method: 'POST' });
    set({ user: null });
    if (typeof window !== 'undefined') window.location.href = '/login';
  },
}));
