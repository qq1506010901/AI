const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
const read = file => fs.readFileSync(path.join(root, file), 'utf8');

test('页面不包含外部资源、模块加载或网络请求', () => {
  const html = read('index.html');
  for (const source of [html, read('js/ui.js'), read('js/main.js')]) {
    assert.doesNotMatch(source, /https?:\/\//);
    assert.doesNotMatch(source, /fetch\s*\(/);
  }
  assert.doesNotMatch(html, /type=["']module["']/);
});

test('普通脚本按依赖顺序加载', () => {
  const html = read('index.html');
  const scripts = [...html.matchAll(/<script src="([^"]+)"><\/script>/g)].map(match => match[1]);
  assert.deepEqual(scripts, ['js/config.js', 'js/core.js', 'js/combat.js', 'js/storage.js', 'js/ui.js', 'js/main.js']);
});

test('核心操作与原创 SVG 元素齐全', () => {
  const html = read('index.html');
  for (const id of ['stats', 'equipment', 'tree-level', 'materials', 'stage-progress', 'chop', 'upgrade', 'upgrade-cost', 'drop', 'bag', 'bag-count', 'stages', 'battle-log', 'save-status', 'notice', 'reset', 'reset-dialog']) {
    assert.match(html, new RegExp(`id=["']${id}["']`), `缺少 #${id}`);
  }
  assert.match(html, /<svg[^>]*viewBox=["']0 0 640 420["']/);
  assert.doesNotMatch(html, /<img\b/);
});

test('样式包含窄屏布局、焦点和减少动态效果支持', () => {
  const css = read('styles.css');
  assert.match(css, /@media\s*\(max-width:\s*720px\)/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /min-height:\s*44px/);
});

test('界面动态内容不通过 HTML 字符串注入', () => {
  assert.doesNotMatch(read('js/ui.js'), /\.innerHTML\s*=/);
  assert.doesNotMatch(read('js/main.js'), /\.innerHTML\s*=/);
});

test('浏览器拒绝 localStorage 访问时入口具有降级保护', () => {
  const main = read('js/main.js');
  assert.doesNotMatch(main, /const storage = root\.localStorage;/);
  assert.match(main, /try\s*\{[\s\S]*?root\.localStorage[\s\S]*?\}\s*catch/);
});

test('内联图标避免额外的 favicon 网络请求', () => {
  const html = read('index.html');
  assert.match(html, /<link rel="icon" href="data:image\/svg\+xml,/);
});
