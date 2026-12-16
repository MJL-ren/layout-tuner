// Generate the portable file from the same assets deployed by the skill.
import {readFile, writeFile} from 'node:fs/promises';
const url = path=>new URL('../'+path,import.meta.url);
const [html,demo,script,css,editor,forest,fox] = await Promise.all([
  'demo/index.html','demo/demo.css','demo/demo.js',
  'skills/layout-tuner/assets/layout-tuner.css','skills/layout-tuner/assets/layout-tuner.js',
  'demo/forest.svg','demo/fox.svg'
].map(path=>readFile(url(path),'utf8')));
const image = text=>'data:image/svg+xml;base64,'+Buffer.from(text).toString('base64');
const art = demo.replace('forest.svg',image(forest)).replace('fox.svg',image(fox));
const result = html
  .replace('<link rel="stylesheet" href="demo.css">',()=>'<style>'+art+'</style>\n<script type="text/plain" id="layout-tuner-css">'+css+'</script>')
  .replace('<script src="../skills/layout-tuner/assets/layout-tuner.js"></script>',()=>'<script>'+editor+'</script>')
  .replace('<script src="demo.js"></script>',()=>'<script>'+script+'</script>');
if (process.argv.includes('--check')) {
  if (await readFile(url('index.html'),'utf8')!==result)throw Error('Run node tools/build.mjs');
} else await writeFile(url('index.html'),result);
console.log('index.html', Buffer.byteLength(result),'bytes');
