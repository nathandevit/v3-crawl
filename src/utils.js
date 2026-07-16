import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

export const USER_AGENT =
  'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126 Safari/537.36';

export const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function splitCsv(value) {
  return String(value)
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function cleanText(value) {
  return (value || '').replace(/\s+/g, ' ').trim();
}

export function absoluteUrl(url, baseUrl) {
  return url ? new URL(url, baseUrl).href : null;
}

export function parsePrice(value) {
  const digits = cleanText(value).replace(/[^\d]/g, '');
  return digits ? Number(digits) : null;
}

export function coerce(value) {
  const text = String(value ?? '').trim();
  if (!text) return undefined;
  if (text === 'true') return true;
  if (text === 'false') return false;
  if (text === 'null') return null;
  if (!Number.isNaN(Number(text))) return Number(text);
  try {
    return JSON.parse(text);
  } catch {
    return value;
  }
}

export function applyObjectFilter(target, rawFilter) {
  const index = rawFilter.indexOf('=');
  if (index === -1) throw new Error(`Invalid --filter "${rawFilter}". Use key=value.`);

  const key = rawFilter.slice(0, index).trim();
  if (!key) throw new Error(`Invalid --filter "${rawFilter}". Key is empty.`);

  const value = coerce(rawFilter.slice(index + 1));
  target[key] = Object.hasOwn(target, key)
    ? [...(Array.isArray(target[key]) ? target[key] : [target[key]]), value]
    : value;
}

export function appendParam(params, key, value) {
  if (Array.isArray(value)) {
    value.forEach((item) => appendParam(params, key, item));
  } else if (value !== undefined && value !== null && value !== '') {
    params.append(key, String(value));
  }
}

export function applyParamFilter(params, rawFilter) {
  const index = rawFilter.indexOf('=');
  if (index === -1) throw new Error(`Invalid --filter "${rawFilter}". Use key=value.`);

  const key = rawFilter.slice(0, index).trim();
  if (!key) throw new Error(`Invalid --filter "${rawFilter}". Key is empty.`);

  appendParam(params, key, coerce(rawFilter.slice(index + 1)));
}

export function parseJsonOption(raw, optionName) {
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid ${optionName}: ${error.message}`);
  }
}

export function compactData(value) {
  if (Array.isArray(value)) {
    return value
      .map(compactData)
      .filter((item) => item !== undefined && !(Array.isArray(item) && item.length === 0));
  }

  if (!value || typeof value !== 'object') return value;

  const output = {};
  for (const [key, item] of Object.entries(value)) {
    const compacted = compactData(item);
    const isEmptyArray = Array.isArray(compacted) && compacted.length === 0;
    const isEmptyObject =
      compacted &&
      typeof compacted === 'object' &&
      !Array.isArray(compacted) &&
      Object.keys(compacted).length === 0;

    if (compacted !== null && compacted !== undefined && compacted !== '' && !isEmptyArray && !isEmptyObject) {
      output[key] = compacted;
    }
  }
  return output;
}

export async function saveJson(outputDir, basename, rows) {
  const dir = path.resolve(outputDir);
  await mkdir(dir, { recursive: true });

  const jsonPath = path.join(dir, `${basename}.json`);
  const compactRows = compactData(rows);

  await writeFile(jsonPath, JSON.stringify(compactRows, null, 2), 'utf8');

  console.log(`Saved ${compactRows.length} tours`);
  console.log(`JSON: ${jsonPath}`);
}
