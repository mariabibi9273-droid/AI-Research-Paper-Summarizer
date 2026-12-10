const papers = [
  { tag: "AI Summarized", title: "Deep Learning for Healthcare Analytics", authors: "Chen, L. • Kumar, R. • Patel, S.", year: "2024", venue: "Journal of AI in Medicine" },
  { tag: "Recent", title: "AI Applications in Medical Diagnosis", authors: "Wang, Y. • Lee, M. • Thompson, J.", year: "2023", venue: "Nature Medicine" },
  { tag: "Favorited", title: "Machine Learning for Disease Prediction", authors: "Garcia, R. • Singh, A.", year: "2024", venue: "IEEE Transactions" },
  { tag: "AI Summarized", title: "Transformer Models in Natural Language Processing", authors: "Kim, H. • Zhao, L. • Patel, N.", year: "2023", venue: "ACL Conference" },
  { tag: "Recent", title: "Explainable AI in Clinical Decision Support", authors: "Brown, T. • Davis, K.", year: "2024", venue: "Healthcare AI Journal" },
  { tag: "Favorited", title: "Federated Learning for Privacy-Preserving AI", authors: "Liu, X. • Ahmed, R. • Clark, P.", year: "2023", venue: "NeurIPS Workshop" },
];

const trashIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M9 6V4h6v2M6 6l1 15h10l1-15M10 10v8M14 10v8"/></svg>';
const sparkleIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8zM18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8zM18 2l.6 1.4L20 4l-1.4.6L18 6l-.6-1.4L16 4l1.4-.6z"/></svg>';

const grid = document.getElementById("paperGrid");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("libSearch");
const chips = document.querySelectorAll(".chip");

let activeFilter = "all";

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function render() {
  const query = searchInput.value.trim().toLowerCase();
  const visible = papers.filter((paper) => {
    const matchesFilter = activeFilter === "all" || paper.tag === activeFilter;
    const haystack = `${paper.title} ${paper.authors} ${paper.venue}`.toLowerCase();
    return matchesFilter && haystack.includes(query);
  });

  grid.innerHTML = visible
    .map(
      (paper) => `
      <article class="card">
        <div class="card-top">
          <span class="badge">${escapeHtml(paper.tag)}</span>
          <button type="button" class="delete-btn" data-title="${escapeHtml(paper.title)}" aria-label="Delete ${escapeHtml(paper.title)}">${trashIcon}</button>
        </div>
        <h2>${escapeHtml(paper.title)}</h2>
        <p class="meta">${escapeHtml(paper.authors)}<br />${escapeHtml(paper.year)} • ${escapeHtml(paper.venue)}</p>
        <button type="button" class="summary-btn">${sparkleIcon} AI Summary</button>
      </article>`
    )
    .join("");

  emptyState.hidden = visible.length > 0;
}

chips.forEach((chip) => {
  chip.addEventListener("click", () => {
    activeFilter = chip.dataset.filter;
    chips.forEach((c) => {
      const isActive = c === chip;
      c.classList.toggle("active", isActive);
      c.setAttribute("aria-pressed", String(isActive));
    });
    render();
  });
});

searchInput.addEventListener("input", render);

grid.addEventListener("click", (event) => {
  const deleteBtn = event.target.closest(".delete-btn");
  if (!deleteBtn) return;
  const index = papers.findIndex((p) => p.title === deleteBtn.dataset.title);
  if (index !== -1 && confirm("Delete this paper from your library?")) {
    papers.splice(index, 1);
    render();
  }
});

render();
