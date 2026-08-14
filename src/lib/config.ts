import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { homedir } from 'node:os';

/**
 * Config management — stores API key in ~/.aiapikey/config.json
 */

interface Config {
  apiKey?: string;
}

const CONFIG_DIR = join(homedir(), '.aiapikey');
const CONFIG_FILE = join(CONFIG_DIR, 'config.json');

/** Fixed API base URL — this is the only server for aiapikey. */
const BASE_URL = 'https://aiapikey.ai';

export function getConfig(): Config {
  if (!existsSync(CONFIG_FILE)) return {};
  try {
    return JSON.parse(readFileSync(CONFIG_FILE, 'utf-8'));
  } catch {
    return {};
  }
}

export function saveConfig(config: Config): void {
  mkdirSync(CONFIG_DIR, { recursive: true });
  writeFileSync(CONFIG_FILE, JSON.stringify(config, null, 2));
}

export function getApiKey(): string | undefined {
  return process.env.AIAPIKEY_API_KEY || getConfig().apiKey;
}

export function getBaseUrl(): string {
  return BASE_URL;
}
