import * as fs from 'fs';
import * as path from 'path';
import { parsePsd } from './parser';
import { PsdJson, LayerInfo, TextInfo, TextOutline, Transform } from './types';

export { PsdJson, LayerInfo, TextInfo, TextOutline, Transform };

/**
 * Convert a PSD file to JSON
 * @param filePath Path to the PSD file
 * @returns Promise<PsdJson> JSON representation of the PSD
 */
export async function psdToJson(filePath: string): Promise<PsdJson> {
  const buffer = await fs.promises.readFile(filePath);
  const result = parsePsd(buffer);
  result.name = path.basename(filePath, path.extname(filePath));
  return result;
}

/**
 * Convert a PSD buffer to JSON (sync)
 * @param buffer Buffer containing PSD data
 * @param name Optional name for the document
 * @returns PsdJson JSON representation of the PSD
 */
export function psdBufferToJson(buffer: Buffer, name?: string): PsdJson {
  const result = parsePsd(buffer);
  if (name) {
    result.name = name;
  }
  return result;
}
