import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, extname, resolve } from 'node:path';

const pngSignature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
const jpegFrameMarkers = new Set([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);

function jpegSize(bytes) {
  // Frame headers follow the length-prefixed marker segments and precede scan data.
  let offset = 2;
  while (offset < bytes.length && bytes[offset] === 0xff) {
    while (bytes[offset] === 0xff) offset++;
    const marker = bytes[offset++];
    if (marker === 0xda || marker === 0xd9 || offset + 2 > bytes.length) break;
    if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) continue;
    const length = bytes.readUInt16BE(offset);
    if (length < 2 || offset + length > bytes.length) break;
    if (jpegFrameMarkers.has(marker) && length >= 8) {
      return [bytes.readUInt16BE(offset + 5), bytes.readUInt16BE(offset + 3)];
    }
    offset += length;
  }
}

function webpSize(bytes) {
  // A WebP image starts with either an extended canvas header or a VP8 frame.
  const type = bytes.toString('ascii', 12, 16);
  if (type === 'VP8X' && bytes.length >= 30) {
    return [1 + bytes.readUIntLE(24, 3), 1 + bytes.readUIntLE(27, 3)];
  }
  if (type === 'VP8L' && bytes.length >= 25 && bytes[20] === 0x2f) {
    const bits = bytes.readUInt32LE(21);
    return [1 + (bits & 0x3fff), 1 + ((bits >>> 14) & 0x3fff)];
  }
  if (type === 'VP8 ' && bytes.length >= 30 && bytes.readUIntBE(23, 3) === 0x9d012a) {
    return [bytes.readUInt16LE(26) & 0x3fff, bytes.readUInt16LE(28) & 0x3fff];
  }
}

function imageInfo(bytes) {
  if (bytes.length >= 24 && bytes.subarray(0, 8).equals(pngSignature) && bytes.toString('ascii', 12, 16) === 'IHDR') {
    return { type: 'image/png', size: [bytes.readUInt32BE(16), bytes.readUInt32BE(20)] };
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    return { type: 'image/jpeg', size: jpegSize(bytes) };
  }
  if (bytes.toString('ascii', 0, 4) === 'RIFF' && bytes.toString('ascii', 8, 12) === 'WEBP') {
    return { type: 'image/webp', size: webpSize(bytes) };
  }
  return {};
}

function object(value, field) {
  if (!value || Array.isArray(value) || typeof value !== 'object') throw new Error(`${field} must be an object.`);
  return value;
}

function textField(value, field, required = false) {
  if (value === undefined && !required) return undefined;
  if (typeof value !== 'string' || !value.trim()) throw new Error(`${field} must be non-empty text.`);
  return value.trim();
}

function loadCapture(value, field, imageRoot) {
  const data = object(value, field);
  const image = textField(data.image, `${field}.image`, true);
  const surface = textField(data.surface, `${field}.surface`);
  const state = textField(data.state, `${field}.state`);
  let viewport;
  if (data.viewport !== undefined) {
    const { width, height } = object(data.viewport, `${field}.viewport`);
    if (![width, height].every(dimension => Number.isSafeInteger(dimension) && dimension > 0)) {
      throw new Error(`${field}.viewport requires positive integer width and height.`);
    }
    viewport = [width, height];
  }

  let bytes;
  try {
    bytes = readFileSync(resolve(imageRoot, image));
  } catch (error) {
    return { surface, state, viewport, issue: `Image could not be read (${error.code ?? 'read error'}): ${image}` };
  }
  const { type, size } = imageInfo(bytes);
  if (!size?.every(dimension => dimension > 0)) {
    return { surface, state, viewport, issue: `Image header is unsupported or incomplete: ${image}. Use PNG, JPEG, or WebP.` };
  }
  return { surface, state, viewport, size, src: `data:${type};base64,${bytes.toString('base64')}` };
}

const escapeHtml = value => value.replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
const dimensions = pair => pair?.join(' × ');

function differences(before, after) {
  if (!before) return [];
  const findings = [];
  for (const [label, earlier, later] of [
    ['Surface', before.surface, after.surface],
    ['State', before.state, after.state],
    ['Viewport', dimensions(before.viewport), dimensions(after.viewport)],
    ['Image size', dimensions(before.size), dimensions(after.size)],
  ]) {
    if (earlier === later) continue;
    if (!earlier || !later) {
      if (label !== 'Image size') findings.push(`${label} is recorded for ${earlier ? 'Before' : 'After'} only.`);
      continue;
    }
    findings.push(`${label} differs (${earlier} → ${later}).`);
  }
  return findings;
}

function renderCapture(heading, capture, label) {
  if (!capture) return `<figure><figcaption>${heading}</figcaption><p class="message">Baseline unavailable.</p></figure>`;
  const metadata = [
    ['Surface', capture.surface],
    ['State', capture.state],
    ['Viewport', dimensions(capture.viewport)],
    ['Image size', dimensions(capture.size)],
  ].filter(([, value]) => value);
  const details = metadata.length ? `<dl>${metadata.map(([term, value]) => `<div><dt>${term}</dt><dd>${escapeHtml(value)}</dd></div>`).join('')}</dl>` : '';
  const evidence = capture.issue
    ? `<p class="message">${escapeHtml(capture.issue)}</p>`
    : `<img src="${capture.src}" width="${capture.size[0]}" height="${capture.size[1]}" alt="${escapeHtml(`${heading} — ${label}`)}">`;
  return `<figure><figcaption>${heading}</figcaption>${evidence}${details}</figure>`;
}

function renderReport(title, comparisons) {
  const entries = comparisons.map(({ label, note, before, after }) => {
    const findings = differences(before, after);
    const notices = findings.length ? `<ul class="message">${findings.map(finding => `<li>${escapeHtml(finding)}</li>`).join('')}</ul>` : '';
    return `<section><h2>${escapeHtml(label)}</h2>${note ? `<p class="note">${escapeHtml(note)}</p>` : ''}${notices}
  <div class="captures">
    ${renderCapture('Before', before, label)}
    ${renderCapture(before ? 'After' : 'Current', after, label)}
  </div>
</section>`;
  });
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
  * { box-sizing: border-box; }
  body { margin: 0; background: #f4f6f8; color: #18232c; font: 1rem/1.55 system-ui, sans-serif; }
  main { max-width: 84rem; margin: auto; padding: clamp(1rem, 4vw, 3rem); }
  h1, h2 { line-height: 1.2; overflow-wrap: anywhere; }
  h1 { margin: 0 0 1.5rem; font-size: clamp(1.6rem, 3vw, 2.5rem); }
  h2 { margin: 0 0 .75rem; font-size: 1.25rem; }
  section + section { margin-top: 2rem; }
  .note { margin: 0 0 .75rem; }
  .captures { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 1rem; align-items: start; }
  figure { margin: 0; padding: .875rem; border: 1px solid #d0d9e1; border-radius: .5rem; background: #fff; }
  figcaption { margin-bottom: .625rem; font-weight: 700; }
  img { display: block; max-width: 100%; height: auto; margin-inline: auto; }
  dl { display: flex; flex-wrap: wrap; gap: .25rem 1rem; margin: .625rem 0 0; font-size: .875rem; overflow-wrap: anywhere; }
  dl div { min-width: 0; }
  dt, dd { display: inline; margin: 0; }
  dt { font-weight: 650; }
  dt::after { content: " "; }
  .message { margin: 0 0 .75rem; padding: .5rem .75rem; border-left: 3px solid #b87514; background: #fff4dc; color: #562d03; overflow-wrap: anywhere; }
  ul.message { padding-inline-start: 1.75rem; }
  @media (max-width: 44rem) { .captures { grid-template-columns: minmax(0, 1fr); } }
</style>
</head>
<body>
<main>
<h1>${escapeHtml(title)}</h1>
${entries.join('\n')}
</main>
</body>
</html>
`;
}

function main([manifestArg, outputArg, ...rest]) {
  if (manifestArg === '--help' || manifestArg === '-h') {
    console.log('Usage: node compare.mjs <evidence.json> <comparison.html>');
    return;
  }
  if (!manifestArg || !outputArg || rest.length || extname(outputArg).toLowerCase() !== '.html') {
    throw new Error('Usage: node compare.mjs <evidence.json> <comparison.html>');
  }
  const manifestPath = resolve(manifestArg);
  const outputPath = resolve(outputArg);
  const samePath = process.platform === 'win32'
    ? manifestPath.toLowerCase() === outputPath.toLowerCase()
    : manifestPath === outputPath;
  if (samePath) throw new Error('Choose a separate report path.');
  const data = object(JSON.parse(readFileSync(manifestPath, 'utf8').replace(/^\uFEFF/, '')), 'Manifest');
  const title = textField(data.title, 'title', true);
  if (!Array.isArray(data.comparisons) || !data.comparisons.length) throw new Error('comparisons must be a non-empty array.');
  const comparisons = data.comparisons.map((entry, index) => {
    const field = `comparisons[${index}]`;
    const item = object(entry, field);
    return {
      label: textField(item.label, `${field}.label`, true),
      note: textField(item.note, `${field}.note`),
      before: item.before === undefined ? undefined : loadCapture(item.before, `${field}.before`, dirname(manifestPath)),
      after: loadCapture(item.after, `${field}.after`, dirname(manifestPath)),
    };
  });

  const issues = comparisons.flatMap(({ label, before, after }) => [before?.issue, after.issue].filter(Boolean).map(issue => `${label} — ${issue}`));
  writeFileSync(outputPath, renderReport(title, comparisons), 'utf8');
  console.log(`Wrote ${outputPath}`);
  for (const issue of issues) console.error(issue);
  if (issues.length) process.exitCode = 2;
}

try {
  main(process.argv.slice(2));
} catch (error) {
  console.error(`Comparison failed. ${error.message}`);
  process.exitCode = 1;
}
