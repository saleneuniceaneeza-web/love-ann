
document.addEventListener("DOMContentLoaded", () => {
  const memories = Array.isArray(window.SCRAPBOOK_MEMORIES)
    ? window.SCRAPBOOK_MEMORIES
    : [];

  const grid = document.getElementById("memory-grid");
  const letterContainer = document.getElementById("letter-content");
  const empty = document.getElementById("empty-scrapbook");
  const count = document.getElementById("memory-count");
  const namesList = document.getElementById("contributor-list");

  if (!grid || !letterContainer) return;

  grid.innerHTML = "";
  letterContainer.innerHTML = "";

  if (!memories.length) {
    if (empty) empty.hidden = false;
    return;
  }

  if (empty) empty.hidden = true;

  // Use the first entry for the letter.
  const entry = memories[0];

  // LETTER SECTION — always displayed before the photos.
  const letter = document.createElement("article");
  letter.className = "letter-card";

  const letterTitle = document.createElement("h2");
  letterTitle.textContent = `A letter from ${entry.name || "someone special"}`;

  const letterBody = document.createElement("div");
  letterBody.className = "letter-body";

  // Preserve paragraph breaks in the message.
  (entry.message || "").split(/\n\s*\n/).forEach(paragraph => {
    if (!paragraph.trim()) return;

    const p = document.createElement("p");
    p.textContent = paragraph.trim();
    letterBody.appendChild(p);
  });

  letter.appendChild(letterTitle);
  letter.appendChild(letterBody);
  letterContainer.appendChild(letter);

  // PHOTO GALLERY — displayed together AFTER the letter.
  const photos = entry.photos || memories
    .filter(item => item.photo)
    .map(item => item.photo);

  photos.forEach((photo, index) => {
    const card = document.createElement("article");
    card.className = "memory-card";

    const image = document.createElement("img");
    image.src = typeof photo === "string" ? photo : photo.src;
    image.alt = typeof photo === "string"
      ? `Memory ${index + 1}`
      : photo.alt || `Memory ${index + 1}`;
    image.loading = "lazy";

    const caption = document.createElement("p");
    caption.className = "photo-caption";
    caption.textContent = `memory ${index + 1}`;

    card.appendChild(image);
    card.appendChild(caption);
    grid.appendChild(card);
  });

  if (count) count.textContent = photos.length;

  if (namesList) {
    namesList.innerHTML = "";
    const name = document.createElement("li");
    name.textContent = entry.name || "Anonymous";
    namesList.appendChild(name);
  }

  // Random memory button.
  const randomButton = document.getElementById("random-memory");
  if (randomButton) {
    randomButton.addEventListener("click", () => {
      const cards = grid.querySelectorAll(".memory-card");
      if (!cards.length) return;

      const randomIndex = Math.floor(Math.random() * cards.length);
      cards[randomIndex].scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    });
  }
});
