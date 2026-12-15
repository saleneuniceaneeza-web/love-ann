
document.addEventListener('DOMContentLoaded', () => {
  const memories = Array.isArray(window.SCRAPBOOK_MEMORIES)
    ? window.SCRAPBOOK_MEMORIES
    : [];

  const grid = document.getElementById('memory-grid');
  const empty = document.getElementById('empty-scrapbook');
  const count = document.getElementById('memory-count');
  const namesList = document.getElementById('contributor-list');
  const noNames = document.getElementById('no-contributors');
  const randomButton = document.getElementById('random-memory');

  if (!grid) return;

  // Separate letters and photos.
  const letters = memories.filter(item => item.message && item.message.trim());
  const photos = memories.filter(item => item.photo);

  // Create the letter section BEFORE the photo gallery.
  const memorySection = grid.closest('.memory-section');

  if (memorySection) {
    const letterSection = document.createElement('section');
    letterSection.className = 'letter-section section-wrap';
    letterSection.id = 'letter-section';

    const heading = document.createElement('div');
    heading.className = 'letter-heading';
    heading.innerHTML = `
      <p class="eyebrow">Words from the heart</p>
      <h2>A little letter <em>for you.</em></h2>
    `;

    const letterCard = document.createElement('div');
    letterCard.className = 'letter-card';

    letters.forEach(item => {
      const message = document.createElement('div');
      message.className = 'letter-message';

      item.message.split(/\n\s*\n/).forEach(paragraph => {
        if (!paragraph.trim()) return;

        const p = document.createElement('p');
        p.textContent = paragraph.trim();
        message.appendChild(p);
      });

      const author = document.createElement('p');
      author.className = 'memory-author';
      author.textContent = `with love, ${item.name || 'a friend'}`;
      message.appendChild(author);

      letterCard.appendChild(message);
    });

    letterSection.appendChild(heading);
    letterSection.appendChild(letterCard);

    // Avoid duplicate letter sections.
    const oldLetter = document.getElementById('letter-section');
    if (oldLetter) oldLetter.remove();

    memorySection.parentNode.insertBefore(letterSection, memorySection);
  }

  // Display ONLY photos in the photo gallery.
  grid.innerHTML = '';

  photos.forEach((item, index) => {
    const card = document.createElement('article');
    card.className = 'memory-card';
    card.id = `memory-${index + 1}`;
    card.style.animationDelay = `${Math.min(index * 70, 500)}ms`;

    const tape = document.createElement('span');
    tape.className = 'memory-tape';
    tape.setAttribute('aria-hidden', 'true');
    card.appendChild(tape);

    const image = document.createElement('img');
    image.className = 'memory-photo';
    image.src = item.photo;
    image.alt = item.photoAlt || 'A special memory';
    image.loading = 'lazy';

    image.onerror = () => {
      image.alt = 'Photo could not be loaded';
    };

    card.appendChild(image);

    const caption = document.createElement('p');
    caption.className = 'memory-message';
    caption.textContent = `memory ${index + 1}`;
    card.appendChild(caption);

    card.appendChild(document.createElement('span'));
    grid.appendChild(card);
  });

  // Update memory count.
  if (count) count.textContent = String(photos.length);

  if (empty) empty.hidden = memories.length > 0;

  // Update contributors.
  const contributors = [
    ...new Set(memories.map(item => item.name).filter(Boolean))
  ];

  if (namesList) {
    namesList.innerHTML = '';

    contributors.forEach(name => {
      const li = document.createElement('li');
      li.textContent = name;
      namesList.appendChild(li);
    });
  }

  if (noNames) noNames.hidden = contributors.length > 0;

  // Random photo button.
  if (randomButton) {
    randomButton.addEventListener('click', () => {
      if (!photos.length) {
        if (empty) empty.scrollIntoView({ behavior: 'smooth' });
        return;
      }

      const index = Math.floor(Math.random() * photos.length);
      const target = document.getElementById(`memory-${index + 1}`);

      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }
    });
  }

  // YouTube background music.
  const videoId = 'F7A3bPg1lJ4';
  const musicPanel = document.getElementById('youtube-music-panel');
  const musicToggle = document.getElementById('music-toggle');
  const musicLabel = document.getElementById('music-label');

  let player;
  let apiLoading = false;
  let shouldPlay = false;

  const setMusicState = isPlaying => {
    if (!musicToggle || !musicLabel) return;

    musicToggle.setAttribute('aria-pressed', String(isPlaying));
    musicToggle.setAttribute(
      'aria-label',
      isPlaying ? 'Pause background music' : 'Turn background music on'
    );
    musicLabel.textContent = isPlaying ? 'Music on' : 'Music off';
  };

  const makePlayer = () => {
    if (player || !window.YT || !window.YT.Player) return;

    player = new window.YT.Player('youtube-player', {
      width: '200',
      height: '200',
      videoId,
      playerVars: {
        playsinline: 1,
        controls: 1,
        rel: 0
      },
      events: {
        onReady: event => {
          if (shouldPlay) event.target.playVideo();
        },
        onStateChange: event => {
          if (event.data === window.YT.PlayerState.PLAYING) {
            setMusicState(true);
          }

          if (
            event.data === window.YT.PlayerState.PAUSED ||
            event.data === window.YT.PlayerState.ENDED
          ) {
            setMusicState(false);
          }
        },
        onError: () => {
          if (musicLabel) musicLabel.textContent = 'Unavailable';
          setTimeout(() => setMusicState(false), 2400);
        }
      }
    });
  };

  const loadYouTubeApi = () => {
    if (window.YT && window.YT.Player) {
      makePlayer();
      return;
    }

    if (apiLoading) return;

    apiLoading = true;
    window.onYouTubeIframeAPIReady = makePlayer;

    const api = document.createElement('script');
    api.src = 'https://www.youtube.com/iframe_api';
    api.async = true;
    document.head.appendChild(api);
  };

  if (musicToggle) {
    musicToggle.addEventListener('click', () => {
      if (shouldPlay) {
        shouldPlay = false;
        if (player) player.pauseVideo();
        if (musicPanel) musicPanel.hidden = true;
        setMusicState(false);
        return;
      }

      shouldPlay = true;
      if (musicPanel) musicPanel.hidden = false;
      loadYouTubeApi();

      if (player) player.playVideo();
    });
  }
});
