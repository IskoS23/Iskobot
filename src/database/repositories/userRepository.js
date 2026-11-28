/**
 * database/repositories/userRepository.js
 * Toutes les opérations liées à la table `users` passent par ce
 * fichier. Aucune commande ne doit importer `db` ou `schema`
 * directement pour manipuler des utilisateurs.
 */

import { eq, desc } from 'drizzle-orm';
import { db } from '../client.js';
import { users } from '../schema.js';

/**
 * Récupère un utilisateur, en le créant s'il n'existe pas encore.
 * @param {string} jid
 * @param {string} [name]
 */
export function getOrCreateUser(jid, name = null) {
  const existing = db.select().from(users).where(eq(users.jid, jid)).get();
  if (existing) return existing;

  db.insert(users).values({ jid, name, createdAt: new Date() }).run();
  return db.select().from(users).where(eq(users.jid, jid)).get();
}

/**
 * Ajoute de l'XP et calcule le niveau (formule simple : niveau = racine de xp/100).
 * @param {string} jid
 * @param {number} amount
 * @param {string} [name] - nom WhatsApp connu, enregistré s'il manquait
 * @returns {{ user: object, leveledUp: boolean }}
 */
export function addXp(jid, amount, name = null) {
  const user = getOrCreateUser(jid, name);
  const currentName = name && name !== user.name ? name : user.name;

  if (currentName !== user.name) {
    db.update(users).set({ name: currentName }).where(eq(users.jid, jid)).run();
  }

  const newXp = user.xp + amount;
  const newLevel = Math.floor(Math.sqrt(newXp / 100)) + 1;
  const leveledUp = newLevel > user.level;

  db.update(users).set({ xp: newXp, level: newLevel }).where(eq(users.jid, jid)).run();

  return { user: { ...user, name: currentName, xp: newXp, level: newLevel }, leveledUp };
}

/**
 * @param {string} jid
 * @param {number} amount - positif pour créditer, négatif pour débiter
 * @returns {number} nouveau solde
 */
export function adjustBalance(jid, amount) {
  const user = getOrCreateUser(jid);
  const newBalance = Math.max(0, user.balance + amount);
  db.update(users).set({ balance: newBalance }).where(eq(users.jid, jid)).run();
  return newBalance;
}

/**
 * Tente de réclamer la récompense journalière.
 * @param {string} jid
 * @param {number} amount
 * @returns {{ success: boolean, balance: number, hoursRemaining?: number }}
 */
export function claimDaily(jid, amount) {
  const user = getOrCreateUser(jid);
  const now = Date.now();
  const DAY_MS = 24 * 60 * 60 * 1000;

  if (user.lastDailyAt && now - new Date(user.lastDailyAt).getTime() < DAY_MS) {
    const hoursRemaining = Math.ceil(
      (DAY_MS - (now - new Date(user.lastDailyAt).getTime())) / (60 * 60 * 1000),
    );
    return { success: false, balance: user.balance, hoursRemaining };
  }

  const newBalance = user.balance + amount;
  db.update(users).set({ balance: newBalance, lastDailyAt: new Date(now) }).where(eq(users.jid, jid)).run();
  return { success: true, balance: newBalance };
}

/**
 * Classement des utilisateurs par XP ou par solde.
 * @param {'xp'|'balance'} field
 * @param {number} limit
 */
export function getLeaderboard(field = 'xp', limit = 10) {
  const column = field === 'balance' ? users.balance : users.xp;
  return db.select().from(users).orderBy(desc(column)).limit(limit).all();
}
