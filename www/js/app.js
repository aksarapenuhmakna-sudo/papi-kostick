/**
 * PAPI Kostick Offline Application Controller v3.0
 * Premium UI redesign — 100% offline, no server
 */

const App = (function() {
  const APP_VERSION = '2.4.3';
  const GITHUB_REPO = 'aksarapenuhmakna-sudo/papi-kostick';

  let currentCandidate = { name:'', nik:'', date:'', gender:'Laki-laki', age:'', position:'', education:'' };
  let answers = {};
  let currentQIndex = 0;
  let currentResult = null;

  /* ─── Init ─────────────────────────────────── */
  function init() {
    const dateInput = document.getElementById('inp-date');
    if (dateInput) dateInput.value = new Date().toISOString().split('T')[0];

    const verEl = document.getElementById('app-version-footer');
    if (verEl) verEl.textContent = APP_VERSION;

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }
    renderHistory();
    checkAppUpdate();
  }

  function compareVersions(a, b) {
    const pa = String(a).replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
    const pb = String(b).replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const diff = (pa[i] || 0) - (pb[i] || 0);
      if (diff !== 0) return diff;
    }
    return 0;
  }

  async function checkAppUpdate() {
    if (!navigator.onLine) return;
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 5000);
      const resp = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/releases/latest`, {
        signal: controller.signal,
        headers: { 'Accept': 'application/vnd.github.v3+json' }
      });
      clearTimeout(timer);
      if (!resp.ok) return;
      const release = await resp.json();
      const latestTag = release.tag_name || '';
      if (latestTag && compareVersions(latestTag, APP_VERSION) > 0) {
        const apkAsset = (release.assets || []).find(a => a.name && a.name.toLowerCase().endsWith('.apk'));
        const downloadUrl = apkAsset ? apkAsset.browser_download_url : release.html_url;
        const banner = document.getElementById('update-banner');
        const lbl = document.getElementById('update-version-lbl');
        const btn = document.getElementById('btn-do-update');
        if (banner && lbl && btn && downloadUrl) {
          lbl.textContent = latestTag;
          btn.onclick = () => window.open(downloadUrl, '_blank', 'noopener,noreferrer');
          banner.style.display = 'flex';
        }
      }
    } catch (e) {
      // Abaikan jika offline atau repo belum memiliki release
    }
  }

  /* ─── Navigation ────────────────────────────── */
  function navTo(viewName) {
    document.querySelectorAll('.screen-view').forEach(v => v.classList.remove('active'));
    const target = document.getElementById(`view-${viewName}`);
    if (target) { target.classList.add('active'); window.scrollTo(0, 0); }
    const fabWa = document.getElementById('fab-whatsapp');
    if (fabWa) {
      fabWa.style.display = (viewName === 'test') ? 'none' : 'inline-flex';
    }
    if (viewName === 'history') renderHistory();
  }

  function focusRegistration() {
    document.getElementById('card-registration').scrollIntoView({ behavior: 'smooth' });
    setTimeout(() => document.getElementById('inp-name').focus(), 400);
  }

  /* ─── Test Start ────────────────────────────── */
  function startTest(e) {
    if (e) e.preventDefault();
    const name = document.getElementById('inp-name').value.trim();
    if (!name) { alert('Silakan masukkan Nama Lengkap terlebih dahulu.'); return; }

    currentCandidate = {
      name,
      nik:       document.getElementById('inp-nik').value.trim() || '-',
      date:      document.getElementById('inp-date').value || new Date().toISOString().split('T')[0],
      gender:    document.getElementById('inp-gender').value,
      age:       document.getElementById('inp-age').value.trim() || '-',
      position:  document.getElementById('inp-position').value.trim() || '-',
      education: document.getElementById('inp-education').value.trim() || '-'
    };

    answers = {};
    currentQIndex = 0;

    // Set candidate name + avatar initials in progress bar
    document.getElementById('txt-candidate-name').textContent = name;
    const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    const avatarEl = document.getElementById('progress-avatar-initials');
    if (avatarEl) avatarEl.textContent = initials;

    updateQuestionView();
    navTo('test');
  }

  /* ─── Question Render ───────────────────────── */
  function updateQuestionView() {
    const q = PAPI_QUESTIONS[currentQIndex];
    if (!q) return;

    document.getElementById('lbl-question-num').textContent = `Soal ${currentQIndex + 1} dari 90`;
    const selected = answers[q.id];

    document.getElementById('txt-opt-a').textContent = q.option_a.text;
    document.getElementById('txt-opt-b').textContent = q.option_b.text;

    const boxA = document.getElementById('box-opt-a');
    const boxB = document.getElementById('box-opt-b');
    boxA.classList.toggle('selected', selected === 'A');
    boxB.classList.toggle('selected', selected === 'B');

    // State badge
    const stateLbl = document.getElementById('lbl-question-state');
    if (selected) {
      stateLbl.className = 'q-state-answered';
      stateLbl.innerHTML = `✓ Pilihan ${selected}`;
    } else {
      stateLbl.className = '';
      stateLbl.style.cssText = 'font-size:11px;color:var(--text-light);font-weight:600';
      stateLbl.textContent = 'Belum dijawab';
    }

    // Nav buttons
    const prevBtn = document.getElementById('btn-prev-q');
    const nextBtn = document.getElementById('btn-next-q');
    prevBtn.disabled = (currentQIndex === 0);

    if (currentQIndex === 89) {
      nextBtn.innerHTML = `Selesai &amp; Lihat Hasil
        <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
        </svg>`;
      nextBtn.className = 'btn btn-success';
    } else {
      nextBtn.innerHTML = `Selanjutnya
        <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5">
          <path stroke-linecap="round" stroke-linejoin="round" d="M9 5l7 7-7 7"/>
        </svg>`;
      nextBtn.className = 'btn btn-primary';
    }

    // Progress bar
    const answeredCount = Object.keys(answers).length;
    const pct = Math.round((answeredCount / 90) * 100);
    document.getElementById('bar-progress-fill').style.width = `${pct}%`;
    document.getElementById('txt-progress-count').textContent = `${answeredCount} / 90`;
  }

  function chooseOption(opt) {
    const q = PAPI_QUESTIONS[currentQIndex];
    answers[q.id] = opt;
    updateQuestionView();
    if (currentQIndex < 89) {
      setTimeout(() => { currentQIndex++; updateQuestionView(); }, 200);
    }
  }

  function prevQuestion() {
    if (currentQIndex > 0) { currentQIndex--; updateQuestionView(); }
  }

  function nextQuestion() {
    if (currentQIndex < 89) { currentQIndex++; updateQuestionView(); }
    else submitTest();
  }

  /* ─── Question Grid Modal ───────────────────── */
  function openGridModal() {
    const grid = document.getElementById('q-grid-items');
    grid.innerHTML = '';
    for (let i = 0; i < 90; i++) {
      const qId = i + 1;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `q-num-btn ${answers[qId] ? 'done' : ''} ${i === currentQIndex ? 'active' : ''}`;
      btn.textContent = qId;
      btn.onclick = () => { currentQIndex = i; updateQuestionView(); closeGridModal(); };
      grid.appendChild(btn);
    }
    document.getElementById('modal-grid').classList.add('open');
  }

  function closeGridModal() {
    document.getElementById('modal-grid').classList.remove('open');
  }

  /* ─── Submit & Score ────────────────────────── */
  function submitTest() {
    const answeredCount = Object.keys(answers).length;
    if (answeredCount < 90) {
      const missing = [];
      for (let i = 1; i <= 90; i++) { if (!answers[i]) missing.push(i); }
      alert(`Masih ada ${missing.length} soal yang belum dijawab!\nNomor pertama yang belum: Soal ${missing[0]}`);
      currentQIndex = missing[0] - 1;
      updateQuestionView();
      return;
    }
    const calc = PapiEngine.calculate(answers);
    currentResult = PapiEngine.saveHistoryItem(currentCandidate, answers, calc);
    renderResult(currentResult);
    navTo('result');
  }

  /* ─── Render Result ─────────────────────────── */
  function renderResult(result) {
    const c = result.candidate;
    const dateStr = result.timestamp ? result.timestamp.split('T')[0] : '-';

    document.getElementById('res-name').textContent = c.name;
    document.getElementById('res-meta').textContent =
      `${c.gender} • ${c.age} Tahun • ${c.education} • Posisi: ${c.position} • NIK: ${c.nik} • ${dateStr}`;

    // Draw Wheel
    const canvas = document.getElementById('wheel-canvas');
    PapiEngine.drawWheel(canvas, result.scores);

    // ── 7 Group Summaries ──
    const groupContainer = document.getElementById('group-summary-container');
    groupContainer.innerHTML = '';

    const groupIcons = ['🎯','💡','🤝','⚡','🔗','📋','🏆'];
    result.groups.forEach((g, gi) => {
      const div = document.createElement('div');
      div.className = 'group-card';

      const scalesHtml = g.scales.map(s => {
        const barPct = Math.round((s.score / 9) * 100);
        const barClass = s.levelCode === 'high' ? 'bar-high' : (s.levelCode === 'mid' ? 'bar-mid' : 'bar-low');
        const bubbleClass = s.levelCode === 'high' ? 'bubble-high' : (s.levelCode === 'mid' ? 'bubble-mid' : 'bubble-low');
        return `
          <div style="display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid var(--border-soft)">
            <span class="score-bubble ${bubbleClass}">${s.score}</span>
            <div style="flex:1;min-width:0">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:4px">
                <span style="font-size:12.5px;font-weight:700;color:var(--text-main)">
                  <span style="color:var(--primary)">[${s.code}]</span> ${s.name_id}
                </span>
                <span class="badge ${s.badgeClass}">${s.level}</span>
              </div>
              <div class="score-bar-track">
                <div class="score-bar-fill ${barClass}" style="width:${barPct}%"></div>
              </div>
            </div>
          </div>`;
      }).join('');

      div.innerHTML = `
        <div class="group-header">
          <div class="group-icon" style="background:var(--primary-light)">${groupIcons[gi] || '📌'}</div>
          <div style="flex:1">
            <div class="group-title">${g.title}</div>
            <div class="group-subtitle">${g.desc}</div>
          </div>
          <span class="badge" style="background:var(--primary-light);color:var(--primary)">⌀ ${g.avgScore}</span>
        </div>
        <div style="padding:0 1.1rem 1rem">${scalesHtml}</div>
      `;
      groupContainer.appendChild(div);
    });

    // ── 20 Dimension Detail ──
    const traitsContainer = document.getElementById('traits-detail-container');
    traitsContainer.innerHTML = '';

    const traitEmojis = {
      N:'🎯', G:'💪', A:'🧩', L:'🧭', P:'🤝', I:'💡', T:'🔧',
      V:'⚡', X:'🌐', S:'🏅', B:'📊', O:'🤲', R:'📋', D:'🎨',
      C:'⚖️', Z:'🔍', E:'🏆', K:'💼', F:'🗂️', W:'🧠'
    };

    result.traits.forEach(t => {
      const barPct = Math.round((t.score / 9) * 100);
      const barClass = t.levelCode === 'high' ? 'bar-high' : (t.levelCode === 'mid' ? 'bar-mid' : 'bar-low');
      const bubbleClass = t.levelCode === 'high' ? 'bubble-high' : (t.levelCode === 'mid' ? 'bubble-mid' : 'bubble-low');

      const card = document.createElement('div');
      card.className = 'trait-card';
      card.innerHTML = `
        <div class="trait-header">
          <div class="trait-left">
            <span class="trait-emoji">${traitEmojis[t.code] || '📌'}</span>
            <div>
              <div class="trait-title">[${t.code}] ${t.name_id}</div>
              <div class="trait-code">${t.name} • ${t.type_id} • ${t.group_id}</div>
            </div>
          </div>
          <div style="display:flex;flex-direction:column;align-items:flex-end;gap:4px">
            <span class="score-bubble ${bubbleClass}">${t.score}</span>
            <span class="badge ${t.badgeClass}">${t.level}</span>
          </div>
        </div>
        <div class="score-bar-wrap">
          <div class="score-bar-track">
            <div class="score-bar-fill ${barClass}" style="width:${barPct}%"></div>
          </div>
        </div>
        <div style="font-size:12.5px;font-weight:700;color:var(--text-main);margin-bottom:4px">${t.title}</div>
        <div class="trait-desc">${t.desc}</div>
      `;
      traitsContainer.appendChild(card);
    });
  }

  /* ─── History ───────────────────────────────── */
  function renderHistory() {
    const list = PapiEngine.getHistory();
    const container = document.getElementById('history-list-container');
    if (!container) return;

    if (list.length === 0) {
      container.innerHTML = `
        <div class="empty-state">
          <div class="empty-icon">📋</div>
          <div class="empty-text">Belum Ada Riwayat Tes</div>
          <div class="empty-sub">Riwayat tes yang selesai akan muncul di sini</div>
          <button class="btn btn-primary" style="margin-top:1.5rem" onclick="App.navTo('home')">
            Mulai Tes Sekarang
          </button>
        </div>`;
      return;
    }

    container.innerHTML = '';
    list.forEach(item => {
      const div = document.createElement('div');
      div.className = 'history-item';
      div.onclick = () => { currentResult = item; renderResult(item); navTo('result'); };

      const dateStr = item.timestamp ? new Date(item.timestamp).toLocaleString('id-ID', {
        day:'2-digit', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit'
      }) : '-';
      const initials = (item.candidate.name || 'P').split(' ').map(w => w[0]).join('').toUpperCase().slice(0,2);

      div.innerHTML = `
        <div class="history-avatar">${initials}</div>
        <div class="history-info">
          <div class="history-name">${item.candidate.name || 'Peserta'}</div>
          <div class="history-date">${item.candidate.position || '-'} &bull; ${dateStr}</div>
        </div>
        <div style="display:flex;align-items:center;gap:6px">
          <span class="badge badge-high">90 ✓</span>
          <button style="background:var(--danger-light);border:none;color:var(--danger);border-radius:8px;padding:5px 8px;font-size:13px;cursor:pointer;font-weight:700"
            onclick="event.stopPropagation(); App.deleteHistory('${item.id}')">✕</button>
        </div>`;
      container.appendChild(div);
    });
  }

  /* ─── Download PDF ──────────────────────────── */
  async function downloadPDF() {
    if (!currentResult) return;

    const btn = document.getElementById('btn-download-pdf');
    if (btn) { btn.disabled = true; btn.textContent = 'Memproses...'; }

    try {
      if (!window.jspdf || typeof html2canvas === 'undefined') {
        throw new Error('Library PDF belum termuat.');
      }
      const { jsPDF } = window.jspdf;
      const c = currentResult.candidate;
      const dateStr = currentResult.timestamp ? currentResult.timestamp.split('T')[0] : new Date().toISOString().split('T')[0];
      const nameClean = (c.name || 'Kandidat').replace(/[^a-zA-Z0-9\s]/g, '_').trim().replace(/\s+/g, '_');

      // Tangkap tiap blok secara terpisah agar grafik & kartu tidak terpotong antar halaman
      const resultSection = document.getElementById('view-result');
      const headerCard = resultSection.querySelector('.result-header-card');
      const radarBox = resultSection.querySelector('.radar-box');
      const groupCards = Array.from(resultSection.querySelectorAll('#group-summary-container .group-card'));
      const traitCards = Array.from(resultSection.querySelectorAll('#traits-detail-container .trait-card'));

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const marginTop = 12;
      const marginBottom = 14;
      const usableH = pageH - marginTop - marginBottom;
      const maxBlockW = 155; // Lebar proporsional agar header + grafik muat utuh

      let yCursor = marginTop;

      // Judul laporan di atas box profil peserta (Halaman 1)
      pdf.setFont('helvetica', 'bold');
      pdf.setFontSize(17);
      pdf.setTextColor(45, 42, 94);
      pdf.text('LAPORAN HASIL TES KEPRIBADIAN', pageW / 2, yCursor + 5, { align: 'center' });

      pdf.setFont('helvetica', 'normal');
      pdf.setFontSize(10.5);
      pdf.setTextColor(108, 99, 255);
      pdf.text('PAPI Kostick Assessment (Personality & Preference Inventory)', pageW / 2, yCursor + 11.5, { align: 'center' });

      pdf.setDrawColor(220, 223, 240);
      pdf.setLineWidth(0.5);
      pdf.line((pageW - maxBlockW) / 2, yCursor + 15, (pageW + maxBlockW) / 2, yCursor + 15);
      yCursor += 19;

      async function addElementBlock(el, targetW = maxBlockW, fitRemainingOnPage = false) {
        if (!el) return;
        const cnv = await html2canvas(el, {
          scale: 1.5,
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#FFFFFF'
        });
        let drawW = targetW;
        let drawH = (cnv.height * drawW) / cnv.width;

        const remainingH = (pageH - marginBottom) - yCursor;
        if (fitRemainingOnPage && drawH > remainingH && remainingH >= 120) {
          const ratio = remainingH / drawH;
          drawH = remainingH;
          drawW = drawW * ratio;
        } else if (drawH > usableH) {
          // Jika satu blok melebihi tinggi halaman, perkecil agar tetap utuh dalam 1 halaman
          const ratio = usableH / drawH;
          drawH = usableH;
          drawW = drawW * ratio;
        }

        // Pindah ke halaman baru jika ruang tersisa tidak cukup untuk blok ini
        if (yCursor > marginTop && (yCursor + drawH) > (pageH - marginBottom + 0.5)) {
          pdf.addPage();
          yCursor = marginTop;
        }

        const xPos = (pageW - drawW) / 2;
        const imgData = cnv.toDataURL('image/jpeg', 0.92);
        pdf.addImage(imgData, 'JPEG', xPos, yCursor, drawW, drawH);
        yCursor += drawH + 5;
      }

      function addSectionHeading(title) {
        if (yCursor + 18 > (pageH - marginBottom)) {
          pdf.addPage();
          yCursor = marginTop;
        }
        pdf.setFont('helvetica', 'bold');
        pdf.setFontSize(12);
        pdf.setTextColor(45, 42, 94);
        pdf.text(title, (pageW - maxBlockW) / 2, yCursor + 5);
        yCursor += 9;
      }

      await addElementBlock(headerCard);
      await addElementBlock(radarBox, maxBlockW, true);

      if (groupCards.length > 0) {
        addSectionHeading('Ringkasan 7 Bidang Sikap Kerja');
        for (const card of groupCards) {
          await addElementBlock(card);
        }
      }

      if (traitCards.length > 0) {
        addSectionHeading('Rincian Lengkap 20 Dimensi Kepribadian');
        for (const card of traitCards) {
          await addElementBlock(card);
        }
      }

      // Footer di tiap halaman
      const totalPages = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        pdf.setPage(i);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(150);
        pdf.text(`Papi Kostick — Hasil Test Kepribadian: ${c.name} — ${dateStr}`, 12, pageH - 6);
        pdf.text(`Halaman ${i} dari ${totalPages}`, pageW - 12, pageH - 6, { align: 'right' });
      }

      const filename = `Hasil_PAPI_Kostick_${nameClean}_${dateStr}.pdf`;
      const pdfSaver = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.PdfSaver;
      if (pdfSaver) {
        const base64Data = pdf.output('datauristring');
        const res = await pdfSaver.savePdf({ filename, base64Data });
        alert(`PDF berhasil disimpan ke folder:\n${res.path}`);
      } else {
        pdf.save(filename);
      }

    } catch (err) {
      console.error('PDF error:', err);
      alert('Gagal membuat PDF.\n\nError: ' + (err.message || err));
    } finally {
      if (btn) { btn.disabled = false; btn.innerHTML = `<svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg> Download PDF`; }
    }
  }

  function deleteHistory(id) {
    if (confirm('Hapus hasil tes ini dari riwayat?')) {
      PapiEngine.deleteHistoryItem(id);
      renderHistory();
    }
  }

  function clearAllHistory() {
    if (confirm('Hapus seluruh riwayat tes? Tidak dapat dibatalkan.')) {
      PapiEngine.clearHistory();
      renderHistory();
    }
  }

  function openWhatsApp(includeResult = false) {
    const phone = '62817301113';
    let text = 'Halo, saya ingin bertanya mengenai aplikasi Papi Kostick (Test Kepribadian).';
    if (includeResult && currentResult && currentResult.candidate) {
      const c = currentResult.candidate;
      const dateStr = currentResult.timestamp ? currentResult.timestamp.split('T')[0] : '';
      text = `Halo, saya ingin berkonsultasi mengenai hasil Test Kepribadian (PAPI Kostick) atas nama *${c.name}* (${dateStr}).`;
    }
    const url = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  }

  function openCoffeeModal() {
    const modal = document.getElementById('modal-coffee');
    if (modal) modal.classList.add('open');
  }

  function closeCoffeeModal() {
    const modal = document.getElementById('modal-coffee');
    if (modal) modal.classList.remove('open');
  }

  window.addEventListener('DOMContentLoaded', init);

  return {
    navTo, focusRegistration, startTest,
    chooseOption, prevQuestion, nextQuestion,
    openGridModal, closeGridModal,
    openCoffeeModal, closeCoffeeModal,
    downloadPDF, deleteHistory, clearAllHistory,
    openWhatsApp
  };
})();
