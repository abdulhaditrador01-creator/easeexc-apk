(function () {
  if (window.pdfjsLib) {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
  }

  let currentFile = null;
  let lastBlob = null;
  let lastFilename = '';
  let presetMode = null;

  const subtitles = {
    convert: 'Universal Offline Studio',
    studio: 'Dedicated File Tools',
    history: 'Recent Output History',
    settings: 'App Preferences'
  };

  // 1. Gold Dust Ambient Particles
  const canvas = document.getElementById('goldCanvas');
  const ctx = canvas.getContext('2d');
  let particles = [];
  function resizeCanvas() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  window.addEventListener('resize', resizeCanvas);
  resizeCanvas();
  for (let i = 0; i < 28; i++) {
    particles.push({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.8 + 0.5,
      s: Math.random() * 0.35 + 0.1
    });
  }
  function animateParticles() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = 'rgba(243, 210, 102, 0.35)';
    particles.forEach(p => {
      p.y -= p.s;
      if (p.y < 0) p.y = canvas.height;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(animateParticles);
  }
  animateParticles();

  // 2. Native Bottom Navigation Switcher
  function switchTab(tabName) {
    document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-item').forEach(b => b.classList.remove('active'));
    const targetScreen = document.getElementById('screen-' + tabName);
    const targetNav = document.querySelector(`.nav-item[data-tab="${tabName}"]`);
    if (targetScreen) targetScreen.classList.add('active');
    if (targetNav) targetNav.classList.add('active');
    document.getElementById('screenSubtitle').textContent = subtitles[tabName] || 'easeExc';
    if (tabName === 'history') renderHistory();
  }

  document.querySelectorAll('.nav-item').forEach(btn => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  // 3. Studio Tool Cards & Presets
  const fileInput = document.getElementById('fileInput');
  document.getElementById('pickFileBtn').addEventListener('click', () => {
    fileInput.removeAttribute('accept');
    fileInput.click();
  });

  document.querySelectorAll('.tool-card').forEach(card => {
    card.addEventListener('click', () => {
      fileInput.setAttribute('accept', card.dataset.accept);
      fileInput.click();
    });
  });

  document.querySelectorAll('.preset-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      presetMode = chip.dataset.preset;
      if (presetMode === 'img-512' || presetMode === 'img-100kb') {
        fileInput.setAttribute('accept', 'image/*');
      } else if (presetMode === 'doc-pdf') {
        fileInput.setAttribute('accept', '.docx,.txt');
      } else if (presetMode === 'html-zip') {
        fileInput.setAttribute('accept', '.html,.htm');
      }
      fileInput.click();
    });
  });

  document.getElementById('clearFileBtn').addEventListener('click', () => {
    currentFile = null;
    document.getElementById('workspaceCard').classList.add('hidden');
    document.getElementById('dropZone').classList.remove('hidden');
    document.getElementById('resultBox').classList.add('hidden');
  });

  // 4. File Selection & Dynamic Format Options
  fileInput.addEventListener('change', e => {
    const file = e.target.files[0];
    if (!file) return;
    currentFile = file;
    switchTab('convert');

    document.getElementById('dropZone').classList.add('hidden');
    document.getElementById('workspaceCard').classList.remove('hidden');
    document.getElementById('resultBox').classList.add('hidden');
    document.getElementById('selectedFileName').textContent = file.name;
    document.getElementById('selectedFileInfo').textContent =
      `${(file.type || 'FILE').toUpperCase()} • ${formatBytes(file.size)}`;

    const ext = file.name.split('.').pop().toLowerCase();
    const select = document.getElementById('targetFormat');
    const imgOpts = document.getElementById('imageOptions');
    select.innerHTML = '';
    imgOpts.classList.add('hidden');

    let options = [];
    if (file.type.startsWith('image/') || ['png', 'jpg', 'jpeg', 'webp'].includes(ext)) {
      options = [
        { v: 'png', t: 'PNG Image (.png)' },
        { v: 'jpeg', t: 'JPG Image (.jpg)' },
        { v: 'webp', t: 'WEBP Image (.webp)' },
        { v: 'pdf', t: 'PDF Document (.pdf)' }
      ];
      imgOpts.classList.remove('hidden');
      const savedMaxKb = localStorage.getItem('easeexc_max_kb') || '';
      document.getElementById('targetKb').value = savedMaxKb;
      if (presetMode === 'img-512') {
        document.getElementById('imgWidth').value = '512';
        document.getElementById('imgHeight').value = '512';
      } else if (presetMode === 'img-100kb') {
        document.getElementById('targetKb').value = '100';
      }
    } else if (ext === 'pdf') {
      options = [
        { v: 'png', t: 'First Page Image (.png)' },
        { v: 'txt', t: 'Extracted Text (.txt)' }
      ];
    } else if (['docx', 'txt', 'html', 'htm'].includes(ext)) {
      options = [
        { v: 'pdf', t: 'PDF Document (.pdf)' },
        { v: 'txt', t: 'Plain Text (.txt)' },
        { v: 'zip', t: 'Packaged ZIP (.zip)' }
      ];
    } else if (['xlsx', 'xls', 'csv', 'json'].includes(ext)) {
      options = [
        { v: 'xlsx', t: 'Excel Workbook (.xlsx)' },
        { v: 'csv', t: 'CSV Sheet (.csv)' },
        { v: 'json', t: 'JSON Data (.json)' }
      ];
    } else if (file.type.startsWith('video/') || file.type.startsWith('audio/')) {
      options = [{ v: 'png', t: 'Video Frame Snapshot (.png)' }];
    } else if (ext === 'zip') {
      options = [{ v: 'txt', t: 'Archive File List (.txt)' }];
    } else {
      options = [{ v: 'zip', t: 'Compress to ZIP (.zip)' }];
    }

    options.forEach(o => {
      const opt = document.createElement('option');
      opt.value = o.v;
      opt.textContent = o.t;
      select.appendChild(opt);
    });
    if (presetMode === 'html-zip') select.value = 'zip';
    presetMode = null;
  });

  // 5. Conversion Engine
  document.getElementById('convertBtn').addEventListener('click', async () => {
    if (!currentFile) return;
    const target = document.getElementById('targetFormat').value;
    const baseName = currentFile.name.replace(/\.[^/.]+$/, '');
    const progWrap = document.getElementById('progressWrap');
    const progFill = document.getElementById('progressFill');
    const progText = document.getElementById('progressText');

    progWrap.classList.remove('hidden');
    document.getElementById('resultBox').classList.add('hidden');
    progFill.style.width = '30%';
    progText.textContent = 'Converting locally on device...';

    try {
      let outBlob = null;
      let outName = `${baseName}.${target}`;
      const ext = currentFile.name.split('.').pop().toLowerCase();

      if (currentFile.type.startsWith('image/')) {
        outBlob = await convertImage(currentFile, target);
      } else if (ext === 'pdf') {
        outBlob = await convertPdf(currentFile, target);
      } else if (['docx', 'txt', 'html', 'htm'].includes(ext)) {
        outBlob = await convertDoc(currentFile, ext, target);
      } else if (['xlsx', 'xls', 'csv', 'json'].includes(ext)) {
        outBlob = await convertSheet(currentFile, ext, target);
      } else if (ext === 'zip') {
        const zip = await JSZip.loadAsync(currentFile);
        const list = Object.keys(zip.files).join('\n');
        outBlob = new Blob([list || 'Empty archive'], { type: 'text/plain' });
      } else {
        const zip = new JSZip();
        zip.file(currentFile.name, currentFile);
        outBlob = await zip.generateAsync({ type: 'blob' });
        outName = `${baseName}.zip`;
      }

      progFill.style.width = '100%';
      progText.textContent = 'Completed!';
      lastBlob = outBlob;
      lastFilename = outName;

      saveToHistory(outName, outBlob.size);

      document.getElementById('outputFileName').textContent = outName;
      document.getElementById('outputFileSize').textContent = formatBytes(outBlob.size);
      document.getElementById('resultBox').classList.remove('hidden');
    } catch (err) {
      alert('Conversion error: ' + err.message);
    } finally {
      setTimeout(() => progWrap.classList.add('hidden'), 600);
    }
  });

  async function convertImage(file, target) {
    const img = await createImageBitmap(file);
    const w = parseInt(document.getElementById('imgWidth').value, 10) || img.width;
    const h = parseInt(document.getElementById('imgHeight').value, 10) || img.height;
    const maxKb = parseInt(document.getElementById('targetKb').value, 10) || 0;
    const defQ = (parseInt(localStorage.getItem('easeexc_quality'), 10) || 88) / 100;

    const c = document.createElement('canvas');
    c.width = w;
    c.height = h;
    c.getContext('2d').drawImage(img, 0, 0, w, h);

    if (target === 'pdf') {
      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF({ orientation: w > h ? 'l' : 'p', unit: 'px', format: [w, h] });
      pdf.addImage(c.toDataURL('image/jpeg', defQ), 'JPEG', 0, 0, w, h);
      return pdf.output('blob');
    }

    const mime = target === 'png' ? 'image/png' : target === 'webp' ? 'image/webp' : 'image/jpeg';
    let q = defQ;
    let blob = await new Promise(r => c.toBlob(r, mime, q));

    if (maxKb > 0 && mime !== 'image/png') {
      while (blob.size / 1024 > maxKb && q > 0.12) {
        q -= 0.08;
        blob = await new Promise(r => c.toBlob(r, mime, q));
      }
    }
    return blob;
  }

  async function convertPdf(file, target) {
    const buf = await file.arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
    const page = await pdf.getPage(1);

    if (target === 'txt') {
      let fullText = '';
      for (let i = 1; i <= pdf.numPages; i++) {
        const p = await pdf.getPage(i);
        const content = await p.getTextContent();
        fullText += content.items.map(it => it.str).join(' ') + '\n\n';
      }
      return new Blob([fullText], { type: 'text/plain' });
    }

    const viewport = page.getViewport({ scale: 1.8 });
    const c = document.createElement('canvas');
    c.width = viewport.width;
    c.height = viewport.height;
    await page.render({ canvasContext: c.getContext('2d'), viewport }).promise;
    return await new Promise(r => c.toBlob(r, 'image/png'));
  }

  async function convertDoc(file, ext, target) {
    let text = '';
    if (ext === 'docx') {
      const res = await mammoth.extractRawText({ arrayBuffer: await file.arrayBuffer() });
      text = res.value;
    } else {
      text = await file.text();
    }

    if (target === 'zip') {
      const zip = new JSZip();
      zip.file(file.name, file);
      return await zip.generateAsync({ type: 'blob' });
    }
    if (target === 'txt') {
      return new Blob([text], { type: 'text/plain' });
    }
    const { jsPDF } = window.jspdf;
    const pdf = new jsPDF();
    const lines = pdf.splitTextToSize(text || 'Empty document', 180);
    pdf.text(lines, 15, 20);
    return pdf.output('blob');
  }

  async function convertSheet(file, ext, target) {
    const buf = await file.arrayBuffer();
    const wb = ext === 'json'
      ? XLSX.utils.book_new()
      : XLSX.read(buf, { type: 'array' });

    if (ext === 'json') {
      const data = JSON.parse(await file.text());
      const ws = XLSX.utils.json_to_sheet(Array.isArray(data) ? data : [data]);
      XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
    }

    const firstSheet = wb.Sheets[wb.SheetNames[0]];
    if (target === 'json') {
      const json = XLSX.utils.sheet_to_json(firstSheet);
      return new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    }
    if (target === 'csv') {
      return new Blob([XLSX.utils.sheet_to_csv(firstSheet)], { type: 'text/csv' });
    }
    const out = XLSX.write(wb, { bookType: 'xlsx', type: 'array' });
    return new Blob([out], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  // 6. Zero-Permission Capacitor Native Save & Share Bridge
  document.getElementById('downloadBtn').addEventListener('click', async () => {
    if (!lastBlob) return;
    const cap = window.Capacitor;
    const isNative = !!(cap && (
      (typeof cap.isNativePlatform === 'function' && cap.isNativePlatform()) ||
      cap.platform === 'android' ||
      cap.isNative === true
    ));

    if (isNative && cap.Plugins && cap.Plugins.Filesystem) {
      try {
        const base64Data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(String(reader.result).split(',')[1]);
          reader.onerror = reject;
          reader.readAsDataURL(lastBlob);
        });
        const safeName = lastFilename.replace(/[^a-zA-Z0-9._-]/g, '_');
        const cached = await cap.Plugins.Filesystem.writeFile({
          path: safeName,
          data: base64Data,
          directory: 'CACHE'
        });
        if (cap.Plugins.Share) {
          await cap.Plugins.Share.share({
            title: safeName,
            url: cached.uri,
            dialogTitle: 'Save or Share ' + safeName
          });
        }
        return;
      } catch (err) {
        alert('Android Save Error: ' + err.message);
      }
    }

    // Browser Fallback
    const url = URL.createObjectURL(lastBlob);
    const a = document.createElement('a');
    a.href = url;
    a.download = lastFilename;
    a.click();
  });

  // 7. History & Settings Persistence
  function saveToHistory(name, size) {
    const list = JSON.parse(localStorage.getItem('easeexc_history') || '[]');
    list.unshift({ name, size: formatBytes(size), time: new Date().toLocaleTimeString() });
    localStorage.setItem('easeexc_history', JSON.stringify(list.slice(0, 20)));
  }

  function renderHistory() {
    const container = document.getElementById('historyList');
    const list = JSON.parse(localStorage.getItem('easeexc_history') || '[]');
    if (!list.length) {
      container.innerHTML = '<div class="glass-card muted-copy">No conversions yet. Convert a file to see history here.</div>';
      return;
    }
    container.innerHTML = list.map(item => `
      <div class="history-item">
        <div>
          <div class="file-name">${item.name}</div>
          <div class="file-info">${item.size} • ${item.time}</div>
        </div>
        <span class="offline-pill">Done</span>
      </div>
    `).join('');
  }

  document.getElementById('clearHistoryBtn').addEventListener('click', () => {
    localStorage.removeItem('easeexc_history');
    renderHistory();
  });

  document.getElementById('saveSettingsBtn').addEventListener('click', () => {
    localStorage.setItem('easeexc_quality', document.getElementById('defaultQuality').value);
    localStorage.setItem('easeexc_max_kb', document.getElementById('defaultMaxKb').value);
    alert('Preferences saved!');
  });

  document.getElementById('defaultQuality').value = localStorage.getItem('easeexc_quality') || '88';
  document.getElementById('defaultMaxKb').value = localStorage.getItem('easeexc_max_kb') || '';

  function formatBytes(bytes) {
    if (!bytes) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return (bytes / Math.pow(k, i)).toFixed(1) + ' ' + sizes[i];
  }
})();
