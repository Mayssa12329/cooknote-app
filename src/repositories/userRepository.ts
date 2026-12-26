/**
 * Dépôt des comptes utilisateurs : simule un serveur distant, 100 % local.
 *
 * Il est le seul module à manipuler les comptes stockés. Il introduit un délai
 * aléatoire (300–800 ms) pour reproduire le comportement d'un appel réseau et
 * permettre aux écrans de gérer l'état de chargement.
 *
 * Les écrans n'appellent jamais ce dépôt directement : ils passent par le
 * store Zustand `useAuthStore`.
 */
import { getJSON, setJSON } from '@/store/storage';
import type { User } from '@/types';
import { hashPassword, verifyPassword } from '@/utils/hash';

const USERS_KEY = 'auth:users';
const DELAY_MIN_MS = 300;
const DELAY_MAX_MS = 800;

/** Simule la latence d'un appel réseau. */
function networkDelay(): Promise<void> {
  const ms = DELAY_MIN_MS + Math.random() * (DELAY_MAX_MS - DELAY_MIN_MS);
  return new Promise(resolve => setTimeout(resolve, ms));
}

function readUsers(): User[] {
  return getJSON<User[]>(USERS_KEY) ?? [];
}

function writeUsers(users: User[]): void {
  setJSON(USERS_KEY, users);
}

/** Identifiant unique local (suffisant pour une application hors ligne). */
function createId(): string {
  return `u_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}

export interface CreateUserInput {
  name: string;
  email: string;
  password: string;
}

export const userRepository = {
  /** Recherche un compte par e-mail (comparaison insensible à la casse). */
  async findByEmail(email: string): Promise<User | null> {
    await networkDelay();
    const normalized = email.trim().toLowerCase();
    const users = readUsers();
    return users.find(user => user.email === normalized) ?? null;
  },

  /** Crée un compte. Renvoie `null` si l'e-mail est déjà utilisé. */
  async create(input: CreateUserInput): Promise<User | null> {
    await networkDelay();
    const normalized = input.email.trim().toLowerCase();
    const users = readUsers();

    if (users.some(user => user.email === normalized)) {
      return null;
    }

    const user: User = {
      id: createId(),
      name: input.name.trim(),
      email: normalized,
      passwordHash: hashPassword(input.password),
      createdAt: new Date().toISOString(),
    };

    writeUsers([...users, user]);
    return user;
  },

  /** Vérifie les identifiants. Renvoie l'utilisateur si le mot de passe est correct. */
  async authenticate(email: string, password: string): Promise<User | null> {
    const user = await this.findByEmail(email);
    if (user === null) {
      return null;
    }
    return verifyPassword(password, user.passwordHash) ? user : null;
  },
};
