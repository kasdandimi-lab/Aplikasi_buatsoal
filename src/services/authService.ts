/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { UserProfile } from '../types';

const AUTH_USER_KEY = 'apal_mobile_current_user';
const USERS_LIST_KEY = 'apal_mobile_registered_users';

const DEFAULT_USER: UserProfile = {
  id: 'usr-guru-01',
  name: 'Kasdan Dimi, M.Pd.',
  nip: '19850712 201001 1 008',
  institution: 'SMA Negeri Unggulan 1',
  email: 'kasdandimi@gmail.com',
  pin: '1234',
  role: 'Guru',
  avatarColor: '#EE4D2D',
  createdAt: new Date().toISOString(),
  lastLogin: new Date().toISOString(),
};

export const getStoredUsers = (): UserProfile[] => {
  try {
    const raw = localStorage.getItem(USERS_LIST_KEY);
    if (!raw) {
      const initial = [DEFAULT_USER];
      localStorage.setItem(USERS_LIST_KEY, JSON.stringify(initial));
      return initial;
    }
    return JSON.parse(raw);
  } catch {
    return [DEFAULT_USER];
  }
};

export const getCurrentUser = (): UserProfile => {
  try {
    const raw = localStorage.getItem(AUTH_USER_KEY);
    if (!raw) {
      const defaultU = getStoredUsers()[0] || DEFAULT_USER;
      localStorage.setItem(AUTH_USER_KEY, JSON.stringify(defaultU));
      return defaultU;
    }
    return JSON.parse(raw);
  } catch {
    return DEFAULT_USER;
  }
};

export const setCurrentUser = (user: UserProfile): void => {
  localStorage.setItem(AUTH_USER_KEY, JSON.stringify(user));
  // Update in user list as well
  const users = getStoredUsers();
  const idx = users.findIndex(u => u.id === user.id);
  if (idx !== -1) {
    users[idx] = { ...user, lastLogin: new Date().toISOString() };
    localStorage.setItem(USERS_LIST_KEY, JSON.stringify(users));
  }
};

export const loginWithPinOrEmail = (emailOrName: string, pin: string): { success: boolean; user?: UserProfile; message?: string } => {
  const users = getStoredUsers();
  const found = users.find(
    u => (u.email.toLowerCase() === emailOrName.toLowerCase() || u.name.toLowerCase() === emailOrName.toLowerCase()) && u.pin === pin
  );

  if (found) {
    const updated = { ...found, lastLogin: new Date().toISOString() };
    setCurrentUser(updated);
    return { success: true, user: updated };
  }

  // Check if user exists but PIN wrong
  const emailMatch = users.find(u => u.email.toLowerCase() === emailOrName.toLowerCase());
  if (emailMatch) {
    return { success: false, message: 'PIN keamanan salah. Coba lagi.' };
  }

  return { success: false, message: 'Pengguna tidak ditemukan. Silakan buat akun baru.' };
};

export const registerNewUser = (profileData: {
  name: string;
  email: string;
  institution: string;
  nip?: string;
  pin: string;
  role: 'Guru' | 'Pendidik' | 'Admin';
}): UserProfile => {
  const users = getStoredUsers();
  const colors = ['#EE4D2D', '#FF5722', '#F97316', '#EA580C', '#C2410C'];
  const avatarColor = colors[Math.floor(Math.random() * colors.length)];

  const newUser: UserProfile = {
    id: `usr-${Date.now()}`,
    name: profileData.name.trim(),
    email: profileData.email.trim(),
    institution: profileData.institution.trim(),
    nip: profileData.nip?.trim() || '-',
    pin: profileData.pin || '1234',
    role: profileData.role || 'Guru',
    avatarColor,
    createdAt: new Date().toISOString(),
    lastLogin: new Date().toISOString(),
  };

  users.push(newUser);
  localStorage.setItem(USERS_LIST_KEY, JSON.stringify(users));
  setCurrentUser(newUser);
  return newUser;
};

export const logoutUser = (): void => {
  localStorage.removeItem(AUTH_USER_KEY);
};
