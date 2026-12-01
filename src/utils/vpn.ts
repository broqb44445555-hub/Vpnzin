import { VpnServer } from '../data/servers';

export interface UnlockPayload {
  url: string;
  note?: string;
  expiresAt?: number | null;
  oneTime?: boolean;
  tokenId?: string;
  createdAt?: number;
}

const ADMIN_PIN_STORAGE_KEY = 'sopheak_vpn_admin_pin_v1';
const CONSUMED_TOKENS_KEY = 'sopheak_vpn_consumed_tokens_v1';
export const DEFAULT_ADMIN_PIN = '1234';

/**
 * UTF-8 safe standard Base64 encoder (handles Khmer & emoji cleanly).
 */
export function utf8ToBase64(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

/**
 * UTF-8 safe standard Base64 decoder.
 */
export function base64ToUtf8(b64: string): string {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * URL-safe Base64 encoding for ?unlock=<payload>.
 */
export function utf8ToBase64Url(input: string): string {
  return utf8ToBase64(input)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

/**
 * Accepts both URL-safe Base64 and standard Base64 strings.
 */
export function base64UrlToUtf8(input: string): string {
  let normalized = input.trim().replace(/-/g, '+').replace(/_/g, '/');
  const pad = normalized.length % 4;
  if (pad === 2) normalized += '==';
  else if (pad === 3) normalized += '=';
  return base64ToUtf8(normalized);
}

/**
 * Encodes an UnlockPayload object into a compact Base64URL string.
 */
export function encodeUnlockPayload(payload: UnlockPayload): string {
  const json = JSON.stringify(payload);
  return utf8ToBase64Url(json);
}

/**
 * Decodes an UnlockPayload from a ?unlock= query parameter or #unlock= hash.
 */
export function decodeUnlockPayload(rawParam: string): UnlockPayload | null {
  try {
    const decoded = base64UrlToUtf8(decodeURIComponent(rawParam));
    const parsed = JSON.parse(decoded) as Partial<UnlockPayload>;
    if (typeof parsed.url === 'string' && parsed.url.trim().length > 0) {
      return {
        url: parsed.url,
        note: typeof parsed.note === 'string' ? parsed.note : '',
        expiresAt: typeof parsed.expiresAt === 'number' ? parsed.expiresAt : null,
        oneTime: Boolean(parsed.oneTime),
        tokenId: typeof parsed.tokenId === 'string' ? parsed.tokenId : undefined,
        createdAt: typeof parsed.createdAt === 'number' ? parsed.createdAt : undefined,
      };
    }
    return null;
  } catch {
    return null;
  }
}

/**
 * Copies text to clipboard with an automatic textarea fallback for sandboxed contexts.
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // Fall through to legacy fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    textarea.style.opacity = '0';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

/**
 * Builds a Base64 data URI containing one or multiple VPN configs (for V2box / Happ batch import).
 */
export function buildConfigDataUri(rawConfigText: string): string {
  const b64 = utf8ToBase64(rawConfigText.trim());
  return `data:text/plain;base64,${b64}`;
}

/**
 * Joins an array of VpnServer items into multi-line VLESS string.
 */
export function joinServersRaw(servers: VpnServer[]): string {
  return servers.map((s) => s.vlessUrl.trim()).join('\n');
}

/**
 * Smart Happ deep link builder.
 * - If config starts with `happ://`, navigate directly.
 * - Otherwise trigger `happ://add/${encodeURIComponent(config)}`.
 */
export function buildHappDeepLink(rawPayloadUrl: string): string {
  const trimmed = rawPayloadUrl.trim();
  if (/^happ:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `happ://add/${encodeURIComponent(trimmed)}`;
}

/**
 * Smart V2box deep link builder.
 * - If config starts with `http://` or `https://`, pass directly as subscription URL.
 * - Otherwise (raw vless://, vmess://, trojan://, multi-line nodes, or raw text), encode as
 *   Base64 data URI (`data:text/plain;base64,...`) and pass to `v2box://install-sub`.
 */
export function buildV2boxDeepLink(rawPayloadUrl: string, profileName = 'Sopheak VPN'): string {
  const trimmed = rawPayloadUrl.trim();
  const isHttpSub = /^https?:\/\//i.test(trimmed);
  const subUrl = isHttpSub ? trimmed : buildConfigDataUri(trimmed);
  const safeName = profileName.trim() || 'Sopheak VPN';
  return `v2box://install-sub?url=${encodeURIComponent(subUrl)}&name=${encodeURIComponent(safeName)}`;
}

/**
 * Trigger Happ import: copies raw payload to clipboard first (Happ auto-detects clipboard),
 * then navigates to the deep link.
 */
export async function triggerHappImport(rawPayloadUrl: string): Promise<{ copied: boolean; deepLink: string }> {
  const trimmed = rawPayloadUrl.trim();
  const copied = await copyToClipboard(trimmed);
  const deepLink = buildHappDeepLink(trimmed);
  window.location.href = deepLink;
  return { copied, deepLink };
}

/**
 * Trigger V2box import: copies payload to clipboard as safety fallback and triggers v2box://install-sub.
 */
export async function triggerV2boxImport(
  rawPayloadUrl: string,
  profileName = 'Sopheak VPN'
): Promise<{ copied: boolean; deepLink: string }> {
  const trimmed = rawPayloadUrl.trim();
  const copied = await copyToClipboard(trimmed);
  const deepLink = buildV2boxDeepLink(trimmed, profileName);
  window.location.href = deepLink;
  return { copied, deepLink };
}

/**
 * Detects a human-readable Khmer label for the payload format.
 */
export function detectConfigFormat(raw: string): {
  labelKm: string;
  nodeCount: number;
  kind: 'happ-deep' | 'http-sub' | 'vless-multi' | 'vless-single' | 'proxy-node' | 'happ-encrypted';
} {
  const trimmed = raw.trim();
  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  if (/^happ:\/\//i.test(trimmed)) {
    return { labelKm: 'លីង Happ ផ្ទាល់ (Happ Deep Link)', nodeCount: 1, kind: 'happ-deep' };
  }
  if (lines.length === 1 && /^https?:\/\//i.test(trimmed)) {
    return { labelKm: 'លីង Subscription (HTTP/HTTPS)', nodeCount: 1, kind: 'http-sub' };
  }
  const nodeLines = lines.filter((l) => /^(vless|vmess|trojan|ss|ssr|hy2|hysteria2|tuic):\/\//i.test(l));
  if (nodeLines.length > 1) {
    return {
      labelKm: `កញ្ចប់ម៉ាស៊ីនមេច្រើន (${nodeLines.length} Nodes)`,
      nodeCount: nodeLines.length,
      kind: 'vless-multi',
    };
  }
  if (nodeLines.length === 1) {
    const proto = nodeLines[0].split('://')[0].toUpperCase();
    return { labelKm: `កូដម៉ាស៊ីនមេ ${proto}`, nodeCount: 1, kind: 'vless-single' };
  }
  return {
    labelKm: 'កូដអ៊ិនគ្រីប Happ / Raw Config',
    nodeCount: lines.length || 1,
    kind: 'happ-encrypted',
  };
}

/**
 * Admin PIN persistence helpers.
 */
export function getStoredAdminPin(): string {
  try {
    return localStorage.getItem(ADMIN_PIN_STORAGE_KEY) || DEFAULT_ADMIN_PIN;
  } catch {
    return DEFAULT_ADMIN_PIN;
  }
}

export function setStoredAdminPin(newPin: string): void {
  try {
    localStorage.setItem(ADMIN_PIN_STORAGE_KEY, newPin);
  } catch {
    // ignore storage errors
  }
}

/**
 * One-time token consumption tracking (per-browser localStorage enforcement).
 */
export function isOneTimeTokenConsumed(tokenId?: string): boolean {
  if (!tokenId) return false;
  try {
    const raw = localStorage.getItem(CONSUMED_TOKENS_KEY);
    if (!raw) return false;
    const list = JSON.parse(raw) as string[];
    return Array.isArray(list) && list.includes(tokenId);
  } catch {
    return false;
  }
}

export function markOneTimeTokenConsumed(tokenId?: string): void {
  if (!tokenId) return;
  try {
    const raw = localStorage.getItem(CONSUMED_TOKENS_KEY);
    const list = raw ? (JSON.parse(raw) as string[]) : [];
    if (!list.includes(tokenId)) {
      list.push(tokenId);
      localStorage.setItem(CONSUMED_TOKENS_KEY, JSON.stringify(list.slice(-100)));
    }
  } catch {
    // ignore storage errors
  }
}

/**
 * Generates a short random token ID for one-time unlock links.
 */
export function generateTokenId(): string {
  const bytes = new Uint8Array(6);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * Extracts ?unlock=... from window.location.search or #unlock=... from hash.
 */
export function getUnlockParamFromUrl(): string | null {
  const searchParams = new URLSearchParams(window.location.search);
  const queryVal = searchParams.get('unlock');
  if (queryVal && queryVal.trim().length > 0) {
    return queryVal.trim();
  }
  if (window.location.hash) {
    const hash = window.location.hash.replace(/^#/, '');
    const hashParams = new URLSearchParams(hash);
    const hashVal = hashParams.get('unlock');
    if (hashVal && hashVal.trim().length > 0) {
      return hashVal.trim();
    }
  }
  return null;
}

/**
 * Builds the full shareable unlock URL for an encoded payload.
 */
export function buildShareableUnlockUrl(payload: UnlockPayload): string {
  const encoded = encodeUnlockPayload(payload);
  const base = `${window.location.origin}${window.location.pathname}`;
  return `${base}?unlock=${encoded}`;
}
