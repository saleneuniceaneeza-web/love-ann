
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

  // Clear old content.
  grid.innerHTML = '';

  // Separate all messages from all photos.
  const messages = memories.filter(item => item.message && item.message.trim());
  const photos = memories.filter(item => item.photo);

  // Create the letter section automatically.
  // This means you do NOT need to edit scrapbook.html.
  const memorySection = grid.closest('.memory-section');

  if (memorySection) {
    const oldLetter = document.getElementById('letter-section');
    if (oldLetter) oldLetter.remove();

    const letterSection = document.createElement('section');
    letterSection.className = 'letter-section section-wrap';
    letterSection.id = 'letter-section';

    const heading = document.createElement('h2');
    heading.textContent = 'A letter from the heart';

    const letterCard = document.createElement('div');
    letterCard.className = 'letter-card';

    messages.forEach(item => {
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

    memorySection.parentNode.insertBefore(letterSection, memorySection);
  }

  // Display photos together AFTER the letter.
  photos.forEach((item, index) => {
    const card = document.createElement('article');
    card.className = 'memory-card';
    card.id = `memory-${index + 1}`;

    const tape = document.createElement('span');
    tape.className = 'memory-tape';
    tape.setAttribute('aria-hidden', 'true');
    card.appendChild(tape);

    const image = document.createElement('img');
    image.className = 'memory-photo';
    image.src = item.photo;
    image.alt = item.photoAlt || `A memory shared by ${item.name || 'a friend'}`;
    image.loading = 'lazy';

    image.onerror = () => {
      const placeholder = document.createElement('div');
      placeholder.className = 'memory-photo-placeholder';
      placeholder.textContent = '♡';
      image.replaceWith(placeholder);
    };

    card.appendChild(image);

    const caption = document.createElement('p');
    caption.className = 'memory-message';
    caption.textContent = `memory ${index + 1}`;
    card.appendChild(caption);

    grid.appendChild(card);
  });

  // Update the memory count.
  if (count) {
    count.textContent = String(photos.length);
  }

  // Empty scrapbook message.
  if (empty) {
    empty.hidden = memories.length > 0;
  }

  // Contributors list.
  if (namesList) {
    namesList.innerHTML = '';

    const contributors = [
      ...new Set(memories.map(item => item.name).filter(Boolean))
    ];

    contributors.forEach(name => {
      const li = document.createElement('li');
      li.textContent = name;
      namesList.appendChild(li);
    });

    if (noNames) {
      noNames.hidden = contributors.length > 0;
    }
  }

  // Random photo button.
  if (randomButton) {
    randomButton.addEventListener('click', () => {
      if (!photos.length) return;

      const index = Math.floor(Math.random() * photos.length);
      const target = document.getElementById(`memory-${index + 1}`);

      if (target) {
        target.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });

        target.animate(
          [
            { outline: '0 solid rgba(112,153,190,0)' },
            { outline: '5px solid rgba(112,153,190,.34)' },
            { outline: '0 solid rgba(112,153,190,0)' }
          ],
          { duration: 900 }
        );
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
