(function (window) {
  'use strict';

  const CC = (window.CampusConnect = window.CampusConnect || {});
  const {
    AVATAR_GRADIENTS,
    escapeHtml,
    timeAgo,
    formatEventDateParts,
    renderAvatar,
    categoryBadgeClass,
    formatPrice,
  } = CC.utils;

  const ICONS = {
    pin: `<svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M16 3l5 5-2 2-2-1-4 4 1 5-2 2-3.5-5.5L3 20l5.5-5.5L3 11l2-2 5 1 4-4-1-2 3-1z"></path></svg>`,
    heart: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
    heartFill: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"></path></svg>`,
    comment: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>`,
    bookmark: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`,
    bookmarkFill: `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"></path></svg>`,
    trash: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"></path><path d="M10 11v6"></path><path d="M14 11v6"></path><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"></path></svg>`,
    clock: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>`,
    mapPin: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>`,
    calendar: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="18" rx="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`,
    users: `<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>`,
    plus: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>`,
    check: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>`,
  };

  function greetingText() {
    const hr = new Date().getHours();
    if (hr < 12) return 'Good morning';
    if (hr < 17) return 'Good afternoon';
    return 'Good evening';
  }

  function renderEmptyState(icon, title, message, ctaLabel, ctaAction) {
    return `
      <div class="empty-state">
        <div class="empty-icon" aria-hidden="true">${icon}</div>
        <h3>${escapeHtml(title)}</h3>
        <p>${escapeHtml(message)}</p>
        ${ctaLabel ? `<button type="button" class="btn btn-primary btn-sm" data-action="${escapeHtml(ctaAction)}">${escapeHtml(ctaLabel)}</button>` : ''}
      </div>
    `;
  }

  function renderPoll(post) {
    const poll = post.poll;
    if (!poll || !Array.isArray(poll.options) || !poll.options.length) return '';
    const total = poll.options.reduce((sum, opt) => sum + (Number(opt.votes) || 0), 0);
    const hasVoted = Boolean(poll.votedOptionId);

    const optionsHtml = poll.options
      .map((opt) => {
        const votes = Number(opt.votes) || 0;
        const pct = total > 0 ? Math.round((votes / total) * 100) : 0;
        const selected = poll.votedOptionId === opt.id;
        return `
          <button
            type="button"
            class="poll-option ${selected ? 'selected' : ''}"
            data-action="vote-poll"
            data-post-id="${escapeHtml(post.id)}"
            data-option-id="${escapeHtml(opt.id)}"
            aria-pressed="${selected ? 'true' : 'false'}"
          >
            <span class="poll-bar" style="width:${hasVoted || total > 0 ? pct : 0}%"></span>
            <span class="poll-label">${selected ? '✓ ' : ''}${escapeHtml(opt.text)}</span>
            <span class="poll-pct">${pct}%</span>
          </button>
        `;
      })
      .join('');

    return `
      <div class="poll-box" role="group" aria-label="Poll options">
        ${optionsHtml}
        <div class="poll-footer">${total} ${total === 1 ? 'vote' : 'votes'}${hasVoted ? ' · You voted' : ' · Click an option to vote'}</div>
      </div>
    `;
  }

  function renderPostCard(post, state, ui) {
    const author = CC.store.getPersonById(post.authorId);
    const badgeClass = categoryBadgeClass(post.category);
    const isOwn = post.authorId === 'me' || post.authorId === state.currentUser.id;
    const isOpen = ui.openComments && ui.openComments.has(post.id);
    const commentsCount = Array.isArray(post.comments) ? post.comments.length : 0;

    const tagsHtml = (post.tags || [])
      .map(
        (tag) =>
          `<button type="button" class="inline-tag" data-action="filter-tag" data-tag="${escapeHtml(tag)}">#${escapeHtml(tag)}</button>`
      )
      .join('');

    let commentsHtml = '';
    if (isOpen) {
      const items = (post.comments || [])
        .map((c) => {
          const commenter = CC.store.getPersonById(c.authorId);
          return `
            <div class="comment-item">
              ${renderAvatar(commenter, 'avatar-xs')}
              <div class="comment-bubble">
                <div class="comment-header">
                  <span class="comment-author">${escapeHtml(commenter.name)}</span>
                  <span class="comment-time">${escapeHtml(timeAgo(c.createdAt))}</span>
                </div>
                <p class="comment-text">${escapeHtml(c.text)}</p>
              </div>
            </div>
          `;
        })
        .join('');

      commentsHtml = `
        <div class="comments-section" id="comments-${escapeHtml(post.id)}">
          ${items || `<p class="field-hint" style="margin-bottom:10px;">No comments yet. Start the conversation!</p>`}
          <form class="comment-form" data-form="comment" data-post-id="${escapeHtml(post.id)}">
            ${renderAvatar(state.currentUser, 'avatar-xs')}
            <input type="text" name="commentText" placeholder="Write a helpful reply..." aria-label="Write a comment" maxlength="400" required autocomplete="off">
            <button type="submit" class="btn btn-primary btn-xs">Reply</button>
          </form>
        </div>
      `;
    }

    return `
      <article class="post-card ${post.pinned ? 'pinned' : ''}" data-post-id="${escapeHtml(post.id)}">
        ${post.pinned ? `<div class="post-pin-label">${ICONS.pin}<span>Pinned by CampusConnect</span></div>` : ''}
        <div class="post-header">
          <div class="post-author">
            ${renderAvatar(author)}
            <div class="post-author-info">
              <div class="post-author-name">${escapeHtml(author.name)}</div>
              <div class="post-author-meta">${escapeHtml(author.major || 'Student')}${author.year ? ' · ' + escapeHtml(author.year.split('·')[0].trim()) : ''} · ${escapeHtml(timeAgo(post.createdAt))}</div>
            </div>
          </div>
          <span class="badge ${badgeClass}">${escapeHtml(post.category)}</span>
        </div>

        <h3 class="post-title">${escapeHtml(post.title)}</h3>
        <p class="post-body">${escapeHtml(post.body)}</p>
        ${renderPoll(post)}
        ${tagsHtml ? `<div class="post-tags">${tagsHtml}</div>` : ''}

        <div class="post-footer">
          <div class="post-action-group">
            <button type="button" class="action-btn ${post.liked ? 'liked' : ''}" data-action="toggle-like" data-post-id="${escapeHtml(post.id)}" aria-pressed="${post.liked ? 'true' : 'false'}" aria-label="Like post">
              ${post.liked ? ICONS.heartFill : ICONS.heart}
              <span>${post.likes}</span>
            </button>
            <button type="button" class="action-btn" data-action="toggle-comments" data-post-id="${escapeHtml(post.id)}" aria-expanded="${isOpen ? 'true' : 'false'}" aria-controls="comments-${escapeHtml(post.id)}">
              ${ICONS.comment}
              <span>${commentsCount}</span>
            </button>
          </div>
          <div class="post-action-group">
            <button type="button" class="action-btn ${post.bookmarked ? 'bookmarked' : ''}" data-action="toggle-bookmark" data-post-id="${escapeHtml(post.id)}" aria-pressed="${post.bookmarked ? 'true' : 'false'}" aria-label="${post.bookmarked ? 'Remove bookmark' : 'Bookmark post'}">
              ${post.bookmarked ? ICONS.bookmarkFill : ICONS.bookmark}
              <span>${post.bookmarked ? 'Saved' : 'Save'}</span>
            </button>
            ${
              isOwn
                ? `<button type="button" class="action-btn delete-btn" data-action="delete-post" data-post-id="${escapeHtml(post.id)}" aria-label="Delete post">${ICONS.trash}</button>`
                : ''
            }
          </div>
        </div>
        ${commentsHtml}
      </article>
    `;
  }

  function renderFeed(state, ui) {
    const firstName = (state.currentUser.name || 'Student').split(/\s+/)[0];
    const categories = ['All', 'Announcement', 'Discussion', 'Q&A', 'Study Tips', 'Showcase', 'Campus Life'];
    const query = (ui.searchQuery || '').trim().toLowerCase();

    let posts = state.posts.filter((p) => {
      if (ui.feedCategory && ui.feedCategory !== 'All' && p.category !== ui.feedCategory) return false;
      if (ui.feedTag && !(p.tags || []).some((t) => t.toLowerCase() === ui.feedTag.toLowerCase())) return false;
      if (query) {
        const author = CC.store.getPersonById(p.authorId);
        const hay = [p.title, p.body, p.category, author.name, ...(p.tags || [])].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    posts = posts.slice().sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      if (ui.feedSort === 'likes') return (b.likes || 0) - (a.likes || 0);
      if (ui.feedSort === 'comments') return (b.comments || []).length - (a.comments || []).length;
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

    const pills = categories
      .map(
        (cat) =>
          `<button type="button" class="pill ${ui.feedCategory === cat ? 'active' : ''}" data-action="set-feed-cat" data-value="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join('');

    const activeFilterBanner =
      ui.feedTag || query
        ? `<div class="active-filter-banner">
            <span>
              ${ui.feedTag ? `Showing posts tagged <strong>#${escapeHtml(ui.feedTag)}</strong>` : ''}
              ${ui.feedTag && query ? ' · ' : ''}
              ${query ? `Matching "<strong>${escapeHtml(ui.searchQuery)}</strong>"` : ''}
              (${posts.length})
            </span>
            <button type="button" class="text-link-btn" data-action="clear-feed-filters">Clear filter</button>
          </div>`
        : '';

    const feedHtml = posts.length
      ? posts.map((p) => renderPostCard(p, state, ui)).join('')
      : renderEmptyState(
          '💬',
          'No matching posts yet',
          'Try clearing your filter or start a new discussion with the campus community.',
          'Create a Post',
          'new-post'
        );

    return `
      <section class="welcome-banner" aria-label="Welcome">
        <div>
          <div class="welcome-kicker">CampusConnect · Student Hub</div>
          <h1>${escapeHtml(greetingText())}, ${escapeHtml(firstName)}</h1>
          <p>Ask questions, share study tips, join events, and connect with classmates.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-action="new-post">${ICONS.plus}<span>Ask or Share</span></button>
      </section>

      <div class="composer-card">
        <div class="composer-top">
          ${renderAvatar(state.currentUser)}
          <button type="button" class="composer-trigger" data-action="new-post">Ask a question, share a note, or start a poll...</button>
        </div>
        <div class="composer-actions">
          <button type="button" class="composer-chip" data-action="new-post-preset" data-preset="Q&A">❓ Ask Q&amp;A</button>
          <button type="button" class="composer-chip" data-action="new-post-preset" data-preset="Poll">📊 Create Poll</button>
          <button type="button" class="composer-chip" data-action="new-post-preset" data-preset="Study Tips">💡 Study Tip</button>
          <button type="button" class="composer-chip" data-action="new-event">📅 Host Event</button>
        </div>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="tablist" aria-label="Filter posts by category">${pills}</div>
        <select class="sort-select" id="feedSortSelect" aria-label="Sort posts">
          <option value="recent" ${ui.feedSort === 'recent' ? 'selected' : ''}>Most Recent</option>
          <option value="likes" ${ui.feedSort === 'likes' ? 'selected' : ''}>Most Liked</option>
          <option value="comments" ${ui.feedSort === 'comments' ? 'selected' : ''}>Most Discussed</option>
        </select>
      </div>

      ${activeFilterBanner}

      <div class="feed-list">${feedHtml}</div>
    `;
  }

  function renderEventCard(ev) {
    const parts = formatEventDateParts(ev.date);
    return `
      <article class="event-card">
        <div class="event-banner" style="background:${escapeHtml(ev.gradient)}">
          <div class="event-date-pill">
            <span class="month">${escapeHtml(parts.month)}</span>
            <span class="day">${escapeHtml(parts.day)}</span>
          </div>
          <span class="event-banner-badge">${escapeHtml(ev.category)}</span>
          <span class="event-banner-art" aria-hidden="true">${escapeHtml(ev.art || '🎉')}</span>
        </div>
        <div class="event-body">
          <h3 class="event-title">${escapeHtml(ev.title)}</h3>
          <div class="event-meta">
            <div class="event-meta-row">${ICONS.clock}<span>${escapeHtml(parts.weekday)} · ${escapeHtml(ev.time)}</span></div>
            <div class="event-meta-row">${ICONS.mapPin}<span>${escapeHtml(ev.location)}</span></div>
            <div class="event-meta-row">${ICONS.users}<span>Hosted by ${escapeHtml(ev.host)}</span></div>
          </div>
          <p class="event-desc">${escapeHtml(ev.description)}</p>
          <div class="event-footer">
            <span class="attendee-count">${ev.attendees} going</span>
            <div style="display:flex;gap:6px;">
              <button type="button" class="btn btn-secondary btn-xs" data-action="event-detail" data-id="${escapeHtml(ev.id)}">Details</button>
              <button type="button" class="btn ${ev.rsvped ? 'btn-success' : 'btn-primary'} btn-xs" data-action="toggle-rsvp" data-id="${escapeHtml(ev.id)}">
                ${ev.rsvped ? `${ICONS.check}<span>Going</span>` : 'RSVP'}
              </button>
            </div>
          </div>
        </div>
      </article>
    `;
  }

  function renderEvents(state, ui) {
    const categories = ['All', 'Going', 'Tech', 'Workshop', 'Social', 'Sports', 'Cultural', 'Career'];
    const query = (ui.searchQuery || '').trim().toLowerCase();

    let events = state.events.filter((ev) => {
      if (ui.eventCategory === 'Going' && !ev.rsvped) return false;
      if (ui.eventCategory !== 'All' && ui.eventCategory !== 'Going' && ev.category !== ui.eventCategory) return false;
      if (query) {
        const hay = [ev.title, ev.description, ev.location, ev.host, ev.category].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    events = events.slice().sort((a, b) => {
      if (ui.eventSort === 'popular') return (b.attendees || 0) - (a.attendees || 0);
      return String(a.date).localeCompare(String(b.date));
    });

    const pills = categories
      .map(
        (cat) =>
          `<button type="button" class="pill ${ui.eventCategory === cat ? 'active' : ''}" data-action="set-event-cat" data-value="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join('');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Campus Events</h1>
          <p class="page-subtitle">Discover workshops, hackathons, socials, and meetups happening around campus.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-action="new-event">${ICONS.plus}<span>Host Event</span></button>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="tablist" aria-label="Filter events">${pills}</div>
        <select class="sort-select" id="eventSortSelect" aria-label="Sort events">
          <option value="soonest" ${ui.eventSort === 'soonest' ? 'selected' : ''}>Soonest First</option>
          <option value="popular" ${ui.eventSort === 'popular' ? 'selected' : ''}>Most Popular</option>
        </select>
      </div>

      ${
        events.length
          ? `<div class="cards-grid-wide">${events.map(renderEventCard).join('')}</div>`
          : renderEmptyState('📅', 'No events match this view', 'Try another category or host your own meetup for fellow students.', 'Host Event', 'new-event')
      }
    `;
  }

  function renderClubCard(club) {
    const tagsHtml = (club.tags || [])
      .slice(0, 3)
      .map((t) => `<span class="badge badge-muted">#${escapeHtml(t)}</span>`)
      .join('');
    return `
      <article class="club-card">
        <div class="club-card-top">
          <div class="club-icon-box" style="background:${escapeHtml(club.color)}" aria-hidden="true">${escapeHtml(club.icon)}</div>
          <span class="badge ${categoryBadgeClass(club.category)}">${escapeHtml(club.category)}</span>
        </div>
        <h3 class="club-name">${escapeHtml(club.name)}</h3>
        <p class="club-desc">${escapeHtml(club.description)}</p>
        <div class="club-schedule">${ICONS.calendar}<span>${escapeHtml(club.schedule)}</span></div>
        ${tagsHtml ? `<div style="display:flex;gap:5px;flex-wrap:wrap;margin-bottom:12px;">${tagsHtml}</div>` : ''}
        <div class="club-footer">
          <span class="attendee-count">${club.members} members</span>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-secondary btn-xs" data-action="club-detail" data-id="${escapeHtml(club.id)}">Details</button>
            <button type="button" class="btn ${club.joined ? 'btn-success' : 'btn-primary'} btn-xs" data-action="toggle-club" data-id="${escapeHtml(club.id)}">
              ${club.joined ? `${ICONS.check}<span>Joined</span>` : 'Join'}
            </button>
          </div>
        </div>
      </article>
    `;
  }

  function renderClubs(state, ui) {
    const categories = ['All', 'Joined', 'Tech', 'Arts', 'Sports', 'Academic', 'Volunteering', 'Cultural'];
    const query = (ui.searchQuery || '').trim().toLowerCase();

    let clubs = state.clubs.filter((c) => {
      if (ui.clubCategory === 'Joined' && !c.joined) return false;
      if (ui.clubCategory !== 'All' && ui.clubCategory !== 'Joined' && c.category !== ui.clubCategory) return false;
      if (query) {
        const hay = [c.name, c.description, c.category, c.lead, ...(c.tags || [])].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    clubs = clubs.slice().sort((a, b) => {
      if (ui.clubSort === 'name') return String(a.name).localeCompare(String(b.name));
      return (b.members || 0) - (a.members || 0);
    });

    const pills = categories
      .map(
        (cat) =>
          `<button type="button" class="pill ${ui.clubCategory === cat ? 'active' : ''}" data-action="set-club-cat" data-value="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join('');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Clubs &amp; Organizations</h1>
          <p class="page-subtitle">Find your community — from robotics and photography to volunteering and campus radio.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-action="new-club">${ICONS.plus}<span>Start a Club</span></button>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="tablist" aria-label="Filter clubs">${pills}</div>
        <select class="sort-select" id="clubSortSelect" aria-label="Sort clubs">
          <option value="members" ${ui.clubSort === 'members' ? 'selected' : ''}>Most Members</option>
          <option value="name" ${ui.clubSort === 'name' ? 'selected' : ''}>Name A–Z</option>
        </select>
      </div>

      ${
        clubs.length
          ? `<div class="cards-grid">${clubs.map(renderClubCard).join('')}</div>`
          : renderEmptyState('🧭', 'No clubs found', 'Adjust your filter or launch a brand-new student organization.', 'Start a Club', 'new-club')
      }
    `;
  }

  function renderStudyCard(sg) {
    const pct = Math.min(100, Math.round((sg.members / Math.max(1, sg.maxMembers)) * 100));
    const isFull = sg.members >= sg.maxMembers;
    const fillClass = isFull ? 'full' : pct >= 75 ? 'near-full' : '';
    const spotsLeft = Math.max(0, sg.maxMembers - sg.members);

    return `
      <article class="study-card">
        <div class="study-header">
          <span class="course-code">${escapeHtml(sg.course)}</span>
          <span class="badge ${sg.joined ? 'badge-green' : isFull ? 'badge-rose' : 'badge-muted'}">
            ${sg.joined ? 'Joined' : isFull ? 'Full' : `${spotsLeft} ${spotsLeft === 1 ? 'spot' : 'spots'} left`}
          </span>
        </div>
        <h3 class="study-title">${escapeHtml(sg.title)}</h3>
        <p class="study-desc">${escapeHtml(sg.topic)}</p>
        <div class="event-meta" style="margin-bottom:12px;">
          <div class="event-meta-row">${ICONS.clock}<span>${escapeHtml(sg.schedule)}</span></div>
          <div class="event-meta-row">${ICONS.mapPin}<span>${escapeHtml(sg.location)}</span></div>
          <div class="event-meta-row">${ICONS.users}<span>Hosted by ${escapeHtml(sg.host)}</span></div>
        </div>
        <div class="capacity-wrap">
          <div class="capacity-label">
            <span>Group capacity</span>
            <span>${sg.members} / ${sg.maxMembers}</span>
          </div>
          <div class="capacity-track">
            <div class="capacity-fill ${fillClass}" style="width:${pct}%"></div>
          </div>
        </div>
        <div class="club-footer">
          <span class="attendee-count">${sg.joined ? 'You are enrolled' : isFull ? 'Waitlist only' : 'Open to join'}</span>
          <button
            type="button"
            class="btn ${sg.joined ? 'btn-secondary' : 'btn-primary'} btn-xs"
            data-action="toggle-study"
            data-id="${escapeHtml(sg.id)}"
            ${!sg.joined && isFull ? 'disabled' : ''}
          >
            ${sg.joined ? 'Leave' : isFull ? 'Full' : 'Join Group'}
          </button>
        </div>
      </article>
    `;
  }

  function renderStudyGroups(state, ui) {
    const filters = ['All', 'Joined', 'Open Spots'];
    const query = (ui.searchQuery || '').trim().toLowerCase();

    let groups = state.studyGroups.filter((g) => {
      if (ui.studyFilter === 'Joined' && !g.joined) return false;
      if (ui.studyFilter === 'Open Spots' && (g.members >= g.maxMembers || g.joined)) return false;
      if (query) {
        const hay = [g.course, g.title, g.topic, g.location, g.host].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    groups = groups.slice().sort((a, b) => {
      if (ui.studySort === 'open') return (b.maxMembers - b.members) - (a.maxMembers - a.members);
      return String(a.course).localeCompare(String(b.course));
    });

    const pills = filters
      .map(
        (f) =>
          `<button type="button" class="pill ${ui.studyFilter === f ? 'active' : ''}" data-action="set-study-filter" data-value="${escapeHtml(f)}">${escapeHtml(f)}</button>`
      )
      .join('');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Study Groups</h1>
          <p class="page-subtitle">Team up with classmates for problem sets, midterms, and active recall pods.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-action="new-study">${ICONS.plus}<span>Start Study Group</span></button>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="tablist" aria-label="Filter study groups">${pills}</div>
        <select class="sort-select" id="studySortSelect" aria-label="Sort study groups">
          <option value="course" ${ui.studySort === 'course' ? 'selected' : ''}>Course Code</option>
          <option value="open" ${ui.studySort === 'open' ? 'selected' : ''}>Most Open Spots</option>
        </select>
      </div>

      ${
        groups.length
          ? `<div class="cards-grid">${groups.map(renderStudyCard).join('')}</div>`
          : renderEmptyState('📚', 'No study groups match', 'Create a study group for your course and invite classmates!', 'Start Study Group', 'new-study')
      }
    `;
  }

  function renderMarketCard(item, state) {
    const seller = CC.store.getPersonById(item.sellerId);
    const isMine = item.sellerId === 'me' || item.sellerId === state.currentUser.id;
    const priceLabel = formatPrice(item.price);

    return `
      <article class="market-card ${item.sold ? 'sold' : ''}">
        <div class="market-thumb" style="background:${escapeHtml(item.bg)}">
          <span aria-hidden="true">${escapeHtml(item.emoji || '🛍️')}</span>
          <span class="market-price-tag">${escapeHtml(priceLabel)}</span>
          <span class="market-status-tag badge ${item.sold ? 'badge-rose' : categoryBadgeClass(item.category)}">
            ${item.sold ? 'Sold' : escapeHtml(item.category)}
          </span>
        </div>
        <div class="market-body">
          <h3 class="market-title">${escapeHtml(item.title)}</h3>
          <p class="market-desc">${escapeHtml(item.description)}</p>
          <div class="market-seller">
            ${renderAvatar(seller, 'avatar-xs')}
            <span>${escapeHtml(item.sellerName || seller.name)} · ${escapeHtml(item.condition)} · ${escapeHtml(timeAgo(item.createdAt))}</span>
          </div>
          <div class="market-footer">
            ${
              isMine
                ? `<button type="button" class="btn btn-secondary btn-xs" data-action="toggle-sold" data-id="${escapeHtml(item.id)}">${item.sold ? 'Mark Available' : 'Mark Sold'}</button>
                   <button type="button" class="btn btn-danger btn-xs" data-action="delete-listing" data-id="${escapeHtml(item.id)}">Remove</button>`
                : `<span class="field-hint" style="margin:0;">${item.sold ? 'No longer available' : item.inquired ? 'Message sent ✓' : 'Campus pickup'}</span>
                   <button type="button" class="btn ${item.inquired ? 'btn-soft' : 'btn-primary'} btn-xs" data-action="market-inquiry" data-id="${escapeHtml(item.id)}" ${item.sold ? 'disabled' : ''}>
                     ${item.sold ? 'Sold' : item.inquired ? 'Follow Up' : 'Message'}
                   </button>`
            }
          </div>
        </div>
      </article>
    `;
  }

  function renderMarketplace(state, ui) {
    const categories = ['All', 'Textbooks', 'Electronics', 'Dorm', 'Bikes', 'Tutoring', 'Free', 'My Listings'];
    const query = (ui.searchQuery || '').trim().toLowerCase();

    let items = state.marketplace.filter((i) => {
      if (ui.marketCategory === 'My Listings' && i.sellerId !== 'me') return false;
      if (ui.marketCategory === 'Free' && i.price > 0 && i.category !== 'Free') return false;
      if (
        ui.marketCategory !== 'All' &&
        ui.marketCategory !== 'My Listings' &&
        ui.marketCategory !== 'Free' &&
        i.category !== ui.marketCategory
      ) {
        return false;
      }
      if (query) {
        const hay = [i.title, i.description, i.category, i.sellerName, i.condition].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    items = items.slice().sort((a, b) => {
      if (ui.marketSort === 'price-asc') return (a.price || 0) - (b.price || 0);
      if (ui.marketSort === 'price-desc') return (b.price || 0) - (a.price || 0);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });

    const pills = categories
      .map(
        (cat) =>
          `<button type="button" class="pill ${ui.marketCategory === cat ? 'active' : ''}" data-action="set-market-cat" data-value="${escapeHtml(cat)}">${escapeHtml(cat)}</button>`
      )
      .join('');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Campus Marketplace</h1>
          <p class="page-subtitle">Buy, sell, swap textbooks, dorm gear, bikes, and peer tutoring safely on campus.</p>
        </div>
        <button type="button" class="btn btn-primary btn-sm" data-action="new-listing">${ICONS.plus}<span>List Item</span></button>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="tablist" aria-label="Filter marketplace listings">${pills}</div>
        <select class="sort-select" id="marketSortSelect" aria-label="Sort listings">
          <option value="newest" ${ui.marketSort === 'newest' ? 'selected' : ''}>Newest First</option>
          <option value="price-asc" ${ui.marketSort === 'price-asc' ? 'selected' : ''}>Price: Low to High</option>
          <option value="price-desc" ${ui.marketSort === 'price-desc' ? 'selected' : ''}>Price: High to Low</option>
        </select>
      </div>

      ${
        items.length
          ? `<div class="cards-grid">${items.map((i) => renderMarketCard(i, state)).join('')}</div>`
          : renderEmptyState('🏷️', 'No listings found', 'Be the first to list an item, textbook, or tutoring offer.', 'List Item', 'new-listing')
      }
    `;
  }

  function renderStudentCard(stu) {
    const interests = (stu.interests || [])
      .slice(0, 3)
      .map((t) => `<span class="badge badge-muted">#${escapeHtml(t)}</span>`)
      .join('');

    return `
      <article class="student-card">
        ${renderAvatar(stu, 'avatar-lg')}
        <h3 class="student-name">${escapeHtml(stu.name)}</h3>
        <div class="student-major">${escapeHtml(stu.major)} · ${escapeHtml(stu.year)}</div>
        <div class="field-hint" style="margin-top:2px;">${escapeHtml(stu.dorm)} · ${stu.connections} connections</div>
        <p class="student-bio">${escapeHtml(stu.bio)}</p>
        ${interests ? `<div class="student-interests">${interests}</div>` : ''}
        <div class="student-actions">
          <button type="button" class="btn ${stu.connected ? 'btn-success' : 'btn-primary'} btn-xs" data-action="toggle-connect" data-id="${escapeHtml(stu.id)}">
            ${stu.connected ? `${ICONS.check}<span>Connected</span>` : 'Connect'}
          </button>
          <button type="button" class="btn btn-secondary btn-xs" data-action="student-detail" data-id="${escapeHtml(stu.id)}">Profile</button>
        </div>
      </article>
    `;
  }

  function renderDirectory(state, ui) {
    const majors = ['All', 'Connected', ...Array.from(new Set(state.students.map((s) => s.major))).sort()];
    const query = (ui.searchQuery || '').trim().toLowerCase();

    let students = state.students.filter((s) => {
      if (ui.dirFilter === 'Connected' && !s.connected) return false;
      if (ui.dirFilter !== 'All' && ui.dirFilter !== 'Connected' && s.major !== ui.dirFilter) return false;
      if (query) {
        const hay = [s.name, s.handle, s.major, s.year, s.dorm, s.bio, ...(s.interests || [])].join(' ').toLowerCase();
        if (!hay.includes(query)) return false;
      }
      return true;
    });

    students = students.slice().sort((a, b) => {
      if (ui.dirSort === 'connections') return (b.connections || 0) - (a.connections || 0);
      return String(a.name).localeCompare(String(b.name));
    });

    const pills = majors
      .map(
        (m) =>
          `<button type="button" class="pill ${ui.dirFilter === m ? 'active' : ''}" data-action="set-dir-filter" data-value="${escapeHtml(m)}">${escapeHtml(m)}</button>`
      )
      .join('');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Student Directory</h1>
          <p class="page-subtitle">Meet classmates across majors, dorms, and clubs on campus.</p>
        </div>
      </div>

      <div class="toolbar">
        <div class="filter-pills" role="tablist" aria-label="Filter students">${pills}</div>
        <select class="sort-select" id="dirSortSelect" aria-label="Sort students">
          <option value="name" ${ui.dirSort === 'name' ? 'selected' : ''}>Name A–Z</option>
          <option value="connections" ${ui.dirSort === 'connections' ? 'selected' : ''}>Most Connected</option>
        </select>
      </div>

      ${
        students.length
          ? `<div class="cards-grid">${students.map(renderStudentCard).join('')}</div>`
          : renderEmptyState(
              '🎓',
              state.students.length ? 'No students match this filter' : 'No students listed yet',
              state.students.length ? 'Try selecting "All" or clearing your search query.' : 'Update your profile to introduce yourself to the community.',
              state.students.length ? '' : 'Edit Profile',
              state.students.length ? '' : 'edit-profile'
            )
      }
    `;
  }

  function renderProfile(state, ui) {
    const user = state.currentUser;
    const savedPosts = state.posts.filter((p) => p.bookmarked);
    const myPosts = state.posts.filter((p) => p.authorId === 'me' || p.authorId === user.id);
    const goingEvents = state.events.filter((e) => e.rsvped);
    const myClubs = state.clubs.filter((c) => c.joined);
    const myStudy = state.studyGroups.filter((g) => g.joined);
    const myListings = state.marketplace.filter((i) => i.sellerId === 'me' || i.sellerId === user.id);

    const tabs = [
      { id: 'saved', label: `Saved (${savedPosts.length})` },
      { id: 'posts', label: `My Posts (${myPosts.length})` },
      { id: 'events', label: `Going (${goingEvents.length})` },
      { id: 'clubs', label: `Clubs (${myClubs.length})` },
      { id: 'study', label: `Study (${myStudy.length})` },
      { id: 'listings', label: `Listings (${myListings.length})` },
    ];

    let tabContent = '';
    switch (ui.profileTab) {
      case 'posts':
        tabContent = myPosts.length
          ? `<div class="feed-list">${myPosts.map((p) => renderPostCard(p, state, ui)).join('')}</div>`
          : renderEmptyState('✍️', 'No posts yet', 'Share a question, update, or study tip with the community.', 'Create a Post', 'new-post');
        break;
      case 'events':
        tabContent = goingEvents.length
          ? `<div class="cards-grid-wide">${goingEvents.map(renderEventCard).join('')}</div>`
          : renderEmptyState('📅', 'No RSVPs yet', 'Explore upcoming workshops and campus socials.', 'Browse Events', 'go-events');
        break;
      case 'clubs':
        tabContent = myClubs.length
          ? `<div class="cards-grid">${myClubs.map(renderClubCard).join('')}</div>`
          : renderEmptyState('🤝', 'No clubs joined yet', 'Discover student organizations that match your interests.', 'Browse Clubs', 'go-clubs');
        break;
      case 'study':
        tabContent = myStudy.length
          ? `<div class="cards-grid">${myStudy.map(renderStudyCard).join('')}</div>`
          : renderEmptyState('📖', 'Not in a study group yet', 'Join a study pod for one of your courses.', 'Browse Study Groups', 'go-study');
        break;
      case 'listings':
        tabContent = myListings.length
          ? `<div class="cards-grid">${myListings.map((i) => renderMarketCard(i, state)).join('')}</div>`
          : renderEmptyState('🏷️', 'No active listings', 'List textbooks, electronics, or tutoring sessions.', 'List Item', 'new-listing');
        break;
      case 'saved':
      default:
        tabContent = savedPosts.length
          ? `<div class="feed-list">${savedPosts.map((p) => renderPostCard(p, state, ui)).join('')}</div>`
          : renderEmptyState('🔖', 'Nothing saved yet', 'Bookmark useful posts, study tips, or announcements to find them later.', 'Explore Feed', 'go-feed');
        break;
    }

    const interestsHtml = (user.interests || [])
      .map((tag) => `<span class="badge badge-blue">#${escapeHtml(tag)}</span>`)
      .join('');

    return `
      <section class="profile-hero" aria-label="Your profile">
        <div class="profile-cover"></div>
        <div class="profile-hero-body">
          <div class="profile-avatar-row">
            ${renderAvatar(user, 'avatar-xl')}
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm" data-action="edit-profile">Edit Profile</button>
              <button type="button" class="btn btn-danger btn-sm" data-action="confirm-reset">Clear All Data</button>
            </div>
          </div>
          <h1 class="profile-name">${escapeHtml(user.name)}</h1>
          <div class="profile-handle">${escapeHtml([user.handle, user.major, user.year, user.dorm].filter(Boolean).join(' · '))}</div>
          <p class="profile-bio">${escapeHtml(user.bio || 'Add a short bio to let classmates know what you are studying or building.')}</p>
          ${interestsHtml ? `<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;">${interestsHtml}</div>` : ''}
          <div class="profile-stats-row">
            <div class="profile-stat"><strong>${user.connections}</strong><span>Connections</span></div>
            <div class="profile-stat"><strong>${myClubs.length}</strong><span>Clubs</span></div>
            <div class="profile-stat"><strong>${goingEvents.length}</strong><span>Events RSVP'd</span></div>
            <div class="profile-stat"><strong>${savedPosts.length}</strong><span>Saved Posts</span></div>
          </div>
        </div>
      </section>

      <div class="tabs" role="tablist" aria-label="Profile sections">
        ${tabs
          .map(
            (t) =>
              `<button type="button" class="tab-btn ${ui.profileTab === t.id ? 'active' : ''}" data-action="set-profile-tab" data-value="${t.id}" role="tab" aria-selected="${ui.profileTab === t.id ? 'true' : 'false'}">${escapeHtml(t.label)}</button>`
          )
          .join('')}
      </div>

      ${tabContent}
    `;
  }

  function renderRightRail(state, ui) {
    const pinned = state.posts.find((p) => p.pinned) || state.posts[0];
    const upcomingEvents = state.events
      .slice()
      .sort((a, b) => String(a.date).localeCompare(String(b.date)))
      .slice(0, 3);

    const tagCounts = new Map();
    state.posts.forEach((p) => {
      (p.tags || []).forEach((t) => {
        tagCounts.set(t, (tagCounts.get(t) || 0) + 1);
      });
    });
    const trendingTags = Array.from(tagCounts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 10)
      .map(([tag]) => tag);

    const featuredHtml = pinned
      ? `
        <div class="widget-card featured-announcement">
          <span class="featured-badge">Campus Spotlight</span>
          <h3>${escapeHtml(pinned.title)}</h3>
          <p>${escapeHtml((pinned.body || '').slice(0, 105))}${pinned.body && pinned.body.length > 105 ? '…' : ''}</p>
          <button type="button" class="featured-cta" data-action="jump-post" data-id="${escapeHtml(pinned.id)}">Read post →</button>
        </div>
      `
      : '';

    const eventsHtml = upcomingEvents
      .map((ev) => {
        const parts = formatEventDateParts(ev.date);
        return `
          <button type="button" class="mini-event-item" data-action="event-detail" data-id="${escapeHtml(ev.id)}" style="width:100%;text-align:left;">
            <span class="mini-date-badge">
              <span class="month">${escapeHtml(parts.month)}</span>
              <span class="day">${escapeHtml(parts.day)}</span>
            </span>
            <span class="mini-event-info">
              <span class="mini-event-title" style="display:block;">${escapeHtml(ev.title)}</span>
              <span class="mini-event-sub" style="display:block;">${escapeHtml(ev.location)} · ${ev.attendees} going</span>
            </span>
          </button>
        `;
      })
      .join('');

    const tagsHtml = trendingTags
      .map(
        (tag) =>
          `<button type="button" class="tag-chip ${ui.feedTag === tag ? 'active' : ''}" data-action="filter-tag" data-tag="${escapeHtml(tag)}">#${escapeHtml(tag)}</button>`
      )
      .join('');

    return `
      <div class="right-rail-stack">
        ${featuredHtml}

        <div class="widget-card">
          <div class="widget-header">
            <h2 class="widget-title">Campus Pulse</h2>
          </div>
          <div class="pulse-grid">
            <div class="pulse-stat">
              <span class="pulse-num">${state.posts.length}</span>
              <span class="pulse-label">Posts</span>
            </div>
            <div class="pulse-stat">
              <span class="pulse-num">${state.events.length}</span>
              <span class="pulse-label">Events</span>
            </div>
            <div class="pulse-stat">
              <span class="pulse-num">${state.clubs.length}</span>
              <span class="pulse-label">Clubs</span>
            </div>
          </div>
        </div>

        <div class="widget-card">
          <div class="widget-header">
            <h2 class="widget-title">Upcoming Events</h2>
            <button type="button" class="text-link-btn" data-nav="events">See all</button>
          </div>
          <div class="mini-event-list">${eventsHtml || '<span class="field-hint">No upcoming events yet</span>'}</div>
        </div>

        <div class="widget-card">
          <div class="widget-header">
            <h2 class="widget-title">Trending Tags</h2>
            ${ui.feedTag ? `<button type="button" class="text-link-btn" data-action="clear-feed-filters">Clear</button>` : ''}
          </div>
          <div class="tag-cloud">${tagsHtml || '<span class="field-hint">No tags yet</span>'}</div>
        </div>
      </div>
    `;
  }

  function renderMyClubsSidebar(state) {
    const joined = state.clubs.filter((c) => c.joined);
    if (!joined.length) {
      return `<p class="field-hint" style="padding:0 10px;">No clubs joined yet.</p>`;
    }
    return joined
      .slice(0, 6)
      .map(
        (c) => `
          <button type="button" class="my-club-chip" data-action="club-detail" data-id="${escapeHtml(c.id)}">
            <span class="my-club-dot" style="background:${escapeHtml(c.color)}" aria-hidden="true">${escapeHtml(c.icon)}</span>
            <span class="my-club-name">${escapeHtml(c.name)}</span>
          </button>
        `
      )
      .join('');
  }

  function renderNotifications(state) {
    if (!state.notifications.length) {
      return `<div style="padding:20px;text-align:center;" class="field-hint">You're all caught up!</div>`;
    }
    return state.notifications
      .map(
        (n) => `
          <button type="button" class="notif-item ${n.read ? '' : 'unread'}" data-action="read-notif" data-id="${escapeHtml(n.id)}" data-target="${escapeHtml(n.targetView || 'feed')}">
            <span class="notif-dot" aria-hidden="true"></span>
            <span>
              <span class="notif-text" style="display:block;">${escapeHtml(n.text)}</span>
              <span class="notif-time" style="display:block;">${escapeHtml(timeAgo(n.createdAt))}</span>
            </span>
          </button>
        `
      )
      .join('');
  }

  function renderSearchResults(query, state) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return '';

    const groups = [
      {
        label: 'Posts & Q&A',
        items: state.posts
          .filter((p) => [p.title, p.body, p.category, ...(p.tags || [])].join(' ').toLowerCase().includes(q))
          .slice(0, 3)
          .map((p) => ({ view: 'feed', title: p.title, sub: p.category + ' · ' + p.likes + ' likes', icon: '💬' })),
      },
      {
        label: 'Events',
        items: state.events
          .filter((e) => [e.title, e.location, e.category, e.host].join(' ').toLowerCase().includes(q))
          .slice(0, 3)
          .map((e) => ({ view: 'events', title: e.title, sub: e.location + ' · ' + e.date, icon: e.art || '📅' })),
      },
      {
        label: 'Clubs',
        items: state.clubs
          .filter((c) => [c.name, c.category, c.description, ...(c.tags || [])].join(' ').toLowerCase().includes(q))
          .slice(0, 3)
          .map((c) => ({ view: 'clubs', title: c.name, sub: c.members + ' members · ' + c.category, icon: c.icon || '🤝' })),
      },
      {
        label: 'Study Groups',
        items: state.studyGroups
          .filter((g) => [g.course, g.title, g.topic].join(' ').toLowerCase().includes(q))
          .slice(0, 2)
          .map((g) => ({ view: 'study', title: g.course + ' · ' + g.title, sub: g.schedule, icon: '📚' })),
      },
      {
        label: 'Marketplace',
        items: state.marketplace
          .filter((m) => [m.title, m.category, m.description].join(' ').toLowerCase().includes(q))
          .slice(0, 2)
          .map((m) => ({ view: 'marketplace', title: m.title, sub: formatPrice(m.price) + ' · ' + m.condition, icon: m.emoji || '🛍️' })),
      },
      {
        label: 'Students',
        items: state.students
          .filter((s) => [s.name, s.major, s.handle, ...(s.interests || [])].join(' ').toLowerCase().includes(q))
          .slice(0, 2)
          .map((s) => ({ view: 'directory', title: s.name, sub: s.major + ' · ' + s.year, icon: '🎓' })),
      },
    ].filter((g) => g.items.length > 0);

    if (!groups.length) {
      return `<div style="padding:18px;text-align:center;" class="field-hint">No results for "${escapeHtml(query)}"</div>`;
    }

    return groups
      .map(
        (g) => `
          <div class="search-group-label">${escapeHtml(g.label)}</div>
          ${g.items
            .map(
              (item) => `
                <button type="button" class="search-result-item" role="option" data-action="search-jump" data-view="${escapeHtml(item.view)}">
                  <span aria-hidden="true">${escapeHtml(item.icon)}</span>
                  <span class="search-result-meta">
                    <span class="search-result-title">${escapeHtml(item.title)}</span>
                    <span class="search-result-sub">${escapeHtml(item.sub)}</span>
                  </span>
                </button>
              `
            )
            .join('')}
        `
      )
      .join('');
  }

  // Modal Forms & Details
  function renderNewPostModal(preset) {
    const defaultCategory = preset === 'Q&A' ? 'Q&A' : preset === 'Study Tips' ? 'Study Tips' : 'Discussion';
    const showPoll = preset === 'Poll';
    return `
      <form class="form-stack" data-form="new-post">
        <div class="form-row">
          <div class="field">
            <label for="postCategory">Category</label>
            <select id="postCategory" name="category">
              ${['Discussion', 'Q&A', 'Study Tips', 'Showcase', 'Campus Life', 'Announcement']
                .map((c) => `<option value="${c}" ${c === defaultCategory ? 'selected' : ''}>${c}</option>`)
                .join('')}
            </select>
          </div>
          <div class="field">
            <label for="postTags">Tags</label>
            <input id="postTags" name="tags" type="text" placeholder="cs201, finals, campus">
          </div>
        </div>
        <div class="field">
          <label for="postTitle">Title</label>
          <input id="postTitle" name="title" type="text" maxlength="120" required placeholder="${defaultCategory === 'Q&A' ? 'What do you need help with?' : 'Give your post a clear headline'}">
        </div>
        <div class="field">
          <label for="postBody">Details</label>
          <textarea id="postBody" name="body" required maxlength="1500" placeholder="Share context, links, or tips for fellow students..."></textarea>
        </div>
        <label class="checkbox-row">
          <input type="checkbox" id="togglePollCheckbox" ${showPoll ? 'checked' : ''}>
          <span>Attach a quick poll (optional)</span>
        </label>
        <div class="poll-builder" id="pollBuilderBox" ${showPoll ? '' : 'hidden'}>
          <input type="text" name="pollOption1" placeholder="Option 1" maxlength="80">
          <input type="text" name="pollOption2" placeholder="Option 2" maxlength="80">
          <input type="text" name="pollOption3" placeholder="Option 3 (optional)" maxlength="80">
          <input type="text" name="pollOption4" placeholder="Option 4 (optional)" maxlength="80">
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">Publish Post</button>
        </div>
      </form>
    `;
  }

  function renderNewEventModal() {
    const defaultDate = CC.data.daysFromNowISO(4);
    return `
      <form class="form-stack" data-form="new-event">
        <div class="field">
          <label for="eventTitle">Event Title</label>
          <input id="eventTitle" name="title" type="text" required maxlength="100" placeholder="e.g., Late-Night LeetCode & Pizza">
        </div>
        <div class="form-row">
          <div class="field">
            <label for="eventCategory">Category</label>
            <select id="eventCategory" name="category">
              <option>Social</option>
              <option>Tech</option>
              <option>Workshop</option>
              <option>Sports</option>
              <option>Cultural</option>
              <option>Career</option>
            </select>
          </div>
          <div class="field">
            <label for="eventDate">Date</label>
            <input id="eventDate" name="date" type="date" required value="${escapeHtml(defaultDate)}">
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="eventTime">Time</label>
            <input id="eventTime" name="time" type="text" required value="5:30 PM – 7:30 PM" placeholder="5:30 PM – 7:30 PM">
          </div>
          <div class="field">
            <label for="eventLocation">Location</label>
            <input id="eventLocation" name="location" type="text" required placeholder="Innovation Hub 204">
          </div>
        </div>
        <div class="field">
          <label for="eventHost">Host / Organization</label>
          <input id="eventHost" name="host" type="text" placeholder="Your club or name">
        </div>
        <div class="field">
          <label for="eventDesc">Description</label>
          <textarea id="eventDesc" name="description" required maxlength="800" placeholder="What should students expect? Free food, skill level, what to bring..."></textarea>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">Create Event</button>
        </div>
      </form>
    `;
  }

  function renderNewStudyModal() {
    return `
      <form class="form-stack" data-form="new-study">
        <div class="form-row">
          <div class="field">
            <label for="sgCourse">Course Code</label>
            <input id="sgCourse" name="course" type="text" required maxlength="16" placeholder="e.g., CS 305">
          </div>
          <div class="field">
            <label for="sgMax">Max Members</label>
            <input id="sgMax" name="maxMembers" type="number" min="2" max="30" value="8" required>
          </div>
        </div>
        <div class="field">
          <label for="sgTitle">Group Title</label>
          <input id="sgTitle" name="title" type="text" required maxlength="100" placeholder="e.g., Operating Systems Midterm Review">
        </div>
        <div class="field">
          <label for="sgTopic">Focus / Plan</label>
          <textarea id="sgTopic" name="topic" required maxlength="400" placeholder="What topics, problem sets, or review strategies will you cover?"></textarea>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="sgSchedule">Schedule</label>
            <input id="sgSchedule" name="schedule" type="text" required placeholder="Wednesdays · 6:00 PM">
          </div>
          <div class="field">
            <label for="sgLocation">Location</label>
            <input id="sgLocation" name="location" type="text" required placeholder="Library, Room 214">
          </div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">Create Study Group</button>
        </div>
      </form>
    `;
  }

  function renderNewListingModal() {
    return `
      <form class="form-stack" data-form="new-listing">
        <div class="field">
          <label for="mktTitle">Item Title</label>
          <input id="mktTitle" name="title" type="text" required maxlength="100" placeholder="e.g., Calculus Early Transcendentals (9th Ed.)">
        </div>
        <div class="form-row">
          <div class="field">
            <label for="mktCategory">Category</label>
            <select id="mktCategory" name="category">
              <option>Textbooks</option>
              <option>Electronics</option>
              <option>Dorm</option>
              <option>Bikes</option>
              <option>Tutoring</option>
              <option>Free</option>
            </select>
          </div>
          <div class="field">
            <label for="mktPrice">Price ($)</label>
            <input id="mktPrice" name="price" type="number" min="0" step="1" value="0" required>
            <div class="field-hint">Enter 0 to list as Free.</div>
          </div>
        </div>
        <div class="field">
          <label for="mktCondition">Condition</label>
          <select id="mktCondition" name="condition">
            <option>Like New</option>
            <option>Good</option>
            <option>Fair</option>
            <option>Service</option>
          </select>
        </div>
        <div class="field">
          <label for="mktDesc">Description</label>
          <textarea id="mktDesc" name="description" required maxlength="600" placeholder="Include pickup spot, edition, accessories, or availability..."></textarea>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">Publish Listing</button>
        </div>
      </form>
    `;
  }

  function renderNewClubModal() {
    return `
      <form class="form-stack" data-form="new-club">
        <div class="form-row">
          <div class="field">
            <label for="clubName">Club Name</label>
            <input id="clubName" name="name" type="text" required maxlength="80" placeholder="e.g., Chess Society">
          </div>
          <div class="field">
            <label for="clubIcon">Emoji Icon</label>
            <input id="clubIcon" name="icon" type="text" maxlength="4" value="✨" placeholder="♟️">
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="clubCategory">Category</label>
            <select id="clubCategory" name="category">
              <option>Tech</option>
              <option>Arts</option>
              <option>Sports</option>
              <option>Academic</option>
              <option>Volunteering</option>
              <option>Cultural</option>
            </select>
          </div>
          <div class="field">
            <label for="clubTags">Tags</label>
            <input id="clubTags" name="tags" type="text" placeholder="chess, strategy, socials">
          </div>
        </div>
        <div class="field">
          <label for="clubSchedule">Meeting Schedule</label>
          <input id="clubSchedule" name="schedule" type="text" required placeholder="Fridays · 5:00 PM · Union 102">
        </div>
        <div class="field">
          <label for="clubDesc">Mission &amp; Activities</label>
          <textarea id="clubDesc" name="description" required maxlength="500" placeholder="Tell students what your club builds, hosts, or celebrates..."></textarea>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">Launch Club</button>
        </div>
      </form>
    `;
  }

  function renderEditProfileModal(user) {
    const swatches = AVATAR_GRADIENTS.map(
      (grad) =>
        `<button type="button" class="color-swatch ${user.avatarColor === grad ? 'selected' : ''}" data-action="pick-avatar-color" data-color="${escapeHtml(grad)}" style="background:${escapeHtml(grad)}" aria-label="Choose avatar color"></button>`
    ).join('');

    return `
      <form class="form-stack" data-form="edit-profile">
        <div class="field">
          <label>Avatar Accent</label>
          <div class="color-swatches">${swatches}</div>
          <input type="hidden" name="avatarColor" id="profileAvatarColor" value="${escapeHtml(user.avatarColor)}">
        </div>
        <div class="form-row">
          <div class="field">
            <label for="profName">Full Name</label>
            <input id="profName" name="name" type="text" required maxlength="60" value="${escapeHtml(user.name)}">
          </div>
          <div class="field">
            <label for="profMajor">Major</label>
            <input id="profMajor" name="major" type="text" maxlength="60" placeholder="e.g., Computer Science" value="${escapeHtml(user.major || '')}">
          </div>
        </div>
        <div class="form-row">
          <div class="field">
            <label for="profYear">Class Year</label>
            <input id="profYear" name="year" type="text" maxlength="40" placeholder="e.g., Sophomore · 2028" value="${escapeHtml(user.year || '')}">
          </div>
          <div class="field">
            <label for="profDorm">Dorm / Area</label>
            <input id="profDorm" name="dorm" type="text" maxlength="40" value="${escapeHtml(user.dorm || '')}">
          </div>
        </div>
        <div class="field">
          <label for="profBio">Bio</label>
          <textarea id="profBio" name="bio" maxlength="300">${escapeHtml(user.bio || '')}</textarea>
        </div>
        <div class="field">
          <label for="profInterests">Interests (comma-separated)</label>
          <input id="profInterests" name="interests" type="text" value="${escapeHtml((user.interests || []).join(', '))}">
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">Save Changes</button>
        </div>
      </form>
    `;
  }

  function renderEventDetailModal(ev) {
    const parts = formatEventDateParts(ev.date);
    return `
      <div>
        <div class="event-banner" style="background:${escapeHtml(ev.gradient)};border-radius:12px;margin-bottom:14px;">
          <div class="event-date-pill">
            <span class="month">${escapeHtml(parts.month)}</span>
            <span class="day">${escapeHtml(parts.day)}</span>
          </div>
          <span class="event-banner-badge">${escapeHtml(ev.category)}</span>
          <span class="event-banner-art" aria-hidden="true">${escapeHtml(ev.art || '🎉')}</span>
        </div>
        <h3 style="font-size:19px;font-weight:800;margin-bottom:6px;">${escapeHtml(ev.title)}</h3>
        <p style="color:var(--text-secondary);line-height:1.55;">${escapeHtml(ev.description)}</p>
        <div class="detail-meta-grid">
          <div class="detail-meta-box"><div class="detail-meta-label">When</div><div class="detail-meta-value">${escapeHtml(parts.weekday)} · ${escapeHtml(ev.time)}</div></div>
          <div class="detail-meta-box"><div class="detail-meta-label">Location</div><div class="detail-meta-value">${escapeHtml(ev.location)}</div></div>
          <div class="detail-meta-box"><div class="detail-meta-label">Host</div><div class="detail-meta-value">${escapeHtml(ev.host)}</div></div>
          <div class="detail-meta-box"><div class="detail-meta-label">Attendance</div><div class="detail-meta-value">${ev.attendees} students going</div></div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Close</button>
          <button type="button" class="btn ${ev.rsvped ? 'btn-success' : 'btn-primary'}" data-action="toggle-rsvp" data-id="${escapeHtml(ev.id)}" data-close-modal="true">
            ${ev.rsvped ? 'Going ✓ (Cancel RSVP)' : 'RSVP Now'}
          </button>
        </div>
      </div>
    `;
  }

  function renderClubDetailModal(club) {
    return `
      <div>
        <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
          <div class="club-icon-box" style="background:${escapeHtml(club.color)};width:58px;height:58px;font-size:28px;" aria-hidden="true">${escapeHtml(club.icon)}</div>
          <div>
            <h3 style="font-size:19px;font-weight:800;">${escapeHtml(club.name)}</h3>
            <span class="badge ${categoryBadgeClass(club.category)}">${escapeHtml(club.category)}</span>
          </div>
        </div>
        <p style="color:var(--text-secondary);line-height:1.55;">${escapeHtml(club.description)}</p>
        <div class="detail-meta-grid">
          <div class="detail-meta-box"><div class="detail-meta-label">Schedule</div><div class="detail-meta-value">${escapeHtml(club.schedule)}</div></div>
          <div class="detail-meta-box"><div class="detail-meta-label">Lead</div><div class="detail-meta-value">${escapeHtml(club.lead)}</div></div>
          <div class="detail-meta-box"><div class="detail-meta-label">Members</div><div class="detail-meta-value">${club.members} students</div></div>
          <div class="detail-meta-box"><div class="detail-meta-label">Tags</div><div class="detail-meta-value">${escapeHtml((club.tags || []).map((t) => '#' + t).join(' ') || 'General')}</div></div>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Close</button>
          <button type="button" class="btn ${club.joined ? 'btn-success' : 'btn-primary'}" data-action="toggle-club" data-id="${escapeHtml(club.id)}" data-close-modal="true">
            ${club.joined ? 'Joined ✓ (Leave Club)' : 'Join Club'}
          </button>
        </div>
      </div>
    `;
  }

  function renderStudentDetailModal(stu) {
    return `
      <div style="text-align:center;">
        ${renderAvatar(stu, 'avatar-xl')}
        <h3 style="font-size:20px;font-weight:800;margin-top:10px;">${escapeHtml(stu.name)}</h3>
        <div class="field-hint" style="font-size:13px;">${escapeHtml(stu.handle)} · ${escapeHtml(stu.major)} · ${escapeHtml(stu.year)}</div>
        <p style="color:var(--text-secondary);margin-top:12px;line-height:1.55;">${escapeHtml(stu.bio)}</p>
        <div class="detail-meta-grid" style="text-align:left;">
          <div class="detail-meta-box"><div class="detail-meta-label">Residence</div><div class="detail-meta-value">${escapeHtml(stu.dorm)}</div></div>
          <div class="detail-meta-box"><div class="detail-meta-label">Connections</div><div class="detail-meta-value">${stu.connections} students</div></div>
        </div>
        <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:8px;">
          ${(stu.interests || []).map((t) => `<span class="badge badge-blue">#${escapeHtml(t)}</span>`).join('')}
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Close</button>
          <button type="button" class="btn ${stu.connected ? 'btn-success' : 'btn-primary'}" data-action="toggle-connect" data-id="${escapeHtml(stu.id)}" data-close-modal="true">
            ${stu.connected ? 'Connected ✓' : 'Connect'}
          </button>
        </div>
      </div>
    `;
  }

  function renderMarketInquiryModal(item) {
    return `
      <form class="form-stack" data-form="market-inquiry" data-id="${escapeHtml(item.id)}">
        <div class="detail-meta-box">
          <div class="detail-meta-label">${escapeHtml(item.sellerName)} · ${escapeHtml(formatPrice(item.price))}</div>
          <div class="detail-meta-value">${escapeHtml(item.title)}</div>
        </div>
        <div class="field">
          <label for="inquiryMsg">Message to Seller</label>
          <textarea id="inquiryMsg" name="message" required maxlength="400">Hi ${escapeHtml((item.sellerName || '').split(' ')[0])}! Is "${escapeHtml(item.title)}" still available? I can meet on campus this week.</textarea>
        </div>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button>
          <button type="submit" class="btn btn-primary">Send Message</button>
        </div>
      </form>
    `;
  }

  function renderConfirmResetModal() {
    return `
      <div class="form-stack">
        <p style="color:var(--text-secondary);line-height:1.55;">
          This will clear all posts, events, clubs, study groups, marketplace listings, notifications, and profile details stored in your browser.
        </p>
        <div class="modal-actions">
          <button type="button" class="btn btn-secondary" data-action="close-modal">Cancel</button>
          <button type="button" class="btn btn-danger" data-action="execute-reset">Clear All Data</button>
        </div>
      </div>
    `;
  }

  CC.renderers = {
    renderFeed,
    renderEvents,
    renderClubs,
    renderStudyGroups,
    renderMarketplace,
    renderDirectory,
    renderProfile,
    renderRightRail,
    renderMyClubsSidebar,
    renderNotifications,
    renderSearchResults,
    renderNewPostModal,
    renderNewEventModal,
    renderNewStudyModal,
    renderNewListingModal,
    renderNewClubModal,
    renderEditProfileModal,
    renderEventDetailModal,
    renderClubDetailModal,
    renderStudentDetailModal,
    renderMarketInquiryModal,
    renderConfirmResetModal,
  };
})(window);
