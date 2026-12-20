/* a tile is a link to a GIF, picture or short video, or else an emoji / symbol shown large. Google Drive share links are turned into direct ones. */
function media(value) {
  if (!/^https:\/\//i.test(value)) { const s = document.createElement('span'); s.className = 'emoji'; s.textContent = value; return s; }
  const drive = /drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:export=\w+&)?id=)([\w-]{20,})/.exec(value);
  const src = drive ? 'https://lh3.googleusercontent.com/d/' + drive[1] : value;
  const video = /\.(mp4|webm|mov)(\?|$)/i.test(src), m = document.createElement(video ? 'video' : 'img');
  if (video) { m.muted = m.loop = m.autoplay = m.playsInline = true; } else { m.alt = ''; m.referrerPolicy = 'no-referrer'; }
  m.onerror = () => { const s = document.createElement('span'); s.className = 'broken'; s.textContent = 'Picture did not load'; m.replaceWith(s); };
  m.src = src;
  return m;
}
