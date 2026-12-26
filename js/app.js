(function (window, document) {
  'use strict';

  const CC = (window.CampusConnect = window.CampusConnect || {});
  const { showToast, parseTags, getInitials } = CC.utils;

  const VALID_VIEWS = new Set(['feed', 'events', 'clubs', 'study', 'marketplace', 'directory', 'profile']);

  const ui = {
    view: 'feed',
    searchQuery: '',
    feedCategory: 'All',
    feedTag: '',
    feedSort: 'recent',
    eventCategory: 'All',
    eventSort: 'soonest',
    clubCategory: 'All',
    clubSort: 'members',
    studyFilter: 'All',
    studySort: 'course',
    marketCategory: 'All',
    marketSort: 'newest',
    dirFilter: 'All',
    dirSort: 'name',
    profileTab: 'saved',
    openComments: new Set(),
  };

  let lastFocusedEl = null;

  function el(id) {
    return document.getElementById(id);
  }

  function readViewFromHash() {
    const raw = (window.location.hash || '').replace(/^#/, '').trim().toLowerCase();
    return VALID_VIEWS.has(raw) ? raw : 'feed';
  }

  function setView(nextView, opts) {
    const view = VALID_VIEWS.has(nextView) ? nextView : 'feed';
    ui.view = view;
    if (!opts || !opts.keepHash) {
      if (window.location.hash !== '#' + view) {
        window.location.hash = view;
      }
    }
    closeMenus();
    closeMobileSidebar();
    renderAll();
    if (!opts || !opts.keepScroll) {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }

  function renderHeaderAndSidebar(state) {
    const user = state.currentUser;
    const headerAvatar = el('headerAvatar');
    const headerName = el('headerName');
    if (headerAvatar) {
      headerAvatar.textContent = getInitials(user.name);
      headerAvatar.style.background = user.avatarColor;
    }
    if (headerName) {
      headerName.textContent = (user.name || 'Student').split(/\s+/)[0];
    }

    // Active nav states
    document.querySelectorAll('[data-nav]').forEach((node) => {
      if (node.classList.contains('nav-item') || node.classList.contains('bottom-nav-item')) {
        const isActive = node.dataset.nav === ui.view;
        node.classList.toggle('active', isActive);
        if (isActive) {
          node.setAttribute('aria-current', 'page');
        } else {
          node.removeAttribute('aria-current');
        }
      }
    });

    // Counts
    const goingCount = state.events.filter((e) => e.rsvped).length;
    const savedCount = state.posts.filter((p) => p.bookmarked).length;
    const navEventsCount = el('navEventsCount');
    const navSavedCount = el('navSavedCount');
    if (navEventsCount) navEventsCount.textContent = goingCount ? String(goingCount) : '';
    if (navSavedCount) navSavedCount.textContent = savedCount ? String(savedCount) : '';

    // Notifications badge & list
    const unreadCount = state.notifications.filter((n) => !n.read).length;
    const notifBadge = el('notifBadge');
    if (notifBadge) {
      notifBadge.hidden = unreadCount === 0;
      notifBadge.textContent = unreadCount > 9 ? '9+' : String(unreadCount);
    }
    const notifList = el('notifList');
    if (notifList) {
      notifList.innerHTML = CC.renderers.renderNotifications(state);
    }

    // My clubs sidebar
    const myClubsSidebar = el('myClubsSidebar');
    if (myClubsSidebar) {
      myClubsSidebar.innerHTML = CC.renderers.renderMyClubsSidebar(state);
    }
  }

  function renderMainView(state) {
    const activeView = el('activeView');
    if (!activeView) return;

    switch (ui.view) {
      case 'events':
        activeView.innerHTML = CC.renderers.renderEvents(state, ui);
        break;
      case 'clubs':
        activeView.innerHTML = CC.renderers.renderClubs(state, ui);
        break;
      case 'study':
        activeView.innerHTML = CC.renderers.renderStudyGroups(state, ui);
        break;
      case 'marketplace':
        activeView.innerHTML = CC.renderers.renderMarketplace(state, ui);
        break;
      case 'directory':
        activeView.innerHTML = CC.renderers.renderDirectory(state, ui);
        break;
      case 'profile':
        activeView.innerHTML = CC.renderers.renderProfile(state, ui);
        break;
      case 'feed':
      default:
        activeView.innerHTML = CC.renderers.renderFeed(state, ui);
        break;
    }
  }

  function renderRightSidebar(state) {
    const rail = el('rightRailContent');
    if (!rail) return;
    rail.innerHTML = CC.renderers.renderRightRail(state, ui);
  }

  function renderAll() {
    const state = CC.store.getState();
    renderHeaderAndSidebar(state);
    renderMainView(state);
    renderRightSidebar(state);
  }

  // Modal helpers
  function openModal(title, bodyHtml, focusSelector) {
    const modal = el('appModal');
    const modalTitle = el('modalTitle');
    const modalBody = el('modalBody');
    if (!modal || !modalTitle || !modalBody) return;

    lastFocusedEl = document.activeElement;
    modalTitle.textContent = title;
    modalBody.innerHTML = bodyHtml;

    if (typeof modal.showModal === 'function') {
      if (!modal.open) modal.showModal();
    } else {
      modal.setAttribute('open', '');
    }

    if (focusSelector) {
      const target = modalBody.querySelector(focusSelector);
      if (target) setTimeout(() => target.focus(), 20);
    }
  }

  function closeModal() {
    const modal = el('appModal');
    if (!modal) return;
    if (typeof modal.close === 'function') {
      if (modal.open) modal.close();
    } else {
      modal.removeAttribute('open');
    }
  }

  // Menus & Mobile Sidebar
  function closeMenus() {
    const createMenu = el('createMenu');
    const createBtn = el('openCreateMenuBtn');
    if (createMenu && !createMenu.hidden) {
      createMenu.hidden = true;
      if (createBtn) createBtn.setAttribute('aria-expanded', 'false');
    }

    const notifMenu = el('notifMenu');
    const notifBtn = el('notifBtn');
    if (notifMenu && !notifMenu.hidden) {
      notifMenu.hidden = true;
      if (notifBtn) notifBtn.setAttribute('aria-expanded', 'false');
    }

    const searchPop = el('searchResultsPopover');
    if (searchPop) searchPop.hidden = true;
  }

  function openMobileSidebar() {
    const sidebar = el('leftSidebar');
    const backdrop = el('sidebarBackdrop');
    const btn = el('mobileMenuBtn');
    if (sidebar) sidebar.classList.add('open');
    if (backdrop) backdrop.hidden = false;
    if (btn) btn.setAttribute('aria-expanded', 'true');
  }

  function closeMobileSidebar() {
    const sidebar = el('leftSidebar');
    const backdrop = el('sidebarBackdrop');
    const btn = el('mobileMenuBtn');
    if (sidebar) sidebar.classList.remove('open');
    if (backdrop) backdrop.hidden = true;
    if (btn) btn.setAttribute('aria-expanded', 'false');
  }

  // Theme toggle
  function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'light';
    const next = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    try {
      localStorage.setItem('cc_theme', next);
    } catch (e) {
      // ignore storage errors
    }
    showToast(`Switched to ${next} mode`);
  }

  // Search
  function updateSearchUI() {
    const input = el('globalSearch');
    const clearBtn = el('searchClearBtn');
    const popover = el('searchResultsPopover');
    if (!input) return;

    const query = input.value;
    ui.searchQuery = query;
    if (clearBtn) clearBtn.hidden = query.length === 0;

    if (popover) {
      const trimmed = query.trim();
      if (trimmed) {
        popover.innerHTML = CC.renderers.renderSearchResults(trimmed, CC.store.getState());
        popover.hidden = false;
      } else {
        popover.hidden = true;
      }
    }

    renderMainView(CC.store.getState());
  }

  // Action handler
  function handleAction(action, target) {
    const state = CC.store.getState();
    const id = target.dataset.id || target.dataset.postId;

    switch (action) {
      case 'close-modal':
        closeModal();
        break;
      case 'new-post':
        closeMenus();
        openModal('Create Post or Poll', CC.renderers.renderNewPostModal(''), '#postTitle');
        break;
      case 'new-post-preset':
        closeMenus();
        openModal(
          target.dataset.preset === 'Poll' ? 'Create a Campus Poll' : target.dataset.preset === 'Q&A' ? 'Ask a Question' : 'Share a Study Tip',
          CC.renderers.renderNewPostModal(target.dataset.preset),
          '#postTitle'
        );
        break;
      case 'new-event':
        closeMenus();
        openModal('Host a Campus Event', CC.renderers.renderNewEventModal(), '#eventTitle');
        break;
      case 'new-study':
        closeMenus();
        openModal('Start a Study Group', CC.renderers.renderNewStudyModal(), '#sgCourse');
        break;
      case 'new-listing':
        closeMenus();
        openModal('List an Item or Service', CC.renderers.renderNewListingModal(), '#mktTitle');
        break;
      case 'new-club':
        closeMenus();
        openModal('Start a Student Club', CC.renderers.renderNewClubModal(), '#clubName');
        break;
      case 'edit-profile':
        openModal('Edit Your Profile', CC.renderers.renderEditProfileModal(state.currentUser), '#profName');
        break;
      case 'confirm-reset':
        openModal('Clear All Data?', CC.renderers.renderConfirmResetModal());
        break;
      case 'execute-reset':
        CC.store.resetDemoData();
        ui.feedTag = '';
        ui.feedCategory = 'All';
        ui.searchQuery = '';
        if (el('globalSearch')) el('globalSearch').value = '';
        if (el('searchClearBtn')) el('searchClearBtn').hidden = true;
        closeModal();
        showToast('All CampusConnect data cleared');
        break;

      // Feed actions
      case 'set-feed-cat':
        ui.feedCategory = target.dataset.value || 'All';
        renderMainView(state);
        break;
      case 'filter-tag': {
        const tag = target.dataset.tag || '';
        ui.feedTag = ui.feedTag === tag ? '' : tag;
        if (ui.view !== 'feed') {
          setView('feed');
        } else {
          renderMainView(state);
          renderRightSidebar(state);
        }
        break;
      }
      case 'clear-feed-filters':
        ui.feedTag = '';
        ui.feedCategory = 'All';
        ui.searchQuery = '';
        if (el('globalSearch')) el('globalSearch').value = '';
        if (el('searchClearBtn')) el('searchClearBtn').hidden = true;
        renderMainView(state);
        renderRightSidebar(state);
        break;
      case 'jump-post':
        if (ui.view !== 'feed') setView('feed');
        setTimeout(() => {
          const postEl = document.querySelector(`.post-card[data-post-id="${CSS.escape(id)}"]`);
          if (postEl) {
            postEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 40);
        break;
      case 'toggle-like':
        CC.store.toggleLike(id);
        break;
      case 'toggle-bookmark': {
        const saved = CC.store.toggleBookmark(id);
        showToast(saved ? 'Saved to your profile' : 'Removed from saved');
        break;
      }
      case 'toggle-comments':
        if (ui.openComments.has(id)) {
          ui.openComments.delete(id);
        } else {
          ui.openComments.add(id);
        }
        renderMainView(state);
        if (ui.openComments.has(id)) {
          const input = document.querySelector(`#comments-${CSS.escape(id)} input[name="commentText"]`);
          if (input) input.focus();
        }
        break;
      case 'vote-poll':
        CC.store.votePoll(target.dataset.postId, target.dataset.optionId);
        showToast('Vote recorded!');
        break;
      case 'delete-post':
        CC.store.deletePost(id);
        ui.openComments.delete(id);
        showToast('Post deleted', 'warn');
        break;

      // Events
      case 'set-event-cat':
        ui.eventCategory = target.dataset.value || 'All';
        renderMainView(state);
        break;
      case 'toggle-rsvp': {
        const going = CC.store.toggleRsvp(id);
        showToast(going ? "You're RSVP'd! See you there 🎉" : 'RSVP cancelled', going ? '' : 'warn');
        if (target.dataset.closeModal === 'true') closeModal();
        break;
      }
      case 'event-detail': {
        const ev = state.events.find((e) => e.id === id);
        if (ev) openModal('Event Details', CC.renderers.renderEventDetailModal(ev));
        break;
      }

      // Clubs
      case 'set-club-cat':
        ui.clubCategory = target.dataset.value || 'All';
        renderMainView(state);
        break;
      case 'toggle-club': {
        const joined = CC.store.toggleClub(id);
        showToast(joined ? 'Welcome to the club!' : 'Left club', joined ? '' : 'warn');
        if (target.dataset.closeModal === 'true') closeModal();
        break;
      }
      case 'club-detail': {
        const club = state.clubs.find((c) => c.id === id);
        if (club) openModal('Club Details', CC.renderers.renderClubDetailModal(club));
        break;
      }

      // Study groups
      case 'set-study-filter':
        ui.studyFilter = target.dataset.value || 'All';
        renderMainView(state);
        break;
      case 'toggle-study': {
        const res = CC.store.toggleStudyGroup(id);
        if (!res.ok) {
          showToast('This study group is currently full.', 'error');
        } else {
          showToast(res.joined ? 'Joined study group!' : 'Left study group', res.joined ? '' : 'warn');
        }
        break;
      }

      // Marketplace
      case 'set-market-cat':
        ui.marketCategory = target.dataset.value || 'All';
        renderMainView(state);
        break;
      case 'toggle-sold':
        CC.store.toggleListingSold(id);
        showToast('Listing status updated');
        break;
      case 'delete-listing':
        CC.store.deleteListing(id);
        showToast('Listing removed', 'warn');
        break;
      case 'market-inquiry': {
        const item = state.marketplace.find((i) => i.id === id);
        if (item) openModal('Message Seller', CC.renderers.renderMarketInquiryModal(item), '#inquiryMsg');
        break;
      }

      // Directory
      case 'set-dir-filter':
        ui.dirFilter = target.dataset.value || 'All';
        renderMainView(state);
        break;
      case 'toggle-connect': {
        const connected = CC.store.toggleConnect(id);
        showToast(connected ? 'Connection added!' : 'Connection removed', connected ? '' : 'warn');
        if (target.dataset.closeModal === 'true') closeModal();
        break;
      }
      case 'student-detail': {
        const stu = state.students.find((s) => s.id === id);
        if (stu) openModal('Student Profile', CC.renderers.renderStudentDetailModal(stu));
        break;
      }

      // Profile & Navigation Shortcuts
      case 'set-profile-tab':
        ui.profileTab = target.dataset.value || 'saved';
        renderMainView(state);
        break;
      case 'pick-avatar-color': {
        const hidden = el('profileAvatarColor');
        if (hidden) hidden.value = target.dataset.color;
        target.closest('.color-swatches')?.querySelectorAll('.color-swatch').forEach((btn) => {
          btn.classList.toggle('selected', btn === target);
        });
        break;
      }
      case 'go-feed':
        setView('feed');
        break;
      case 'go-events':
        setView('events');
        break;
      case 'go-clubs':
        setView('clubs');
        break;
      case 'go-study':
        setView('study');
        break;

      // Notifications & Search jump
      case 'read-notif':
        CC.store.markNotificationRead(id);
        setView(target.dataset.target || 'feed');
        break;
      case 'search-jump':
        setView(target.dataset.view || 'feed');
        break;

      default:
        break;
    }
  }

  // Form submit handler
  function handleFormSubmit(form) {
    const kind = form.dataset.form;
    const fd = new FormData(form);

    switch (kind) {
      case 'comment': {
        const postId = form.dataset.postId;
        const text = String(fd.get('commentText') || '').trim();
        if (!text) return;
        CC.store.addComment(postId, text);
        showToast('Reply posted');
        break;
      }
      case 'new-post': {
        const pollEnabled = Boolean(form.querySelector('#togglePollCheckbox')?.checked);
        const pollOptions = pollEnabled
          ? [fd.get('pollOption1'), fd.get('pollOption2'), fd.get('pollOption3'), fd.get('pollOption4')]
              .map((v) => String(v || '').trim())
              .filter(Boolean)
          : [];

        if (pollEnabled && pollOptions.length < 2) {
          showToast('Add at least 2 poll options (or uncheck poll).', 'warn');
          return;
        }

        const post = CC.store.addPost({
          title: fd.get('title'),
          body: fd.get('body'),
          category: fd.get('category'),
          tags: parseTags(fd.get('tags')),
          pollOptions,
        });
        ui.openComments.add(post.id);
        ui.feedCategory = 'All';
        ui.feedTag = '';
        closeModal();
        setView('feed');
        showToast('Post published to the community feed!');
        break;
      }
      case 'new-event':
        CC.store.addEvent({
          title: fd.get('title'),
          category: fd.get('category'),
          date: fd.get('date'),
          time: fd.get('time'),
          location: fd.get('location'),
          host: fd.get('host'),
          description: fd.get('description'),
        });
        ui.eventCategory = 'All';
        closeModal();
        setView('events');
        showToast('Event created and added to your RSVPs!');
        break;
      case 'new-study':
        CC.store.addStudyGroup({
          course: fd.get('course'),
          title: fd.get('title'),
          topic: fd.get('topic'),
          schedule: fd.get('schedule'),
          location: fd.get('location'),
          maxMembers: fd.get('maxMembers'),
        });
        ui.studyFilter = 'All';
        closeModal();
        setView('study');
        showToast('Study group created!');
        break;
      case 'new-listing':
        CC.store.addListing({
          title: fd.get('title'),
          category: fd.get('category'),
          price: fd.get('price'),
          condition: fd.get('condition'),
          description: fd.get('description'),
        });
        ui.marketCategory = 'All';
        closeModal();
        setView('marketplace');
        showToast('Item listed in the Campus Marketplace!');
        break;
      case 'new-club':
        CC.store.addClub({
          name: fd.get('name'),
          icon: String(fd.get('icon') || '✨').trim() || '✨',
          category: fd.get('category'),
          tags: parseTags(fd.get('tags')),
          schedule: fd.get('schedule'),
          description: fd.get('description'),
        });
        ui.clubCategory = 'All';
        closeModal();
        setView('clubs');
        showToast('Student club launched!');
        break;
      case 'edit-profile':
        CC.store.updateProfile({
          name: fd.get('name'),
          major: fd.get('major'),
          year: fd.get('year'),
          dorm: fd.get('dorm'),
          bio: fd.get('bio'),
          interests: parseTags(fd.get('interests')),
          avatarColor: fd.get('avatarColor'),
        });
        closeModal();
        showToast('Profile updated!');
        break;
      case 'market-inquiry':
        CC.store.markListingInquired(form.dataset.id, fd.get('message'));
        closeModal();
        showToast('Message sent to seller!');
        break;
      default:
        break;
    }
  }

  function bindEvents() {
    // Global click delegation
    document.addEventListener('click', (e) => {
      const navTarget = e.target.closest('[data-nav]');
      if (navTarget && !e.target.closest('[data-action]')) {
        e.preventDefault();
        setView(navTarget.dataset.nav);
        return;
      }

      const actionTarget = e.target.closest('[data-action]');
      if (actionTarget) {
        handleAction(actionTarget.dataset.action, actionTarget);
        return;
      }

      // Close open popovers on outside click
      if (
        !e.target.closest('#createMenu') &&
        !e.target.closest('#openCreateMenuBtn') &&
        !e.target.closest('#notifMenu') &&
        !e.target.closest('#notifBtn') &&
        !e.target.closest('.topbar-search')
      ) {
        closeMenus();
      }
    });

    // Forms
    document.addEventListener('submit', (e) => {
      const form = e.target.closest('form[data-form]');
      if (!form) return;
      e.preventDefault();
      handleFormSubmit(form);
    });

    // Sort selects & poll checkbox
    document.addEventListener('change', (e) => {
      const t = e.target;
      if (t.id === 'feedSortSelect') {
        ui.feedSort = t.value;
        renderMainView(CC.store.getState());
      } else if (t.id === 'eventSortSelect') {
        ui.eventSort = t.value;
        renderMainView(CC.store.getState());
      } else if (t.id === 'clubSortSelect') {
        ui.clubSort = t.value;
        renderMainView(CC.store.getState());
      } else if (t.id === 'studySortSelect') {
        ui.studySort = t.value;
        renderMainView(CC.store.getState());
      } else if (t.id === 'marketSortSelect') {
        ui.marketSort = t.value;
        renderMainView(CC.store.getState());
      } else if (t.id === 'dirSortSelect') {
        ui.dirSort = t.value;
        renderMainView(CC.store.getState());
      } else if (t.id === 'togglePollCheckbox') {
        const box = el('pollBuilderBox');
        if (box) box.hidden = !t.checked;
      }
    });

    // Topbar create dropdown
    el('openCreateMenuBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = el('createMenu');
      const notifMenu = el('notifMenu');
      if (notifMenu) notifMenu.hidden = true;
      el('notifBtn')?.setAttribute('aria-expanded', 'false');
      if (!menu) return;
      const opening = menu.hidden;
      menu.hidden = !opening;
      e.currentTarget.setAttribute('aria-expanded', String(opening));
    });

    // Notifications dropdown
    el('notifBtn')?.addEventListener('click', (e) => {
      e.stopPropagation();
      const menu = el('notifMenu');
      const createMenu = el('createMenu');
      if (createMenu) createMenu.hidden = true;
      el('openCreateMenuBtn')?.setAttribute('aria-expanded', 'false');
      if (!menu) return;
      const opening = menu.hidden;
      menu.hidden = !opening;
      e.currentTarget.setAttribute('aria-expanded', String(opening));
    });

    el('markAllReadBtn')?.addEventListener('click', () => {
      CC.store.markAllNotificationsRead();
      showToast('All notifications marked read');
    });

    // Theme toggle
    el('themeToggleBtn')?.addEventListener('click', toggleTheme);

    // Search
    const searchInput = el('globalSearch');
    if (searchInput) {
      searchInput.addEventListener('input', updateSearchUI);
      searchInput.addEventListener('focus', () => {
        if (searchInput.value.trim()) {
          const popover = el('searchResultsPopover');
          if (popover) {
            popover.innerHTML = CC.renderers.renderSearchResults(searchInput.value.trim(), CC.store.getState());
            popover.hidden = false;
          }
        }
      });
    }

    el('searchClearBtn')?.addEventListener('click', () => {
      if (searchInput) {
        searchInput.value = '';
        searchInput.focus();
      }
      updateSearchUI();
    });

    // Mobile sidebar controls
    el('mobileMenuBtn')?.addEventListener('click', openMobileSidebar);
    el('closeMobileMenuBtn')?.addEventListener('click', closeMobileSidebar);
    el('sidebarBackdrop')?.addEventListener('click', closeMobileSidebar);

    // Modal controls & backdrop click light-dismiss
    const modal = el('appModal');
    el('modalCloseBtn')?.addEventListener('click', closeModal);
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          closeModal();
        }
      });
      modal.addEventListener('close', () => {
        if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
          lastFocusedEl.focus();
        }
      });
    }

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      const tag = (document.activeElement && document.activeElement.tagName) || '';
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';

      if (e.key === '/' && !inInput && !el('appModal')?.open) {
        e.preventDefault();
        searchInput?.focus();
      } else if (e.key === 'Escape') {
        closeMenus();
        closeMobileSidebar();
      }
    });

    // Hash routing
    window.addEventListener('hashchange', () => {
      const next = readViewFromHash();
      if (next !== ui.view) {
        setView(next, { keepHash: true });
      }
    });
  }

  function init() {
    ui.view = readViewFromHash();
    CC.store.subscribe(() => {
      renderAll();
    });
    bindEvents();
    renderAll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})(window, document);
