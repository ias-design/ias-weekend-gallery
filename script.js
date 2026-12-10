// IAS Weekends Gallery - v2 (updated 10 Dec 2026)
const galleries = {
  austria2024:    { folder: 'photos/austria2024',    count: 42, fullFolder: 'photos/austria2024/full' },
  portugal2025:   { folder: 'photos/portugal2025',   count: 62, fullFolder: 'photos/portugal2025/full' },
  switzerland2025:{ folder: 'photos/switzerland2025',count: 66, fullFolder: 'photos/switzerland2025/full' },
  greece2026:     { folder: 'photos/greece2026',     count: 280, fullFolder: 'photos/greece2026/full' },

  // Montreux photos live in a second repo (ias-design/ias-gallery-montreux2026) to stay under GitHub's 1 GB limit.
  // Photos are numbered by folder: room shots (folder 0) = 1-13, folder 1 = 1001, 1002 ...; folder 5 = 5001 ...; 13 = the two closing shots.
  // To add photos to a folder: upload the next numbers and raise that folder's count below.
  // A list in quotes sets the exact order for that position (folder 5 has later additions slotted in by time): '-1' = very first, '12.5' = just before the closing shots.
  montreux2026: {
    folder:     'https://ias-design.github.io/ias-gallery-montreux2026/montreux2026',
    fullFolder: 'https://ias-design.github.io/ias-gallery-montreux2026/montreux2026/full',
    sections: { '-1': ['first'], 0: 13, 1: 22, 2: 23, 3: 16, 4: 29,
      5: ['5001', '5002', '5003', '5004', '5005', '5006', '5007', '5008', '5009', '5010', '5011', '5012', '5027', '5013', '5014', '5015', '5016', '5017', '5018', '5019', '5020', '5021', '5022', '5023', '5024', '5025', '5026', '5028', '5029'],
      6: 20, 7: 9, 8: 8, 9: 47, 10: 46, 11: 42, 12: 44, '12.5': ['extra1', 'extra2'], 13: 2 },
    skip: ['4003']   // photos taken out of the gallery
  }
};

const PASSWORD = 'ias-weekends';

var lightboxPhotos = [];
var lightboxIndex = 0;

var pwScreen   = document.getElementById('password-screen');
var mainSite   = document.getElementById('main-site');
var pwInput    = document.getElementById('pw-input');
var pwBtn      = document.getElementById('pw-btn');
var pwError    = document.getElementById('pw-error');
var dropToggle = document.querySelector('.dropdown-toggle');
var dropMenu   = document.querySelector('.dropdown-menu');
var lightbox   = document.getElementById('lightbox');
var lbOverlay  = document.getElementById('lb-overlay');
var lbImg      = document.getElementById('lb-img');
var lbClose    = document.getElementById('lb-close');
var lbPrev     = document.getElementById('lb-prev');
var lbNext     = document.getElementById('lb-next');
var lbDownload = document.getElementById('lb-download');

/* ---- Password ---- */
function checkPassword() {
  if (pwInput.value.trim() === PASSWORD) {
    pwScreen.style.display = 'none';
    mainSite.style.display = 'block';
  } else {
    pwError.style.display = 'block';
    pwInput.value = '';
    pwInput.focus();
  }
}
pwBtn.addEventListener('click', checkPassword);
pwInput.addEventListener('keydown', function(e) { if (e.key === 'Enter') checkPassword(); });

/* ---- Dropdown ---- */
dropToggle.addEventListener('click', function(e) {
  e.stopPropagation();
  dropMenu.classList.toggle('open');
});
document.addEventListener('click', function() { dropMenu.classList.remove('open'); });

dropMenu.querySelectorAll('a').forEach(function(link) {
  link.addEventListener('click', function(e) {
    e.preventDefault();
    var id = link.dataset.gallery;
    showGallery(id);
    dropMenu.classList.remove('open');
    dropMenu.querySelectorAll('a').forEach(function(a) { a.classList.remove('active'); });
    link.classList.add('active');
    dropToggle.textContent = link.textContent + ' \u25be';
  });
});

/* ---- Show Gallery ---- */
function showGallery(id) {
  var cfg = galleries[id];
  if (!cfg) return;

  document.querySelectorAll('.gallery-section').forEach(function(s) { s.style.display = 'none'; });

  var section = document.getElementById(id);
  var grid    = document.getElementById('grid-' + id);
  if (!section || !grid) return;

  section.style.display = 'block';

  if (grid.dataset.loaded === '1') { lightboxPhotos = cfg.photos; return; }
  grid.dataset.loaded = '1';

  lightboxPhotos = [];
  cfg.photos = lightboxPhotos;

  var names = [];
  if (cfg.sections) {
    Object.keys(cfg.sections).map(Number).sort(function(a, b) { return a - b; }).forEach(function(sec) {
      var v = cfg.sections[sec];
      if (Array.isArray(v)) { v.forEach(function(n) { names.push(String(n)); }); return; }
      for (var j = 1; j <= v; j++) names.push(String(sec * 1000 + j));
    });
  } else {
    for (var k = 1; k <= cfg.count; k++) names.push(String(k).padStart(3, '0'));
  }
  if (cfg.skip) names = names.filter(function(n) { return cfg.skip.indexOf(n) === -1; });

  for (var i = 1; i <= names.length; i++) {
    var num    = names[i - 1];
    var imgSrc = cfg.folder + '/' + num + '.jpg';
    var dlHref = (cfg.fullFolder ? cfg.fullFolder : cfg.folder) + '/' + num + '.jpg';

    lightboxPhotos.push({ src: imgSrc, dl: dlHref, name: num + '.jpg' });

    var wrapper = document.createElement('div');
    wrapper.className = 'photo-wrapper';
    wrapper.dataset.idx = String(i - 1);

    var img = document.createElement('img');
    img.src     = imgSrc;
    img.loading = 'lazy';
    img.alt     = 'Photo ' + num;

    var dlBtn = document.createElement('a');
    dlBtn.className   = 'download-btn';
    dlBtn.href        = dlHref;
    dlBtn.download    = num + '.jpg';
    dlBtn.textContent = '\u2193';

    wrapper.addEventListener('click', function(e) {
      if (e.target.classList.contains('download-btn')) return;
      openLightbox(parseInt(this.dataset.idx, 10));
    });

    wrapper.appendChild(img);
    wrapper.appendChild(dlBtn);
    grid.appendChild(wrapper);
  }
}

/* ---- Lightbox ---- */
function openLightbox(index) {
  lightboxIndex = index;
  updateLightbox();
  lightbox.classList.add('active');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  lightbox.classList.remove('active');
  document.body.style.overflow = '';
}

function updateLightbox() {
  var photo = lightboxPhotos[lightboxIndex];
  if (!photo) return;
  lbImg.src           = photo.src;
  lbDownload.href     = photo.dl;
  lbDownload.download = photo.name;
}

lbClose.addEventListener('click', closeLightbox);
lbOverlay.addEventListener('click', closeLightbox);

lbPrev.addEventListener('click', function() {
  lightboxIndex = (lightboxIndex - 1 + lightboxPhotos.length) % lightboxPhotos.length;
  updateLightbox();
});
lbNext.addEventListener('click', function() {
  lightboxIndex = (lightboxIndex + 1) % lightboxPhotos.length;
  updateLightbox();
});

document.addEventListener('keydown', function(e) {
  if (!lightbox.classList.contains('active')) return;
  if (e.key === 'ArrowLeft')  { lightboxIndex = (lightboxIndex - 1 + lightboxPhotos.length) % lightboxPhotos.length; updateLightbox(); }
  if (e.key === 'ArrowRight') { lightboxIndex = (lightboxIndex + 1) % lightboxPhotos.length; updateLightbox(); }
  if (e.key === 'Escape')     { closeLightbox(); }
});
