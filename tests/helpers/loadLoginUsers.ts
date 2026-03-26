import fs from 'fs';
import path from 'path';

export type LoginUsersJson = {
  globalsqaBanking: {
    /**
     * Default customer for banking tests (exact dropdown label).
     * Use `getBankingCustomer(users)` or `.customerDisplayName` in specs.
     */
    customerDisplayName: string;
    /**
     * Optional extra customers keyed by name — same dropdown labels.
     * Example: `"customers": { "manager": "Albus Dumbledore" }`
     * Then: `getBankingCustomer(loginUsers, 'manager')`
     */
    customers?: Record<string, string>;
  };
};

const DATA_DIR = path.join(process.cwd(), 'test-data');
const USERS_FILE = 'login-users.json';

/**
 * Reads `test-data/login-users.json` (gitignored). Copy from `login-users.example.json`.
 */
export function loadLoginUsers(): LoginUsersJson {
  const fullPath = path.join(DATA_DIR, USERS_FILE);
  if (!fs.existsSync(fullPath)) {
    throw new Error(
      `Missing ${fullPath}. Copy test-data/login-users.example.json to test-data/login-users.json and set globalsqaBanking.customerDisplayName.`,
    );
  }

  const parsed = JSON.parse(fs.readFileSync(fullPath, 'utf-8')) as LoginUsersJson;
  const name = parsed.globalsqaBanking?.customerDisplayName?.trim();
  if (!name) {
    throw new Error(
      `test-data/login-users.json: set globalsqaBanking.customerDisplayName to a non-empty string.`,
    );
  }

  return parsed;
}

/**
 * Resolves a banking customer label: keyed entry from `customers`, or the default `customerDisplayName`.
 */
export function getBankingCustomer(users: LoginUsersJson, key?: string): string {
  const g = users.globalsqaBanking;
  if (key) {
    const fromMap = g.customers?.[key]?.trim();
    if (fromMap) return fromMap;
    throw new Error(
      `test-data/login-users.json: no globalsqaBanking.customers["${key}"] (or it is empty).`,
    );
  }
  return g.customerDisplayName.trim();
}
