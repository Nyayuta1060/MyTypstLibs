const catalog = document.querySelector('#library-list');
const catalogStatus = document.querySelector('#catalog-status');
const search = document.querySelector('#search');
const panel = document.querySelector('#install');
const versionSelect = document.querySelector('#version');
const manual = document.querySelector('#manual');
const installCode = document.querySelector('#install-code');
const importCode = document.querySelector('#import-code');
const copyStatus = document.querySelector('#copy-status');
const copyButtons = document.querySelectorAll('[data-copy]');

let libraries = [];
let selectedLibrary;
let installer;

function normalize(value) {
  return value.normalize('NFKC').toLowerCase();
}

function versionLabel(release) {
  return release.commit ? release.version + ' 開発版' : release.version;
}

function shellWord(value) {
  return "'" + value.replaceAll("'", "'\\''") + "'";
}

function createLink(url, label) {
  const link = document.createElement('a');
  link.href = url;
  link.textContent = label;
  return link;
}

function renderInstall() {
  const release = selectedLibrary.versions[versionSelect.selectedIndex];
  const packageName = selectedLibrary.package;
  const packageId = '@local/' + packageName + ':' + release.version;
  const repoUrl = 'https://github.com/Nyayuta1060/' + selectedLibrary.repository;
  const sourceArchive = Boolean(release.commit);
  const archiveUrl = sourceArchive
    ? repoUrl + '/archive/' + release.commit + '.tar.gz'
    : repoUrl + '/releases/download/' + release.tag + '/' + packageName + '-' + release.version + '.tar.gz';
  const archiveRoot = sourceArchive ? selectedLibrary.repository + '-' + release.commit + '/dev' : '.';

  document.querySelector('#package-id').textContent = packageId;
  document.querySelector('#package-path').textContent = 'local/' + packageName + '/' + release.version + '/';
  document.querySelector('#archive').href = archiveUrl;
  document.querySelector('#manual-source').textContent = sourceArchive
    ? '展開した dev/ の中身（typst.toml など）'
    : '展開したファイル（typst.toml など）';

  if (installer) {
    const words = [installer, 'typst-install', packageName, release.version, archiveUrl, archiveRoot];
    installCode.textContent = 'sh -c ' + words.map(shellWord).join(' ');
  }

  importCode.textContent = [
    selectedLibrary.imports,
    '#import "' + packageId + '": *',
  ].filter(Boolean).join('\n');

  const links = document.querySelector('#package-links');
  if (sourceArchive) {
    const docs = repoUrl + '/blob/' + release.commit;
    links.replaceChildren(
      createLink(docs + '/docs/index.md', 'ドキュメント'),
      createLink(docs + '/docs/api.md', 'API'),
      createLink(docs + '/examples/basic.typ', '使用例'),
      createLink(repoUrl, 'ソース'),
    );
  } else {
    links.replaceChildren(
      createLink(repoUrl + '/releases/tag/' + release.tag, 'リリース'),
      createLink(repoUrl + '/tree/' + release.tag + '/dev', 'ソース'),
    );
  }

  copyStatus.textContent = '';
  copyButtons.forEach((button) => { button.textContent = 'コピー'; });
}

function selectLibrary(library) {
  if (selectedLibrary === library) return;
  selectedLibrary = library;
  panel.hidden = !library;
  catalog.querySelectorAll('button').forEach((button) => {
    button.setAttribute('aria-pressed', String(button.dataset.package === library?.package));
  });
  if (!library) return;

  const fixedVersion = document.querySelector('#fixed-version');
  const onlyOneVersion = library.versions.length === 1;
  document.querySelector('#version-control').hidden = onlyOneVersion;
  fixedVersion.hidden = !onlyOneVersion;
  fixedVersion.textContent = versionLabel(library.versions[0]);
  versionSelect.replaceChildren(...library.versions.map((release) => {
    const option = document.createElement('option');
    option.textContent = versionLabel(release);
    option.value = release.version;
    return option;
  }));
  manual.open = !installer;
  renderInstall();
}

function renderLibrary(library, isSelected) {
  const button = document.createElement('button');
  button.className = 'library-card';
  button.type = 'button';
  button.dataset.package = library.package;
  button.setAttribute('aria-pressed', String(isSelected));

  const name = document.createElement('strong');
  name.className = 'library-name';
  name.textContent = library.package;
  const version = document.createElement('span');
  version.className = 'library-version';
  version.textContent = versionLabel(library.versions[0]);
  const summary = document.createElement('span');
  summary.className = 'library-summary';
  summary.textContent = library.summary;

  button.append(name, version, summary);
  button.addEventListener('click', () => {
    selectLibrary(library);
    if (matchMedia('(max-width: 700px)').matches) {
      panel.scrollIntoView({block: 'start'});
    }
  });
  return button;
}

function renderCatalog() {
  const terms = normalize(search.value).trim().split(/\s+/);
  const shown = libraries.filter((library) => {
    const text = normalize([library.package, library.summary, library.keywords].join(' '));
    return terms.every((term) => text.includes(term));
  });
  const next = shown.includes(selectedLibrary) ? selectedLibrary : shown[0];

  catalog.replaceChildren(...shown.map((library) => renderLibrary(library, library === next)));
  catalogStatus.hidden = shown.length > 0;
  catalogStatus.textContent = '該当なし';
  selectLibrary(next);
}

async function fetchFile(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error(url + ': ' + response.status);
  return response;
}

async function init() {
  [libraries, installer] = await Promise.all([
    fetchFile('data/libraries.json').then((response) => response.json()),
    fetchFile('assets/install.sh').then((response) => response.text()).then((script) => script.trim()).catch(() => ''),
  ]);
  document.querySelector('#terminal').hidden = !installer;
  document.querySelector('#installer-status').hidden = Boolean(installer);
  search.addEventListener('input', renderCatalog);
  versionSelect.addEventListener('change', renderInstall);
  renderCatalog();
}

copyButtons.forEach((button) => {
  button.addEventListener('click', async () => {
    const code = document.getElementById(button.dataset.copy);
    copyStatus.textContent = '';
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'コピー済み';
      copyStatus.textContent = 'コピーしました。';
    } catch {
      window.getSelection()?.selectAllChildren(code);
      button.textContent = '選択済み';
      copyStatus.textContent = '選択したテキストを手動でコピーできます。';
    }
  });
});

init().catch((error) => {
  console.error(error);
  catalogStatus.textContent = '一覧を読み込めませんでした。';
});
