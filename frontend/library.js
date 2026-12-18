import { api, clearSession, getStoredUser, isLoggedIn, redirectToLogin } from './src/lib/api.js';

const PAGE_SIZE = 24;

const grid = document.getElementById('paperGrid');
const emptyState = document.getElementById('emptyState');
const statusLine = document.getElementById('libStatus');
const loadMoreWrap = document.getElementById('loadMoreWrap');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const searchInput = document.getElementById('libSearch');
const topSearch = document.getElementById('topSearch');
const chips = document.querySelectorAll('.chip');
const userName = document.getElementById('userName');
const topAvatar = document.getElementById('topAvatar');
const logoutLink = document.getElementById('logoutLink');
const uploadNewBtn = document.getElementById('uploadNewBtn');

const summaryModal = document.getElementById('summaryModal');
const summaryTitle = document.getElementById('summaryTitle');
const summaryBody = document.getElementById('summaryBody');
const summaryProvider = document.getElementById('summaryProvider');
const summaryClose = document.getElementById('summaryClose');
const summaryRefresh = document.getElementById('summaryRefresh');

const trashIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 6h16M9 6V4h6v2M6 6l1 15h10l1-15M10 10v8M14 10v8"/></svg>';
const starIcon = (filled) =>
  `<svg viewBox="0 0 24 24" fill="${filled ? 'currentColor' : 'none'}" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="m12 3.2 2.6 5.6 6.1.9-4.4 4.3 1 6.1-5.3-2.8-5.3 2.8 1-6.1L3.3 9.7l6.1-.9z"/></svg>`;
const sparkleIcon =
  '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M10 3l1.8 5.2L17 10l-5.2 1.8L10 17l-1.8-5.2L3 10l5.2-1.8zM18 14l.8 2.2L21 17l-2.2.8L18 20l-.8-2.2L15 17l2.2-.8zM18 2l.6 1.4L20 4l-1.4.6L18 6l-.6-1.4L16 4l1.4-.6z"/></svg>';

let papers = [];
let total = 0;
let activeFilter = 'all';
let query = '';
let requestSeq = 0;
let activeSummaryId = null;

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text == null ? '' : String(text);
  return div.innerHTML;
}

function formatDate(value) {
  if (!value) return '';
  const iso = String(value).includes('T') ? value : `${String(value).replace(' ', 'T')}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(value);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isRecent(value) {
  if (!value) return false;
  const iso = String(value).includes('T') ? value : `${String(value).replace(' ', 'T')}Z`;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;
  return Date.now() - date.getTime() < 7 * 24 * 60 * 60 * 1000;
}

function badgeFor(paper) {
  if (paper.hasSummary) return 'AI Summarized';
  if (paper.isFavorite) return 'Favorited';
  if (isRecent(paper.createdAt)) return 'Recent';
  return 'Paper';
}

function showStatus(message) {
  statusLine.textContent = message || '';
  statusLine.hidden = !message;
}

function showEmpty(message) {
  emptyState.textContent = message;
  emptyState.hidden = !message;
}

function render() {
  grid.innerHTML = papers
    .map(
      (paper) => `
      <article class="card" data-id="${paper.id}">
        <div class="card-top">
          <span class="badge">${escapeHtml(badgeFor(paper))}</span>
          <div class="card-actions">
            <button type="button" class="fav-btn${paper.isFavorite ? ' is-active' : ''}" data-action="favorite" data-id="${paper.id}"
              aria-label="${paper.isFavorite ? 'Remove from favorites' : 'Add to favorites'}"
              aria-pressed="${paper.isFavorite ? 'true' : 'false'}">
              ${starIcon(paper.isFavorite)}
            </button>
            <button type="button" class="delete-btn" data-action="delete" data-id="${paper.id}"
              aria-label="Delete ${escapeHtml(paper.title)}">
              ${trashIcon}
            </button>
          </div>
        </div>
        <h2>${escapeHtml(paper.title)}</h2>
        <p class="meta">
          ${escapeHtml(paper.authors || 'Unknown author')}<br />
          ${escapeHtml([paper.year, paper.venue].filter(Boolean).join(' • ') || formatDate(paper.createdAt))}
        </p>
        <button type="button" class="summary-btn" data-action="summary" data-id="${paper.id}">
          ${sparkleIcon} ${paper.hasSummary ? 'View AI Summary' : 'Get AI Summary'}
        </button>
      </article>`
    )
    .join('');

  loadMoreWrap.hidden = papers.length >= total || papers.length === 0;
  loadMoreBtn.disabled = false;
  loadMoreBtn.textContent = 'Load more papers';
}

async function loadPapers({ append = false } = {}) {
  const seq = ++requestSeq;
  const offset = append ? papers.length : 0;

  if (!append) {
    papers = [];
    render();
    showEmpty('');
    showStatus('Loading papers...');
  } else {
    loadMoreBtn.disabled = true;
    loadMoreBtn.textContent = 'Loading...';
  }

  const params = new URLSearchParams({ limit: String(PAGE_SIZE), offset: String(offset) });
  if (query) params.set('search', query);
  if (activeFilter === 'Favorited') params.set('favorite', 'true');
  if (activeFilter === 'AI Summarized') params.set('summary', 'true');
  if (activeFilter === 'Recent') params.set('sort', 'newest');

  try {
    const data = await api(`/api/papers?${params.toString()}`);
    if (seq !== requestSeq) return;

    papers = append ? [...papers, ...(data.papers || [])] : data.papers || [];
    total = data.total || 0;
    showStatus('');
    render();

    if (!papers.length) {
      showEmpty(
        query || activeFilter !== 'all'
          ? 'No papers match your search or filter.'
          : 'No papers yet. Upload your first PDF to get started.'
      );
    }
  } catch (error) {
    if (seq !== requestSeq) return;
    showStatus(`Could not load papers: ${error.message}`);
    showEmpty('');
    loadMoreBtn.disabled = false;
    loadMoreBtn.textContent = 'Try again';
  }
}

async function toggleFavorite(paper) {
  try {
    const data = await api(`/api/papers/${paper.id}/favorite`, {
      method: 'PATCH',
      body: { favorite: !paper.isFavorite },
    });
    paper.isFavorite = Boolean(data?.paper?.isFavorite);
    if (activeFilter === 'Favorited' && !paper.isFavorite) {
      papers = papers.filter((item) => item.id !== paper.id);
      total = Math.max(0, total - 1);
    }
    render();
    if (!papers.length) showEmpty('No papers match your search or filter.');
  } catch (error) {
    showStatus(`Could not update favorite: ${error.message}`);
  }
}

async function deletePaper(paper) {
  if (!window.confirm(`Delete "${paper.title}" from your library?`)) return;
  try {
    await api(`/api/papers/${paper.id}`, { method: 'DELETE' });
    papers = papers.filter((item) => item.id !== paper.id);
    total = Math.max(0, total - 1);
    render();
    if (!papers.length) {
      showEmpty(query || activeFilter !== 'all' ? 'No papers match your search or filter.' : 'No papers yet. Upload your first PDF to get started.');
    }
  } catch (error) {
    showStatus(`Could not delete paper: ${error.message}`);
  }
}

function providerLabel(provider) {
  if (provider === 'gemini') return 'Generated by Gemini AI';
  if (provider === 'extractive') return 'Generated offline (add GEMINI_API_KEY for AI summaries)';
  if (provider === 'cached') return 'Saved summary — click Regenerate for a fresh one';
  return '';
}

async function requestSummary(refresh) {
  if (!activeSummaryId) return;
  summaryRefresh.disabled = true;
  summaryBody.textContent = 'Generating summary...';
  summaryProvider.textContent = '';
  try {
    const data = await api(
      `/api/papers/${activeSummaryId}/summary${refresh ? '?refresh=true' : ''}`,
      { method: 'POST' }
    );
    summaryBody.textContent = data?.paper?.summary || 'No summary available for this paper.';
    summaryProvider.textContent = providerLabel(data?.provider);

    const paper = papers.find((item) => item.id === activeSummaryId);
    if (paper) {
      paper.hasSummary = true;
      render();
    }
  } catch (error) {
    summaryBody.textContent = error.message;
  } finally {
    summaryRefresh.disabled = false;
  }
}

function openSummary(paper) {
  activeSummaryId = paper.id;
  summaryTitle.textContent = paper.title;
  summaryBody.textContent = paper.summary || '';
  summaryProvider.textContent = '';
  summaryModal.hidden = false;
  if (paper.summary) {
    summaryProvider.textContent = 'Saved summary — click Regenerate for a fresh one';
  } else {
    requestSummary(false);
  }
}

function closeSummary() {
  summaryModal.hidden = true;
  activeSummaryId = null;
}

grid.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;
  const paper = papers.find((item) => item.id === Number(button.dataset.id));
  if (!paper) return;

  if (button.dataset.action === 'favorite') toggleFavorite(paper);
  if (button.dataset.action === 'delete') deletePaper(paper);
  if (button.dataset.action === 'summary') openSummary(paper);
});

chips.forEach((chip) => {
  chip.addEventListener('click', () => {
    activeFilter = chip.dataset.filter;
    chips.forEach((other) => {
      const isActive = other === chip;
      other.classList.toggle('active', isActive);
      other.setAttribute('aria-pressed', String(isActive));
    });
    loadPapers();
  });
});

let searchTimer = null;
function scheduleSearch(value) {
  query = value.trim();
  window.clearTimeout(searchTimer);
  searchTimer = window.setTimeout(() => loadPapers(), 300);
}

searchInput.addEventListener('input', () => {
  topSearch.value = searchInput.value;
  scheduleSearch(searchInput.value);
});

topSearch.addEventListener('input', () => {
  searchInput.value = topSearch.value;
  scheduleSearch(topSearch.value);
});

loadMoreBtn.addEventListener('click', () => {
  if (loadMoreBtn.textContent === 'Try again') {
    loadPapers();
  } else {
    loadPapers({ append: true });
  }
});

summaryClose.addEventListener('click', closeSummary);
summaryRefresh.addEventListener('click', () => requestSummary(true));
summaryModal.addEventListener('click', (event) => {
  if (event.target === summaryModal) closeSummary();
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && !summaryModal.hidden) closeSummary();
});

logoutLink.addEventListener('click', (event) => {
  event.preventDefault();
  clearSession();
  window.location.href = 'login.html';
});

uploadNewBtn.addEventListener('click', () => {
  window.location.href = 'index.html#upload';
});

// Fill the sidebar with the logged-in user's real details.
const stored = getStoredUser();
const applyUser = (user) => {
  if (!user) return;
  userName.textContent = user.name || 'Researcher';
  topAvatar.textContent = (user.name || 'U').trim().charAt(0).toUpperCase();
};
applyUser(stored);

const urlParams = new URLSearchParams(window.location.search);
const initialQuery = (urlParams.get('search') || urlParams.get('q') || '').trim();
if (initialQuery) {
  query = initialQuery;
  searchInput.value = initialQuery;
  topSearch.value = initialQuery;
}

if (!isLoggedIn()) {
  redirectToLogin();
} else {
  api('/api/auth/me')
    .then((data) => applyUser(data?.user))
    .catch(() => {
      // 401 is handled by the api helper (session cleared + redirect).
    });

  loadPapers();
}
