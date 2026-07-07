const state = {
  libraries: [],
  filter: 'all',
  query: '',
};

const libraryGrid = document.querySelector('#library-grid');
const compareBody = document.querySelector('#compare-body');
const emptyState = document.querySelector('#empty-state');
const searchInput = document.querySelector('#search');
const filterButtons = document.querySelectorAll('[data-filter]');
const libraryCount = document.querySelector('#library-count');

function normalize(value) {
  return String(value || '').toLowerCase();
}

function matchesLibrary(library) {
  const query = normalize(state.query).trim();
  const matchesFilter = state.filter === 'all' || library.kind === state.filter;
  if (!matchesFilter) return false;
  if (!query) return true;

  const haystack = [
    library.name,
    library.package,
    library.kind,
    library.summary,
    library.tags.join(' '),
    library.features.join(' '),
    (library.changes || []).join(' '),
    library.updated,
  ].map(normalize).join(' ');

  return haystack.includes(query);
}

function createLink(href, label) {
  const anchor = document.createElement('a');
  anchor.href = href;
  anchor.textContent = label;
  return anchor;
}

function renderLibraries() {
  const visible = state.libraries.filter(matchesLibrary);
  libraryGrid.replaceChildren(...visible.map(renderCard));
  emptyState.hidden = visible.length > 0;
}

function renderCard(library) {
  const article = document.createElement('article');
  article.className = 'library-card';

  const top = document.createElement('div');
  top.className = 'card-top';

  const titleWrap = document.createElement('div');
  const packageName = document.createElement('div');
  packageName.className = 'package-name';
  packageName.textContent = `@local/${library.package}:${library.version}`;
  const title = document.createElement('h3');
  title.textContent = library.name;
  titleWrap.append(packageName, title);

  const badge = document.createElement('span');
  badge.className = 'badge';
  badge.textContent = library.kind;
  top.append(titleWrap, badge);

  const summary = document.createElement('p');
  summary.className = 'summary';
  summary.textContent = library.summary;

  const meta = document.createElement('div');
  meta.className = 'card-meta';
  meta.textContent = `Updated ${library.updated || 'unknown'} · ${library.status}`;

  const tags = document.createElement('ul');
  tags.className = 'tag-list';
  library.tags.forEach((tag) => {
    const item = document.createElement('li');
    item.className = 'tag';
    item.textContent = tag;
    tags.append(item);
  });

  const features = document.createElement('ul');
  features.className = 'feature-list';
  library.features.forEach((feature) => {
    const item = document.createElement('li');
    item.textContent = feature;
    features.append(item);
  });

  const changes = document.createElement('ul');
  changes.className = 'change-list';
  (library.changes || []).forEach((change) => {
    const item = document.createElement('li');
    item.textContent = change;
    changes.append(item);
  });

  const install = document.createElement('code');
  install.className = 'install-block';
  install.textContent = library.install;

  const links = document.createElement('div');
  links.className = 'link-row';
  links.append(
    createLink(library.docsPath, 'Docs'),
    createLink(library.apiPath, 'API'),
    createLink(library.examplePath, 'Example'),
    createLink(library.repoPath, 'Repo'),
  );

  article.append(top, meta, summary, tags, features);
  if (changes.childElementCount > 0) {
    article.append(changes);
  }
  article.append(install, links);
  return article;
}

function renderComparison() {
  const rows = state.libraries.map((library) => {
    const row = document.createElement('tr');
    const name = document.createElement('td');
    name.innerHTML = `<strong>${library.package}</strong><br><span class="package-name">${library.version}</span>`;

    const useCase = document.createElement('td');
    useCase.textContent = library.summary;

    const helpers = document.createElement('td');
    helpers.textContent = library.features.join(' / ');

    const docs = document.createElement('td');
    docs.append(createLink(library.docsPath, 'Docs'));

    row.append(name, useCase, helpers, docs);
    return row;
  });

  compareBody.replaceChildren(...rows);
}

function bindEvents() {
  searchInput.addEventListener('input', (event) => {
    state.query = event.target.value;
    renderLibraries();
  });

  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      state.filter = button.dataset.filter;
      filterButtons.forEach((item) => item.classList.toggle('active', item === button));
      renderLibraries();
    });
  });
}

async function init() {
  bindEvents();
  const response = await fetch('data/libraries.json');
  state.libraries = await response.json();
  libraryCount.textContent = state.libraries.length;
  renderLibraries();
  renderComparison();
}

init().catch((error) => {
  console.error(error);
  emptyState.hidden = false;
  emptyState.textContent = 'ライブラリ一覧の読み込みに失敗しました。';
});
