
document.addEventListener("DOMContentLoaded", () => {
  const memories = window.SCRAPBOOK_MEMORIES || [];
  const grid = document.getElementById("memory-grid");
  const empty = document.getElementById("empty-scrapbook");
  const count = document.getElementById("memory-count");
  const namesList = document.getElementById("contributor-list");

  if (!grid) {
    console.error("Cannot find #memory-grid in scrapbook.html");
    return;
  }

  grid.innerHTML = "";

  if (!memories.length) {
    if (empty) empty.hidden = false;
    return;
  }

  if (empty) empty.hidden = true;

  // LETTER FIRST
  memories.forEach((person) => {
    const letterCard = document.createElement("article");
    letterCard.className = "letter-card";

    const heading = document.createElement("h2");
    heading.textContent = "a letter for you";

    const letter = document.createElement("div");
    letter.className = "letter-text";

    (person.message || "").split(/\n\s*\n/).forEach((paragraph) => {
      if (!paragraph.trim()) return;
      const p = document.createElement("p");
      p.textContent = paragraph.trim();
      letter.appendChild(p);
    });

    const favoriteHeading = document.createElement("h3");
    favoriteHeading.textContent = "one of my favorite memories";

    const favorite = document.createElement("p");
    favorite.textContent = person.favoriteMemory || "";

    const signature = document.createElement("p");
    signature.className = "letter-signature";
    signature.textContent = `with love, ${person.name || "a friend"} ♡`;

    letterCard.appendChild(heading);
    letterCard.appendChild(letter);

    if (person.favoriteMemory) {
      letterCard.appendChild(favoriteHeading);
      letterCard.appendChild(favorite);
    }

    letterCard.appendChild(signature);
    grid.appendChild(letterCard);
  });

  // ALL PHOTOS AFTER THE LETTERS
  const photos = memories.flatMap(person => {
    if (Array.isArray(person.photos)) {
      return person.photos.map(photo =>
        typeof photo === "string"
          ? { src: photo, alt: "A special memory" }
          : photo
      );
    }

    return person.photo
      ? [{ src: person.photo, alt: person.photoAlt || "A special memory" }]
      : [];
  });

  photos.forEach((photo, index) => {
    const card = document.createElement("article");
    card.className = "memory-card";

    const image = document.createElement("img");
    image.className = "memory-photo";
    image.src = photo.src;
    image.alt = photo.alt || `Memory ${index + 1}`;
    image.loading = "lazy";

    image.onerror = () => {
      console.error("Photo failed to load:", photo.src);
      image.alt = `Could not load ${photo.src}`;
    };

    const caption = document.createElement("p");
    caption.className = "memory-message";
    caption.textContent = `memory ${index + 1}`;

    card.appendChild(image);
    card.appendChild(caption);
    grid.appendChild(card);
  });

  if (count) count.textContent = photos.length;

  if (namesList) {
    namesList.innerHTML = "";
    [...new Set(memories.map(person => person.name).filter(Boolean))]
      .forEach(name => {
        const li = document.createElement("li");
        li.textContent = name;
        namesList.appendChild(li);
      });
  }

  // RANDOM PHOTO BUTTON
  const randomButton = document.getElementById("random-memory");

  if (randomButton) {
    randomButton.addEventListener("click", () => {
      const cards = grid.querySelectorAll(".memory-card");
      if (!cards.length) return;

      const randomCard = cards[Math.floor(Math.random() * cards.length)];
      randomCard.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    });
  }
});
