// 서비스 워커: 설치 때 모든 정적 파일을 캐시하고, 캐시 우선으로 응답한다.
// 배포할 때마다 VERSION 숫자를 올린다(js/config.js 의 VERSION 과 맞춘다).
const VERSION = '1.2.1';
const CACHE = `mathstairs-v${VERSION}`;
const FILES = [
  './', './index.html', './style.css', './manifest.json',
  './icons/icon-192.png', './icons/icon-512.png',
  './js/main.js', './js/config.js', './js/game.js', './js/screen.js', './js/input.js', './js/palette.js',
  './js/sprites.js', './js/font.js', './js/hangul-data.js', './js/text.js', './js/rng.js', './js/stairs.js',
  './js/player.js', './js/camera.js', './js/gauge.js', './js/combo.js', './js/effects.js', './js/background.js',
  './js/quiz.js', './js/quizView.js', './js/keypad.js', './js/memo.js', './js/audio.js', './js/storage.js',
  './js/ui.js', './js/world.js', './js/main-helpers.js', './js/debug.js', './js/debug-info.js',
  './js/scenes/title.js', './js/scenes/play.js', './js/scenes/fall.js', './js/scenes/quiz.js',
  './js/scenes/revive.js', './js/scenes/gameover.js', './js/scenes/rotate.js', './js/scenes/help.js',
  './js/scenes/teacher.js', './js/scenes/chars.js', './js/characters.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('mathstairs-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then((hit) => hit || fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)); }
      return res;
    })),
  );
});
