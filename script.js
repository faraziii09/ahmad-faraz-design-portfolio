'use strict';
const projects = window.PORTFOLIO_PROJECTS || [];
const dialog = document.querySelector('#project-dialog');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#primary-nav');
let currentProject = null, imageIndex = 0, opener = null, viewer = null, viewerModule = null, viewToken = 0;
menu.addEventListener('click', () => {
 const open = menu.getAttribute('aria-expanded') !== 'true';
 menu.setAttribute('aria-expanded', String(open)); menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation'); nav.classList.toggle('open', open);
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
 nav.classList.remove('open'); menu.setAttribute('aria-expanded', 'false'); menu.setAttribute('aria-label', 'Open navigation');
}));
document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
 const filter = button.dataset.filter;
 document.querySelectorAll('[data-filter]').forEach(b => { const active = b === button; b.classList.toggle('active', active); b.setAttribute('aria-pressed', String(active)); });
 let count = 0;
 document.querySelectorAll('.project-card').forEach(card => { card.hidden = filter !== 'all' && card.dataset.category !== filter; if (!card.hidden) count++; });
 document.querySelector('#project-count').textContent = `Showing ${count} projects`;
}));
function showImage(index) {
 if (!currentProject) return;
 imageIndex = (index + currentProject.images.length) % currentProject.images.length;
 const entry = currentProject.images[imageIndex], image = document.querySelector('#gallery-image');
 image.src = entry.src; image.alt = `${currentProject.title} — ${entry.label}`;
 document.querySelector('#gallery-label').textContent = `${String(imageIndex + 1).padStart(2, '0')} / ${String(currentProject.images.length).padStart(2, '0')} — ${entry.label}`;
 document.querySelector('#full-image').href = entry.src;
 document.querySelectorAll('#gallery-thumbs button').forEach((button, i) => button.setAttribute('aria-pressed', String(i === imageIndex)));
}
function galleryMode() {
 viewToken++;
 document.querySelector('#gallery-tab').setAttribute('aria-pressed', 'true'); document.querySelector('#model-tab').setAttribute('aria-pressed', 'false');
 document.querySelector('#gallery-panel').hidden = false; document.querySelector('#model-panel').hidden = true;
 if (viewer) { viewer.remove(); viewer = null; }
}
function openProject(id, trigger) {
 const project = projects.find(p => p.id === id); if (!project) return;
 currentProject = project; opener = trigger; galleryMode();
 document.querySelector('#dialog-title').textContent = project.title;
 document.querySelector('#dialog-category').textContent = project.label;
 document.querySelector('#dialog-number').textContent = `PROJECT ${String(projects.indexOf(project) + 1).padStart(2, '0')} / 06`;
 document.querySelector('#dialog-description').textContent = project.description;
 const focus = document.querySelector('#dialog-focus'); focus.replaceChildren();
 project.focus.forEach(item => { const li = document.createElement('li'); li.textContent = item; focus.append(li); });
 const thumbs = document.querySelector('#gallery-thumbs'); thumbs.replaceChildren();
 project.images.forEach((entry, i) => {
  const button = document.createElement('button'); button.type = 'button'; button.setAttribute('aria-label', `Show ${entry.label}`); button.setAttribute('aria-pressed', String(i === 0));
  const img = document.createElement('img'); img.src = entry.src; img.alt = ''; img.loading = 'lazy';
  const span = document.createElement('span'); span.textContent = entry.label;
  button.append(img, span); button.addEventListener('click', () => showImage(i)); thumbs.append(button);
 });
 const select = document.querySelector('#model-variant'); select.replaceChildren();
 project.models.forEach((model, i) => { const option = document.createElement('option'); option.value = String(i); option.textContent = model.label; select.append(option); });
 showImage(0); dialog.showModal(); dialog.scrollTop = 0; document.body.classList.add('modal-open'); document.querySelector('.close-dialog').focus({preventScroll:true});
}
document.querySelectorAll('[data-project]').forEach(button => button.addEventListener('click', () => openProject(button.dataset.project, button)));
document.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', () => { viewToken++; if (viewer) { viewer.remove(); viewer = null; } document.body.classList.remove('modal-open'); currentProject = null; if (opener) opener.focus({preventScroll:true}); });
dialog.addEventListener('click', event => { if (event.target === dialog) { const rect = dialog.getBoundingClientRect(); if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) dialog.close(); } });
document.querySelector('.gallery-prev').addEventListener('click', () => showImage(imageIndex - 1));
document.querySelector('.gallery-next').addEventListener('click', () => showImage(imageIndex + 1));
dialog.addEventListener('keydown', event => {
 if (!document.querySelector('#gallery-panel').hidden && !['INPUT', 'SELECT'].includes(event.target.tagName)) {
  if (event.key === 'ArrowLeft') { event.preventDefault(); showImage(imageIndex - 1); }
  if (event.key === 'ArrowRight') { event.preventDefault(); showImage(imageIndex + 1); }
 }
});
document.querySelector('#gallery-tab').addEventListener('click', galleryMode);
function loadViewerModule() {
 if (customElements.get('model-viewer')) return Promise.resolve();
 if (viewerModule) return viewerModule;
 viewerModule = new Promise((resolve, reject) => {
  const script = document.createElement('script'); script.type = 'module'; script.src = 'assets/vendor/model-viewer.min.js';
  const timeout = setTimeout(() => reject(new Error('Viewer loading timed out')), 25000);
  script.onerror = () => { clearTimeout(timeout); viewerModule = null; script.remove(); reject(new Error('Viewer unavailable')); };
  script.onload = () => customElements.whenDefined('model-viewer').then(() => { clearTimeout(timeout); resolve(); });
  document.head.append(script);
 });
 return viewerModule;
}
async function modelMode() {
 if (!currentProject) return;
 const token = ++viewToken;
 document.querySelector('#gallery-tab').setAttribute('aria-pressed', 'false'); document.querySelector('#model-tab').setAttribute('aria-pressed', 'true');
 document.querySelector('#gallery-panel').hidden = true; document.querySelector('#model-panel').hidden = false;
 const status = document.querySelector('#model-status'); status.classList.remove('model-error');
 if (location.protocol === 'file:') {
  status.textContent = 'Open the live portfolio to explore interactive 3D. Renders and drawings are available here.';
  const a = document.createElement('a'); a.href = 'https://faraziii09.github.io/ahmad-faraz-design-portfolio/'; a.textContent = ' Open live site ↗'; a.target = '_blank'; a.rel = 'noopener'; status.append(a); return;
 }
 status.textContent = 'Preparing the interactive viewer…';
 try {
  await loadViewerModule();
  if (token !== viewToken || !currentProject || !dialog.open) return;
  if (viewer) viewer.remove();
  viewer = document.createElement('model-viewer');
  viewer.setAttribute('camera-controls', ''); viewer.setAttribute('touch-action', 'pan-y'); viewer.setAttribute('shadow-intensity', '0.65'); viewer.setAttribute('exposure', '1');
  viewer.setAttribute('camera-orbit', '35deg 65deg auto'); viewer.setAttribute('min-camera-orbit', 'auto 5deg auto'); viewer.setAttribute('interaction-prompt', 'none');
  viewer.setAttribute('alt', `Interactive 3D model of ${currentProject.title}`);
  viewer.addEventListener('load', () => { status.textContent = 'Model ready. Drag to explore.'; status.classList.remove('model-error'); });
  viewer.addEventListener('error', () => { status.textContent = 'This model could not be displayed. Try another configuration or explore the renders and drawings.'; status.classList.add('model-error'); });
  document.querySelector('#model-stage').replaceChildren(viewer); loadModelVariant();
 } catch (error) {
  if (token !== viewToken) return;
  status.textContent = 'The interactive viewer is unavailable. You can still explore every render and drawing.'; status.classList.add('model-error');
 }
}
function loadModelVariant() {
 if (!viewer || !currentProject) return;
 const index = Number(document.querySelector('#model-variant').value), model = currentProject.models[index];
 document.querySelector('#model-status').classList.remove('model-error');
 document.querySelector('#model-status').textContent = `Loading ${model.label.toLowerCase()}${model.size > 5 ? ' — this detailed environment may take a few moments' : ''}…`;
 viewer.setAttribute('src', model.src); viewer.setAttribute('camera-orbit', '35deg 65deg auto'); viewer.setAttribute('camera-target', 'auto auto auto');
}
document.querySelector('#model-tab').addEventListener('click', modelMode);
document.querySelector('#model-variant').addEventListener('change', loadModelVariant);
document.querySelector('#reset-model').addEventListener('click', () => { if (viewer) { viewer.cameraOrbit = '35deg 65deg auto'; viewer.cameraTarget = 'auto auto auto'; viewer.fieldOfView = 'auto'; } });
document.querySelector('#discuss-project').addEventListener('click', () => { dialog.close(); document.querySelector('#contact').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'}); });
document.querySelector('#year').textContent = String(new Date().getFullYear());
