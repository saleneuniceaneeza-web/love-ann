
document.addEventListener("DOMContentLoaded", () => {
  const memories = window.SCRAPBOOK_MEMORIES || [];

  const grid = document.getElementById("memory-grid");
  const empty = document.getElementById("empty-scrapbook");
  const count = document.getElementById("memory-count");
  const namesList = document.getElementById("contributor-list");
  const noNames = document.getElementById("no-contributors");

  if (!grid) {
    console.error("memory-grid was not found.");
    return;
  }

  // Remove previously generated letter section.
  document.getElementById("letter-section")?.remove();

  grid.innerHTML = "";

  if (!memories.length) {
    if (empty) empty.hidden = false;
    console.error("No scrapbook memories were loaded.");
    return;
  }

  if (empty) empty.hidden = true;

  // Collect letters.
  const letters = memories.filter(item =>
    typeof item.message === "string" && item.message.trim()
  );

  // Collect photos.
  const photos = memories.flatMap(item => {
    if (Array.isArray(item.photos)) {
      return item.photos.map(photo =>
        typeof photo === "string"
          ? { src: photo, alt: "A special memory" }
          : photo
      );
    }

    return item.photo
      ? [{ src: item.photo, alt: item.photoAlt || "A special memory" }]
      : [];
  });

  // Build the letters section.
  if (letters.length) {
    const section = document.createElement("section");
    section.id = "letter-section";
    section.className = "letter-section section-wrap";

    const heading = document.createElement("h2");
    heading.textContent = "A letter from the heart";
    section.appendChild(heading);

    letters.forEach(item => {
      const card = document.createElement("article");
      card.className = "letter-card";

      item.message.split(/\n\s*\n/).forEach(paragraph => {
        if (!paragraph.trim()) return;

        const p = document.createElement("p");
        p.textContent = paragraph.trim();
        card.appendChild(p);
      });

      if (item.favoriteMemory) {
        const favoriteTitle = document.createElement("h3");
        favoriteTitle.textContent = "One of my favorite memories";

        const favorite = document.createElement("p");
        favorite.textContent = item.favoriteMemory;

        card.appendChild(favoriteTitle);
        card.appendChild(favorite);
      }

      const signature = document.createElement("p");
      signature.className = "letter-signature";
      signature.textContent = `with love, ${item.name || "a friend"} ♡`;

      card.appendChild(signature);
      section.appendChild(card);
    });

    const memorySection = grid.closest(".memory-section");

    if (memorySection) {
      memorySection.parentNode.insertBefore(section, memorySection);
    }
  }

  // Build the photo gallery.
  photos.forEach((photo, index) => {
    const card = document.createElement("article");
    card.className = "memory-card";

    const image = document.createElement("img");
    image.className = "memory-photo";
    image.src = photo.src;
    image.alt = photo.alt || `Memory ${index + 1}`;
    image.loading = "lazy";

    image.onerror = () => {
      console.error("Could not load photo:", photo.src);
    };

    const caption = document.createElement("p");
    caption.className = "memory-message";
    caption.textContent = `memory ${index + 1}`;

    card.appendChild(image);
    card.appendChild(caption);
    grid.appendChild(card);
  });

  // Update photo count.
  if (count) count.textContent = photos.length;

  // Update contributor list.
  const contributors = [
    ...new Set(memories.map(item => item.name).filter(Boolean))
  ];

  if (namesList) {
    namesList.innerHTML = "";

    contributors.forEach(name => {
      const li = document.createElement("li");
      li.textContent = name;
      namesList.appendChild(li);
    });
  }

  if (noNames) {
    noNames.hidden = contributors.length > 0;
  }

  // Random photo button.
  const randomButton = document.getElementById("random-memory");

  if (randomButton) {
    randomButton.addEventListener("click", () => {
      const cards = grid.querySelectorAll(".memory-card");

      if (!cards.length) return;

      cards[Math.floor(Math.random() * cards.length)]
        .scrollIntoView({
          behavior: "smooth",
          block: "center"
        });
    });
  }

  // YOUTUBE BACKGROUND MUSIC.
  const videoId = "Sf0c0tWi7oQ";

  const musicPanel = document.getElementById("youtube-music-panel");
  const musicToggle = document.getElementById("music-toggle");
  const musicLabel = document.getElementById("music-label");

  let player = null;
  let apiLoading = false;
  let shouldPlay = false;

  function setMusicState(playing) {
    if (!musicToggle || !musicLabel) return;

    musicToggle.setAttribute("aria-pressed", String(playing));
    musicLabel.textContent = playing ? "Music on" : "Music off";
  }

  function createPlayer() {
    if (player || !window.YT || !window.YT.Player) return;

    player = new window.YT.Player("youtube-player", {
      width: "200",
      height: "200",
      videoId: videoId,

      playerVars: {
        playsinline: 1,
        controls: 1,
        rel: 0
      },

      events: {
        onReady: event => {
          if (shouldPlay) {
            event.target.playVideo();
          }
        },

        onStateChange: event => {
          if (event.data === window.YT.PlayerState.PLAYING) {
            setMusicState(true);
          } else if (
            event.data === window.YT.PlayerState.PAUSED ||
            event.data === window.YT.PlayerState.ENDED
          ) {
            setMusicState(false);
          }
        },

        onError: event => {
          console.error("YouTube player error:", event.data);
        }
      }
    });
  }

  function loadYouTube() {
    if (window.YT && window.YT.Player) {
      createPlayer();
      return;
    }

    if (apiLoading) return;

    apiLoading = true;

    window.onYouTubeIframeAPIReady = () => {
      createPlayer();
    };

    const script = document.createElement("script");
    script.src = "https://www.youtube.com/iframe_api";
    script.async = true;

    document.head.appendChild(script);
  }

  if (musicToggle) {
    musicToggle.addEventListener("click", () => {
      shouldPlay = !shouldPlay;

      if (musicPanel) {
        musicPanel.hidden = !shouldPlay;
      }

      if (shouldPlay) {
        loadYouTube();

        if (player) {
          player.playVideo();
        }
      } else {
        if (player) {
          player.pauseVideo();
        }

        setMusicState(false);
      }
    });
  }
});
