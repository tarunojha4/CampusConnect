(function (window) {
  'use strict';

  const CC = (window.CampusConnect = window.CampusConnect || {});

  const AVATAR_GRADIENTS = [
    'linear-gradient(135deg, #2563eb, #4f46e5)',
    'linear-gradient(135deg, #059669, #0d9488)',
    'linear-gradient(135deg, #ea580c, #d97706)',
    'linear-gradient(135deg, #7c3aed, #db2777)',
    'linear-gradient(135deg, #0284c7, #2563eb)',
    'linear-gradient(135deg, #e11d48, #ea580c)',
    'linear-gradient(135deg, #0d9488, #0284c7)',
    'linear-gradient(135deg, #4f46e5, #7c3aed)',
  ];

  function escapeHtml(value) {
    if (value === null || value === undefined) return '';
    return String(value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getInitials(name) {
    if (!name) return 'ST';
    const parts = String(name).trim().split(/\s+/);
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 7);
  }

  function timeAgo(timestamp) {
    const diffSec = Math.max(0, Math.floor((Date.now() - timestamp) / 1000));
    if (diffSec < 45) return 'Just now';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return diffMin + 'm ago';
    const diffHr = Math.floor(diffMin / 60);
    if (diffHr < 24) return diffHr + 'h ago';
    const diffDay = Math.floor(diffHr / 24);
    if (diffDay === 1) return 'Yesterday';
    if (diffDay < 7) return diffDay + 'd ago';
    return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
  }

  function formatEventDateParts(isoDate) {
    const date = new Date(isoDate + 'T12:00:00');
    if (Number.isNaN(date.getTime())) {
      return { month: 'TBA', day: '--', weekday: '' };
    }
    return {
      month: date.toLocaleDateString(undefined, { month: 'short' }),
      day: String(date.getDate()),
      weekday: date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
    };
  }

  function renderAvatar(person, sizeClass) {
    const initials = getInitials(person && person.name);
    const bg = (person && person.avatarColor) || AVATAR_GRADIENTS[0];
    return `<span class="avatar ${sizeClass || ''}" style="background:${escapeHtml(bg)}" aria-hidden="true">${escapeHtml(initials)}</span>`;
  }

  function categoryBadgeClass(category) {
    const map = {
      Announcement: 'badge-blue',
      Discussion: 'badge-purple',
      'Q&A': 'badge-amber',
      'Study Tips': 'badge-green',
      Showcase: 'badge-orange',
      'Campus Life': 'badge-rose',
      Tech: 'badge-blue',
      Workshop: 'badge-purple',
      Social: 'badge-orange',
      Sports: 'badge-green',
      Cultural: 'badge-rose',
      Career: 'badge-amber',
      Arts: 'badge-rose',
      Academic: 'badge-blue',
      Volunteering: 'badge-green',
      Textbooks: 'badge-blue',
      Electronics: 'badge-purple',
      Dorm: 'badge-amber',
      Bikes: 'badge-green',
      Tutoring: 'badge-orange',
      Free: 'badge-green',
    };
    return map[category] || 'badge-muted';
  }

  function showToast(message, type) {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const toast = document.createElement('div');
    toast.className = 'toast' + (type ? ' ' + type : '');
    toast.innerHTML = `<span class="toast-dot" aria-hidden="true"></span><span>${escapeHtml(message)}</span>`;
    container.appendChild(toast);
    setTimeout(() => {
      toast.style.opacity = '0';
      toast.style.transform = 'translateY(8px)';
      toast.style.transition = 'opacity 0.2s, transform 0.2s';
      setTimeout(() => toast.remove(), 220);
    }, 3000);
  }

  function normalizeTag(tag) {
    return String(tag || '')
      .trim()
      .toLowerCase()
      .replace(/^#+/, '')
      .replace(/[^a-z0-9-]/g, '');
  }

  function parseTags(raw) {
    if (!raw) return [];
    const seen = new Set();
    return String(raw)
      .split(/[,\s]+/)
      .map(normalizeTag)
      .filter((t) => {
        if (!t || seen.has(t)) return false;
        seen.add(t);
        return true;
      })
      .slice(0, 6);
  }

  function formatPrice(price) {
    const num = Number(price);
    if (!Number.isFinite(num) || num <= 0) return 'Free';
    return '$' + (num % 1 === 0 ? num.toFixed(0) : num.toFixed(2));
  }

  CC.utils = {
    AVATAR_GRADIENTS,
    escapeHtml,
    getInitials,
    uid,
    timeAgo,
    formatEventDateParts,
    renderAvatar,
    categoryBadgeClass,
    showToast,
    normalizeTag,
    parseTags,
    formatPrice,
  };
})(window);
