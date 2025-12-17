import { psdToJson } from './src';
import { writeFile, mkdir } from 'fs/promises';
import { dirname } from 'path';

async function main() {
  try {
    const json = await psdToJson('./test/popup.psd');
    const outputPath = './output/popup.json';

    // Create output directory if it doesn't exist
    await mkdir(dirname(outputPath), { recursive: true });

    // Write JSON to file
    await writeFile(outputPath, JSON.stringify(json, null, 2), 'utf-8');

    console.log(`Successfully saved to ${outputPath}`);
  } catch (err) {
    console.error('Error:', err);
  }
}

main();
