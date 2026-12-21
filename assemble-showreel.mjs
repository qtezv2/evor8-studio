import { readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const dir = new URL('./media/film/', import.meta.url);
const video = Buffer.concat(await Promise.all(['00','01','02','03'].map(n => readFile(new URL('showreel.part-'+n, dir)))));
const actual = createHash('sha256').update(video).digest('hex');
if (actual !== '64e23623bbafc8f67fba375918274ab737771ffd00596da676840bb22fe66bbc') throw Error('Showreel integrity check failed: '+actual);
await writeFile(new URL('showreel.mp4', dir), video);
console.log('Showreel restored and verified:', video.length, 'bytes');
