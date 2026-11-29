import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const source = new URL('../../assets/brand/tan-approved.png', import.meta.url);
const outputDirectory = new URL('../../assets/image/', import.meta.url);
const width = 2172;
const height = 724;
const subtitleTop = 610;
const subtitleBottom = 692;
const rawFormat = ['-f', 'rawvideo', '-pix_fmt', 'rgba'];
const black = [0, 0, 0];
const white = [255, 255, 255];

const readPixels = (url) => execFileSync('ffmpeg', [
    '-v', 'error', '-i', fileURLToPath(url), '-frames:v', '1', ...rawFormat, 'pipe:1',
], { maxBuffer: width * height * 4 + 1024 });

const size = execFileSync('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height',
    '-of', 'csv=p=0:s=x', fileURLToPath(source),
], { encoding: 'utf8' }).trim();
assert.equal(size, `${width}x${height}`, 'The approved source must match the color masks');

const original = readPixels(source);
const indigoPixels = [];
const subtitlePixels = [];
const ribbonSamples = [];

for (let offset = 0; offset < original.length; offset += 4) {
    const [red, green, blue, alpha] = original.subarray(offset, offset + 4);
    if (alpha === 0) continue;

    const pixel = offset / 4;
    const y = Math.floor(pixel / width);
    const x = pixel % width;
    if (y >= subtitleTop && y < subtitleBottom) {
        subtitlePixels.push(offset);
    } else if (y >= 125 && y < 590 && x >= 410 && x < 1860 &&
        blue > red && blue > green && blue < 150) {
        indigoPixels.push(offset);
    }

    if (y >= 355 && y <= 375 && x >= 1000 && x <= 1080 &&
        alpha >= 245 && red > green && green > blue) {
        ribbonSamples.push([red, green, blue]);
    }
}

assert.ok(indigoPixels.length > 0 && subtitlePixels.length > 0 && ribbonSamples.length > 0);
const gold = [0, 1, 2].map((channel) => {
    const values = ribbonSamples.map((pixel) => pixel[channel]).sort((a, b) => a - b);
    return values[Math.floor(values.length / 2)];
});
const bodies = { navy: null, black, white };
const subtitles = { none: null, black, white, gold };

mkdirSync(outputDirectory, { recursive: true });
for (const [bodyName, bodyColor] of Object.entries(bodies)) {
    for (const [subtitleName, subtitleColor] of Object.entries(subtitles)) {
        const output = Buffer.from(original);
        if (bodyColor) {
            for (const offset of indigoPixels) output.set(bodyColor, offset);
        }

        for (const offset of subtitlePixels) {
            if (subtitleColor) output.set(subtitleColor, offset);
            else output.fill(0, offset, offset + 4);
        }

        const filename = `tan-logo-${bodyName}-${subtitleName}.png`;
        const target = new URL(filename, outputDirectory);
        execFileSync('ffmpeg', [
            '-v', 'error', '-y', ...rawFormat, '-video_size', size, '-i', 'pipe:0',
            '-frames:v', '1', '-c:v', 'png', '-compression_level', '9', '-pred', 'mixed',
            '-update', '1', fileURLToPath(target),
        ], { input: output });

        assert.ok(readPixels(target).equals(output), `PNG changed decoded pixels: ${filename}`);
        console.log(filename);
    }
}
console.log(`Ribbon gold: #${Buffer.from(gold).toString('hex').toUpperCase()}`);
