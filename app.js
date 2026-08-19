/* ============================================================
   SOUNDWAVE MUSIC PLAYER — app.js
   ============================================================ */

'use strict';

// ─────────────────────────────────────────────────────────────
// PLAYLIST DATA
// Each track uses a free audio URL (or empty string for demo)
// You can replace `src` with any real local/online .mp3 URL
// ─────────────────────────────────────────────────────────────
const TRACKS = [
  {
    title:  'Midnight Bloom',
    artist: 'Luna Echoes',
    emoji:  '🌙',
    color:  'hsl(262, 75%, 65%)',
    src:    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
  },
  {
    title:  'Ocean Drive',
    artist: 'Coastal Waves',
    emoji:  '🌊',
    color:  'hsl(200, 75%, 55%)',
    src:    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3',
  },
  {
    title:  'Golden Hour',
    artist: 'Sunset Collective',
    emoji:  '🌅',
    color:  'hsl(38, 85%, 58%)',
    src:    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3',
  },
  {
    title:  'Neon Pulse',
    artist: 'Synthwave City',
    emoji:  '🎛️',
    color:  'hsl(316, 70%, 60%)',
    src:    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3',
  },
  {
    title:  'Forest Rain',
    artist: 'Ambient Souls',
    emoji:  '🌲',
    color:  'hsl(142, 60%, 48%)',
    src:    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3',
  },
  {
    title:  'City Lights',
    artist: 'Urban Groove',
    emoji:  '🏙️',
    color:  'hsl(220, 70%, 65%)',
    src:    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3',
  },
  {
    title:  'Desert Wind',
    artist: 'Nomad Beats',
    emoji:  '🏜️',
    color:  'hsl(28, 75%, 55%)',
    src:    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-7.mp3',
  },
  {
    title:  'Stargazer',
    artist: 'Cosmos Band',
    emoji:  '✨',
    color:  'hsl(245, 65%, 65%)',
    src:    'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-8.mp3',
  },
];

// ─────────────────────────────────────────────────────────────
// STATE
// ─────────────────────────────────────────────────────────────
let currentIndex = 0;
let isPlaying    = false;
let isMuted      = false;
let isShuffle    = false;
let isRepeat     = false;
let volume       = 0.8;
let isDraggingProgress = false;
let isDraggingVolume   = false;
let shuffleOrder = [];

// ─────────────────────────────────────────────────────────────
// DOM REFERENCES
// ─────────────────────────────────────────────────────────────
const audio          = document.getElementById('audioPlayer');
const playlistEl     = document.getElementById('playlist');
const trackCountEl   = document.getElementById('trackCount');
const songTitleEl    = document.getElementById('songTitle');
const songArtistEl   = document.getElementById('songArtist');
const albumArtEl     = document.getElementById('albumArt');
const albumIconEl    = document.getElementById('albumIcon');
const albumGlowEl    = document.getElementById('albumGlow');
const currentTimeEl  = document.getElementById('currentTime');
const totalDurEl     = document.getElementById('totalDuration');
const progressFill   = document.getElementById('progressFill');
const progressThumb  = document.getElementById('progressThumb');
const progressCont   = document.getElementById('progressContainer');
const volumeFill     = document.getElementById('volumeFill');
const volumeThumb    = document.getElementById('volumeThumb');
const volumeCont     = document.getElementById('volumeContainer');
const volLabelEl     = document.getElementById('volLabel');
const playPauseBtn   = document.getElementById('playPauseBtn');
const iconPlay       = playPauseBtn.querySelector('.icon-play');
const iconPause      = playPauseBtn.querySelector('.icon-pause');
const prevBtn        = document.getElementById('prevBtn');
const nextBtn        = document.getElementById('nextBtn');
const shuffleBtn     = document.getElementById('shuffleBtn');
const repeatBtn      = document.getElementById('repeatBtn');
const muteBtn        = document.getElementById('muteBtn');
const iconVol        = muteBtn.querySelector('.icon-vol');
const iconMute       = muteBtn.querySelector('.icon-mute');
const autoplayToggle = document.getElementById('autoplayToggle');

// ─────────────────────────────────────────────────────────────
// HELPERS
// ─────────────────────────────────────────────────────────────
function formatTime(secs) {
  if (isNaN(secs) || secs < 0) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function buildShuffleOrder() {
  shuffleOrder = [...Array(TRACKS.length).keys()].filter(i => i !== currentIndex);
  // Fisher–Yates shuffle
  for (let i = shuffleOrder.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffleOrder[i], shuffleOrder[j]] = [shuffleOrder[j], shuffleOrder[i]];
  }
  shuffleOrder.unshift(currentIndex); // keep current first
}

// ─────────────────────────────────────────────────────────────
// PLAYLIST RENDER
// ─────────────────────────────────────────────────────────────
function renderPlaylist() {
  playlistEl.innerHTML = '';
  trackCountEl.textContent = `${TRACKS.length} tracks`;

  TRACKS.forEach((track, idx) => {
    const li = document.createElement('li');
    li.className = `playlist-item${idx === currentIndex ? ' active' : ''}`;
    li.setAttribute('role', 'option');
    li.setAttribute('aria-selected', idx === currentIndex ? 'true' : 'false');
    li.dataset.index = idx;

    li.innerHTML = `
      <span class="item-num">${idx + 1}</span>
      <span class="playing-bars" aria-hidden="true">
        <span class="bar"></span>
        <span class="bar"></span>
        <span class="bar"></span>
      </span>
      <span class="item-emoji">${track.emoji}</span>
      <span class="item-info">
        <span class="item-name">${track.title}</span>
        <span class="item-artist">${track.artist}</span>
      </span>
      <span class="item-dur" data-dur="${idx}">–:––</span>
    `;

    li.addEventListener('click', () => loadTrack(idx, true));
    playlistEl.appendChild(li);
  });

  // Pre-fetch durations for display
  TRACKS.forEach((track, idx) => {
    const tmp = new Audio();
    tmp.preload = 'metadata';
    tmp.src = track.src;
    tmp.addEventListener('loadedmetadata', () => {
      const el = document.querySelector(`[data-dur="${idx}"]`);
      if (el) el.textContent = formatTime(tmp.duration);
    });
  });
}

function updatePlaylistActive() {
  document.querySelectorAll('.playlist-item').forEach((item, idx) => {
    const active = idx === currentIndex;
    item.classList.toggle('active', active);
    item.setAttribute('aria-selected', active);
  });

  // Scroll active item into view
  const activeEl = playlistEl.querySelector('.playlist-item.active');
  if (activeEl) activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

// ─────────────────────────────────────────────────────────────
// LOAD TRACK
// ─────────────────────────────────────────────────────────────
function loadTrack(index, autoPlay = false) {
  currentIndex = index;
  const track = TRACKS[index];

  // Update audio src
  audio.src = track.src;
  audio.load();

  // Update song info
  songTitleEl.textContent  = track.title;
  songArtistEl.textContent = track.artist;
  albumIconEl.textContent  = track.emoji;

  // Update glow color
  albumGlowEl.style.background = `radial-gradient(circle, ${track.color}55 0%, transparent 70%)`;

  // Reset progress
  progressFill.style.width = '0%';
  currentTimeEl.textContent = '0:00';
  totalDurEl.textContent    = '0:00';

  updatePlaylistActive();

  if (autoPlay) {
    play();
  } else {
    pause();
  }
}

// ─────────────────────────────────────────────────────────────
// PLAY / PAUSE
// ─────────────────────────────────────────────────────────────
function play() {
  audio.play().catch(err => console.warn('Playback error:', err));
  isPlaying = true;
  iconPlay.classList.add('hidden');
  iconPause.classList.remove('hidden');
  albumArtEl.classList.add('spinning');
  albumGlowEl.classList.add('active');
}

function pause() {
  audio.pause();
  isPlaying = false;
  iconPlay.classList.remove('hidden');
  iconPause.classList.add('hidden');
  albumArtEl.classList.remove('spinning');
  albumGlowEl.classList.remove('active');
}

function togglePlay() {
  if (audio.src) {
    isPlaying ? pause() : play();
  } else {
    loadTrack(0, true);
  }
}

// ─────────────────────────────────────────────────────────────
// NEXT / PREV
// ─────────────────────────────────────────────────────────────
function getNextIndex() {
  if (isShuffle) {
    const pos = shuffleOrder.indexOf(currentIndex);
    const next = (pos + 1) % shuffleOrder.length;
    return shuffleOrder[next];
  }
  return (currentIndex + 1) % TRACKS.length;
}

function getPrevIndex() {
  if (isShuffle) {
    const pos = shuffleOrder.indexOf(currentIndex);
    const prev = (pos - 1 + shuffleOrder.length) % shuffleOrder.length;
    return shuffleOrder[prev];
  }
  return (currentIndex - 1 + TRACKS.length) % TRACKS.length;
}

function nextTrack() {
  loadTrack(getNextIndex(), isPlaying || autoplayToggle.checked);
}

function prevTrack() {
  // If more than 3s in, restart; else go previous
  if (audio.currentTime > 3) {
    audio.currentTime = 0;
  } else {
    loadTrack(getPrevIndex(), isPlaying || autoplayToggle.checked);
  }
}

// ─────────────────────────────────────────────────────────────
// PROGRESS BAR INTERACTION
// ─────────────────────────────────────────────────────────────
function getProgressRatio(e, container) {
  const rect = container.getBoundingClientRect();
  const clientX = e.touches ? e.touches[0].clientX : e.clientX;
  return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
}

function seekTo(ratio) {
  if (!isNaN(audio.duration)) {
    audio.currentTime = ratio * audio.duration;
  }
}

progressCont.addEventListener('mousedown', e => {
  isDraggingProgress = true;
  const ratio = getProgressRatio(e, progressCont);
  progressFill.style.width = `${ratio * 100}%`;
  seekTo(ratio);
});

document.addEventListener('mousemove', e => {
  if (isDraggingProgress) {
    const ratio = getProgressRatio(e, progressCont);
    progressFill.style.width = `${ratio * 100}%`;
    seekTo(ratio);
  }
  if (isDraggingVolume) {
    const ratio = getProgressRatio(e, volumeCont);
    setVolume(ratio);
  }
});

document.addEventListener('mouseup', () => {
  isDraggingProgress = false;
  isDraggingVolume   = false;
});

// Touch support
progressCont.addEventListener('touchstart', e => {
  isDraggingProgress = true;
  const ratio = getProgressRatio(e, progressCont);
  seekTo(ratio);
}, { passive: true });

document.addEventListener('touchmove', e => {
  if (isDraggingProgress) {
    const ratio = getProgressRatio(e, progressCont);
    seekTo(ratio);
  }
  if (isDraggingVolume) {
    const ratio = getProgressRatio(e, volumeCont);
    setVolume(ratio);
  }
}, { passive: true });

document.addEventListener('touchend', () => {
  isDraggingProgress = false;
  isDraggingVolume   = false;
});

// Keyboard seek
progressCont.addEventListener('keydown', e => {
  const step = 5; // seconds
  if (e.key === 'ArrowRight') audio.currentTime = Math.min(audio.duration, audio.currentTime + step);
  if (e.key === 'ArrowLeft')  audio.currentTime = Math.max(0, audio.currentTime - step);
});

// ─────────────────────────────────────────────────────────────
// VOLUME
// ─────────────────────────────────────────────────────────────
function setVolume(ratio) {
  volume = Math.min(1, Math.max(0, ratio));
  audio.volume = volume;
  volumeFill.style.width = `${volume * 100}%`;
  const thumbRight = (1 - volume) * 100;
  volumeThumb.style.right = `calc(${thumbRight}% - 6px)`;
  volLabelEl.textContent  = `${Math.round(volume * 100)}%`;
  if (volume === 0) {
    isMuted = true;
    iconVol.classList.add('hidden');
    iconMute.classList.remove('hidden');
  } else {
    isMuted = false;
    iconVol.classList.remove('hidden');
    iconMute.classList.add('hidden');
  }
}

volumeCont.addEventListener('mousedown', e => {
  isDraggingVolume = true;
  const ratio = getProgressRatio(e, volumeCont);
  setVolume(ratio);
});

volumeCont.addEventListener('touchstart', e => {
  isDraggingVolume = true;
  const ratio = getProgressRatio(e, volumeCont);
  setVolume(ratio);
}, { passive: true });

volumeCont.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight') setVolume(volume + 0.05);
  if (e.key === 'ArrowLeft')  setVolume(volume - 0.05);
});

muteBtn.addEventListener('click', () => {
  if (isMuted) {
    audio.muted = false;
    isMuted = false;
    iconVol.classList.remove('hidden');
    iconMute.classList.add('hidden');
    setVolume(volume === 0 ? 0.5 : volume);
  } else {
    audio.muted = true;
    isMuted = true;
    iconVol.classList.add('hidden');
    iconMute.classList.remove('hidden');
  }
});

// ─────────────────────────────────────────────────────────────
// AUDIO EVENTS
// ─────────────────────────────────────────────────────────────
audio.addEventListener('timeupdate', () => {
  if (isDraggingProgress) return;
  const pct = audio.duration ? (audio.currentTime / audio.duration) * 100 : 0;
  progressFill.style.width = `${pct}%`;
  currentTimeEl.textContent = formatTime(audio.currentTime);
});

audio.addEventListener('loadedmetadata', () => {
  totalDurEl.textContent = formatTime(audio.duration);
});

audio.addEventListener('ended', () => {
  if (isRepeat) {
    audio.currentTime = 0;
    play();
  } else if (autoplayToggle.checked) {
    nextTrack();
  } else {
    pause();
    progressFill.style.width = '0%';
    audio.currentTime = 0;
    currentTimeEl.textContent = '0:00';
  }
});

audio.addEventListener('error', () => {
  console.warn('Audio source error — check network or src URL.');
  songArtistEl.textContent = 'Unable to load audio';
});

// ─────────────────────────────────────────────────────────────
// CONTROL BUTTONS
// ─────────────────────────────────────────────────────────────
playPauseBtn.addEventListener('click', togglePlay);
prevBtn.addEventListener('click', prevTrack);
nextBtn.addEventListener('click', nextTrack);

shuffleBtn.addEventListener('click', () => {
  isShuffle = !isShuffle;
  shuffleBtn.classList.toggle('active', isShuffle);
  if (isShuffle) buildShuffleOrder();
});

repeatBtn.addEventListener('click', () => {
  isRepeat = !isRepeat;
  repeatBtn.classList.toggle('active', isRepeat);
});

// ─────────────────────────────────────────────────────────────
// KEYBOARD SHORTCUTS
// ─────────────────────────────────────────────────────────────
document.addEventListener('keydown', e => {
  // Avoid firing when user types in input
  if (e.target.tagName === 'INPUT') return;

  switch (e.key) {
    case ' ':
    case 'k':
      e.preventDefault();
      togglePlay();
      break;
    case 'ArrowRight':
      if (!progressCont.matches(':focus')) nextTrack();
      break;
    case 'ArrowLeft':
      if (!progressCont.matches(':focus')) prevTrack();
      break;
    case 'm':
      muteBtn.click();
      break;
    case 's':
      shuffleBtn.click();
      break;
    case 'r':
      repeatBtn.click();
      break;
  }
});

// ─────────────────────────────────────────────────────────────
// INIT
// ─────────────────────────────────────────────────────────────
function init() {
  renderPlaylist();
  setVolume(0.8);
  loadTrack(0, false);
  buildShuffleOrder();

  // Show keyboard hint in title (accessible label)
  document.title = 'Soundwave – Music Player';
}

init();
