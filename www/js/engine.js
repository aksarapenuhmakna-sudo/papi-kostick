/**
 * PAPI Kostick Offline Scoring & Visualization Engine
 * 100% Client-side, Zero Server Dependency
 */

const PapiEngine = (function() {
  // Standard PAPI Wheel order (20 spokes around the wheel)
  const WHEEL_ORDER = ["N", "G", "A", "L", "P", "I", "T", "V", "X", "S", "B", "O", "R", "D", "C", "Z", "E", "K", "F", "W"];

  const ROLES = ["G", "L", "I", "T", "V", "S", "R", "D", "C", "E"];
  const NEEDS = ["N", "A", "P", "X", "B", "O", "Z", "K", "F", "W"];

  function getLevel(score) {
    if (score >= 6) return { level: "Tinggi", code: "high", color: "#10b981", badgeClass: "badge-high" };
    if (score >= 4) return { level: "Sedang", code: "mid", color: "#f59e0b", badgeClass: "badge-mid" };
    return { level: "Rendah", code: "low", color: "#ef4444", badgeClass: "badge-low" };
  }

  function calculate(answers) {
    const scores = {};
    WHEEL_ORDER.forEach(code => { scores[code] = 0; });

    const rawDetails = [];

    PAPI_QUESTIONS.forEach(q => {
      const qId = q.id;
      const selected = answers[qId] || answers[String(qId)];
      if (selected === 'A') {
        const cat = q.option_a.category;
        scores[cat] = (scores[cat] || 0) + 1;
        rawDetails.push({ qId, selected: 'A', category: cat, text: q.option_a.text });
      } else if (selected === 'B') {
        const cat = q.option_b.category;
        scores[cat] = (scores[cat] || 0) + 1;
        rawDetails.push({ qId, selected: 'B', category: cat, text: q.option_b.text });
      }
    });

    let roleTotal = 0;
    ROLES.forEach(r => { roleTotal += scores[r] || 0; });

    let needTotal = 0;
    NEEDS.forEach(n => { needTotal += scores[n] || 0; });

    const totalScore = roleTotal + needTotal;
    const answeredCount = rawDetails.length;
    const isValid = (answeredCount === 90 && roleTotal === 45 && needTotal === 45 && totalScore === 90);

    // Build traits list with interpretations
    const traits = WHEEL_ORDER.map(code => {
      const meta = PAPI_SCALES[code];
      const sc = scores[code];
      const lvl = getLevel(sc);
      const title = sc >= 6 ? meta.high_title : (sc >= 4 ? meta.mid_title : meta.low_title);
      const desc = sc >= 6 ? meta.high_desc : (sc >= 4 ? meta.mid_desc : meta.low_desc);

      return {
        code,
        name: meta.name,
        name_id: meta.name_id,
        type: meta.type,
        type_id: meta.type === 'Role' ? 'Peran' : 'Kebutuhan',
        group: meta.group,
        group_id: meta.group_id,
        score: sc,
        level: lvl.level,
        levelCode: lvl.code,
        levelColor: lvl.color,
        badgeClass: lvl.badgeClass,
        title,
        desc
      };
    });

    // Group calculations
    const groups = PAPI_GROUPS.map(g => {
      const groupTraits = g.scales.map(code => traits.find(t => t.code === code));
      const groupSum = groupTraits.reduce((sum, t) => sum + t.score, 0);
      const avg = (groupSum / groupTraits.length).toFixed(2);

      return {
        id: g.id,
        title: g.title,
        desc: g.desc,
        scales: groupTraits,
        avgScore: avg
      };
    });

    return {
      scores,
      traits,
      groups,
      summary: {
        answeredCount,
        roleTotal,
        needTotal,
        totalScore,
        isValid
      },
      rawDetails
    };
  }

  // Draw 20-Spoke PAPI Kostick Wheel Chart on HTML5 Canvas
  function drawWheel(canvas, scores, options = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;

    const width = options.width || canvas.clientWidth || 500;
    const height = options.height || canvas.clientHeight || 500;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';

    ctx.scale(dpr, dpr);

    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(centerX, centerY) - 48;
    const levels = 9;

    ctx.clearRect(0, 0, width, height);

    // Background circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, maxRadius, 0, Math.PI * 2);
    ctx.fillStyle = '#fafafa';
    ctx.fill();

    // Concentric zone shading
    // Low: 0 - 3 (radius * 3/9)
    ctx.beginPath();
    ctx.arc(centerX, centerY, (maxRadius * 3) / levels, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(239, 68, 68, 0.05)';
    ctx.fill();

    // Mid: 3 - 5
    ctx.beginPath();
    ctx.arc(centerX, centerY, (maxRadius * 5) / levels, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(245, 158, 11, 0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // High boundary: 6 - 9
    ctx.beginPath();
    ctx.arc(centerX, centerY, (maxRadius * 6) / levels, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.4)';
    ctx.lineWidth = 1;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Concentric circles (rings 1 to 9)
    for (let i = 1; i <= levels; i++) {
      const r = (maxRadius * i) / levels;
      ctx.beginPath();
      ctx.arc(centerX, centerY, r, 0, Math.PI * 2);
      ctx.strokeStyle = (i === 3 || i === 5 || i === 9) ? '#cbd5e1' : '#f1f5f9';
      ctx.lineWidth = (i === 9) ? 2 : 1;
      ctx.stroke();

      // Ring number label
      ctx.fillStyle = '#94a3b8';
      ctx.font = '10px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(i), centerX, centerY - r + 6);
    }

    // 20 Radial spokes & Outer Labels
    const spokeCount = WHEEL_ORDER.length;
    const polygonPoints = [];

    WHEEL_ORDER.forEach((code, index) => {
      const angle = (index * (Math.PI * 2) / spokeCount) - (Math.PI / 2);
      const cos = Math.cos(angle);
      const sin = Math.sin(angle);

      // Line spoke
      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(centerX + cos * maxRadius, centerY + sin * maxRadius);
      ctx.strokeStyle = '#e2e8f0';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Score coordinate on spoke
      const score = Math.max(0, Math.min(9, scores[code] || 0));
      const scoreRadius = (maxRadius * score) / levels;
      polygonPoints.push({
        x: centerX + cos * scoreRadius,
        y: centerY + sin * scoreRadius,
        code,
        score
      });

      // Label on perimeter
      const labelRadius = maxRadius + 24;
      const lx = centerX + cos * labelRadius;
      const ly = centerY + sin * labelRadius;

      const isRole = ROLES.includes(code);

      // Outer label badge
      ctx.fillStyle = isRole ? '#4338ca' : '#059669';
      ctx.font = 'bold 13px sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(code, lx, ly);

      // Small score pill next to code
      ctx.fillStyle = '#64748b';
      ctx.font = '10px sans-serif';
      ctx.fillText(`(${score})`, lx, ly + 12);
    });

    // Draw Candidate Score Polygon
    if (polygonPoints.length > 0) {
      ctx.beginPath();
      ctx.moveTo(polygonPoints[0].x, polygonPoints[0].y);
      for (let i = 1; i < polygonPoints.length; i++) {
        ctx.lineTo(polygonPoints[i].x, polygonPoints[i].y);
      }
      ctx.closePath();

      // Gradient Fill
      const grad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, maxRadius);
      grad.addColorStop(0, 'rgba(99, 102, 241, 0.45)');
      grad.addColorStop(1, 'rgba(79, 70, 229, 0.2)');
      ctx.fillStyle = grad;
      ctx.fill();

      // Polygon Outline
      ctx.strokeStyle = '#4f46e5';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Score Node Points
      polygonPoints.forEach(p => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff';
        ctx.fill();
        ctx.strokeStyle = '#4f46e5';
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    }

    // Center Origin Dot
    ctx.beginPath();
    ctx.arc(centerX, centerY, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#4f46e5';
    ctx.fill();
  }

  // Storage Methods (Local offline database)
  const STORAGE_KEY = 'mypsiko_papi_test_history';

  function getHistory() {
    try {
      const data = localStorage.getItem(STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch (e) {
      console.error('Storage error:', e);
      return [];
    }
  }

  function saveHistoryItem(candidate, answers, calculation) {
    const history = getHistory();
    const id = 'papi_' + Date.now() + '_' + Math.random().toString(36).substr(2, 5);
    const record = {
      id,
      timestamp: new Date().toISOString(),
      candidate,
      answers,
      scores: calculation.scores,
      summary: calculation.summary,
      traits: calculation.traits,
      groups: calculation.groups
    };
    history.unshift(record);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (e) {
      console.error('Failed to save to localStorage:', e);
    }
    return record;
  }

  function deleteHistoryItem(id) {
    const history = getHistory().filter(item => item.id !== id);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    } catch (e) {}
    return history;
  }

  function getHistoryItem(id) {
    return getHistory().find(item => item.id === id);
  }

  function clearHistory() {
    localStorage.removeItem(STORAGE_KEY);
  }

  return {
    calculate,
    drawWheel,
    getLevel,
    getHistory,
    saveHistoryItem,
    getHistoryItem,
    deleteHistoryItem,
    clearHistory,
    WHEEL_ORDER
  };
})();

if (typeof module !== 'undefined') {
  module.exports = PapiEngine;
}
