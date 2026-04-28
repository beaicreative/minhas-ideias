/* ── CONSTANTS ── */
const MAX_TITLE = 90;
const STORAGE_KEY = 'minhas-ideias-items';

/* ── STATE ── */
let items = [];
let editingId = null;
let deleteTargetId = null;
let selectedType = 'texto';
let uploadedImageData = null;

/* ── STORAGE ── */
function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
}

function load() {
  try {
    items = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    items = [];
  }
}

function nextId() {
  return items.length ? Math.max(...items.map(i => i.id)) + 1 : 1;
}

/* ── RENDER ── */
function render() {
  const list = document.getElementById('list');

  if (!items.length) {
    list.innerHTML = `<div class="empty-state"><p>Nenhuma ideia ainda.</p><p>Toque em + NOVO para começar.</p></div>`;
    return;
  }

  list.innerHTML = items.map(item => {
    const label = { texto: 'Texto', link: 'Link', imagem: 'Imagem' }[item.cat];
    const title = item.title.length > MAX_TITLE ? item.title.slice(0, MAX_TITLE) + '…' : item.title;

    let primaryBtn = '';
    if (item.cat === 'texto') {
      primaryBtn = `<button class="btn btn-copy" onclick="doCopy(${item.id})">Copy</button>`;
    } else if (item.cat === 'link') {
      primaryBtn = `<button class="btn btn-open-link" onclick="doOpenLink(${item.id})">Abrir</button>`;
    } else {
      primaryBtn = `<button class="btn btn-open-img" onclick="doOpenImg(${item.id})">Abrir</button>`;
    }

    return `
      <div class="item" id="item-${item.id}">
        <div class="item-cat ${item.cat}">${label}</div>
        <div class="item-title"><span title="${item.title}">${title}</span></div>
        <div class="item-opts">
          ${primaryBtn}
          <button class="btn btn-edit" onclick="doEdit(${item.id})">Edit</button>
          <button class="btn btn-del"  onclick="doDelete(${item.id})">Del</button>
        </div>
      </div>`;
  }).join('');
}

/* ── ACTIONS ── */
function doCopy(id) {
  const item = items.find(i => i.id === id);
  if (!item) return;
  navigator.clipboard.writeText(item.body).catch(() => {
    const ta = document.createElement('textarea');
    ta.value = item.body;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  });
  toast('Texto copiado!');
}

function doOpenLink(id) {
  const item = items.find(i => i.id === id);
  if (item && item.body) window.open(item.body, '_blank');
}

function doOpenImg(id) {
  const item = items.find(i => i.id === id);
  if (!item) return;
  document.getElementById('img-preview-title').textContent = item.title;
  const imgEl = document.getElementById('img-preview-img');
  imgEl.src = item.body || '';
  document.getElementById('img-preview-overlay').classList.add('open');
}

function doEdit(id) {
  const item = items.find(i => i.id === id);
  if (!item) return;
  editingId = id;
  openSheet(item.cat, item);
}

function doDelete(id) {
  deleteTargetId = id;
  document.getElementById('confirm-overlay').classList.add('open');
}

function confirmDelete() {
  items = items.filter(i => i.id !== deleteTargetId);
  save();
  render();
  document.getElementById('confirm-overlay').classList.remove('open');
  deleteTargetId = null;
  toast('Item excluído.');
}

function cancelDelete() {
  document.getElementById('confirm-overlay').classList.remove('open');
  deleteTargetId = null;
}

/* ── SHEET (NOVO / EDIT) ── */
function openSheet(type, data = null) {
  selectedType = type || 'texto';
  uploadedImageData = null;
  editingId = data ? data.id : null;

  const isEdit = !!data;
  const typeOptions = document.getElementById('type-options');
  const sheetTitle = document.getElementById('sheet-title');

  if (isEdit) {
    typeOptions.style.display = 'none';
    sheetTitle.textContent = 'Editar Item';
  } else {
    typeOptions.style.display = 'flex';
    sheetTitle.textContent = 'Nova Ideia';
  }

  document.querySelectorAll('.type-opt').forEach(o => {
    o.classList.toggle('active', o.dataset.type === selectedType);
  });

  renderFormFields(data);
  document.getElementById('sheet-overlay').classList.add('open');
}

function closeSheet() {
  document.getElementById('sheet-overlay').classList.remove('open');
  editingId = null;
  uploadedImageData = null;
}

function selectType(el, type) {
  selectedType = type;
  document.querySelectorAll('.type-opt').forEach(o => o.classList.remove('active'));
  el.classList.add('active');
  renderFormFields(null);
}

function renderFormFields(data) {
  const container = document.getElementById('form-fields');
  const isEdit = !!data;

  let titleVal = isEdit ? data.title : '';
  let bodyVal  = isEdit ? data.body  : '';

  if (isEdit && data.cat !== selectedType) {
    bodyVal = '';
  }

  let bodyField = '';

  if (selectedType === 'texto') {
    bodyField = `
      <div class="form-group">
        <label>Mensagem</label>
        <textarea id="field-body" placeholder="Digite o texto..." oninput="syncBody()">${bodyVal}</textarea>
      </div>`;
  } else if (selectedType === 'link') {
    bodyField = `
      <div class="form-group">
        <label>URL</label>
        <input type="url" id="field-body" placeholder="https://..." value="${bodyVal}">
      </div>`;
  } else {
    bodyField = `
      <div class="form-group">
        <label>Imagem</label>
        <div class="upload-area" onclick="document.getElementById('file-input').click()">
          <img id="upload-preview" class="upload-preview" src="" alt="preview">
          <p id="upload-label">${isEdit && bodyVal ? 'Toque para trocar a imagem' : 'Toque para selecionar da galeria'}</p>
        </div>
        <input type="file" id="file-input" accept="image/*" onchange="handleUpload(event)">
      </div>`;
  }

  container.innerHTML = `
    <div class="form-group">
      <label>Título <span class="char-count" id="char-count">${titleVal.length}/${MAX_TITLE}</span></label>
      <input type="text" id="field-title" maxlength="${MAX_TITLE}" placeholder="Nome da ideia..." value="${titleVal}" oninput="updateCharCount()">
    </div>
    ${bodyField}`;

  if (isEdit && selectedType === 'imagem' && bodyVal) {
    const prev = document.getElementById('upload-preview');
    if (prev) { prev.src = bodyVal; prev.style.display = 'block'; }
    const lbl = document.getElementById('upload-label');
    if (lbl) lbl.textContent = 'Toque para trocar a imagem';
    uploadedImageData = bodyVal;
  }
}

function updateCharCount() {
  const input = document.getElementById('field-title');
  const count = document.getElementById('char-count');
  if (!input || !count) return;
  count.textContent = `${input.value.length}/${MAX_TITLE}`;
  count.classList.toggle('warn', input.value.length >= MAX_TITLE - 10);
}

function syncBody() {}

function handleUpload(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = ev => {
    uploadedImageData = ev.target.result;
    const prev = document.getElementById('upload-preview');
    if (prev) { prev.src = uploadedImageData; prev.style.display = 'block'; }
    const lbl = document.getElementById('upload-label');
    if (lbl) lbl.textContent = 'Imagem selecionada';
  };
  reader.readAsDataURL(file);
}

function saveItem() {
  const titleEl = document.getElementById('field-title');
  const title = titleEl ? titleEl.value.trim() : '';

  if (!title) { toast('Digite um título.'); return; }

  let body = '';

  if (selectedType === 'texto') {
    const bodyEl = document.getElementById('field-body');
    body = bodyEl ? bodyEl.value.trim() : '';
    if (!body) { toast('Digite o texto da mensagem.'); return; }
  } else if (selectedType === 'link') {
    const bodyEl = document.getElementById('field-body');
    body = bodyEl ? bodyEl.value.trim() : '';
    if (!body) { toast('Digite a URL do link.'); return; }
  } else {
    if (!uploadedImageData) { toast('Selecione uma imagem.'); return; }
    body = uploadedImageData;
  }

  if (editingId) {
    const idx = items.findIndex(i => i.id === editingId);
    if (idx > -1) {
      items[idx] = { id: editingId, cat: selectedType, title, body };
    }
  } else {
    items.push({ id: nextId(), cat: selectedType, title, body });
  }

  save();
  render();
  closeSheet();
  toast(editingId ? 'Item atualizado!' : 'Ideia salva!');
}

/* ── TOAST ── */
let toastTimer = null;
function toast(msg) {
  const el = document.getElementById('toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2200);
}

/* ── INIT ── */
document.addEventListener('DOMContentLoaded', () => {
  load();
  render();

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
});
