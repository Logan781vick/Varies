// Simple in-memory + localStorage vault state manager
export interface VaultUser {
  username: string;
  vaultKey: string;
  email?: string;
  recoveryPin?: string;
  isInstitution: boolean;
  institutionName?: string;
  institutionType?: string;
  institutionVaultKey?: string;
}

export interface DatabaseRecord {
  [key: string]: string | number;
}

export interface VaultDatabase {
  id: string;
  name: string;
  department: string;
  institutionType: string;
  createdAt: string;
  isPublic: boolean;
  records: DatabaseRecord[];
  fields: { name: string; type: string; options?: string[] }[];
}

const STORAGE_KEY = "varies_vault";

interface VaultState {
  users: VaultUser[];
  databases: VaultDatabase[];
  currentUser: string | null;
}

function loadState(): VaultState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { users: [], databases: [], currentUser: null };
}

function saveState(state: VaultState) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function generateVaultKey(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function registerUser(user: VaultUser): { success: boolean; error?: string } {
  const state = loadState();
  if (state.users.find((u) => u.username === user.username)) {
    return { success: false, error: "Username already exists" };
  }
  state.users.push(user);
  state.currentUser = user.username;
  saveState(state);
  return { success: true };
}

export function loginUser(username: string, vaultKey: string): { success: boolean; user?: VaultUser; error?: string } {
  const state = loadState();
  const user = state.users.find((u) => u.username === username && u.vaultKey === vaultKey);
  if (!user) return { success: false, error: "Invalid credentials" };
  state.currentUser = username;
  saveState(state);
  return { success: true, user };
}

export function getCurrentUser(): VaultUser | null {
  const state = loadState();
  if (!state.currentUser) return null;
  return state.users.find((u) => u.username === state.currentUser) || null;
}

export function logout() {
  const state = loadState();
  state.currentUser = null;
  saveState(state);
}

export function getUserDatabases(username: string): VaultDatabase[] {
  const state = loadState();
  return state.databases.filter(
    (db) => db.records !== undefined // all DBs visible for now
  );
}

export function createDatabase(db: VaultDatabase) {
  const state = loadState();
  state.databases.push(db);
  saveState(state);
}

export function updateDatabase(id: string, records: DatabaseRecord[], fields?: FieldDef[]) {
  const state = loadState();
  const db = state.databases.find((d) => d.id === id);
  if (db) {
    db.records = records;
    if (fields) {
      db.fields = fields;
    }
    saveState(state);
  }
}

export function getAllDatabases(): VaultDatabase[] {
  return loadState().databases;
}

export function deleteDatabase(id: string) {
  const state = loadState();
  state.databases = state.databases.filter((d) => d.id !== id);
  saveState(state);
}
