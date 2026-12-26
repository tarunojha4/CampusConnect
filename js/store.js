(function (window) {
  'use strict';

  const CC = (window.CampusConnect = window.CampusConnect || {});
  const STORAGE_KEY = 'campusconnect_state_v2';
  const LEGACY_STORAGE_KEYS = ['campusconnect_state_v1'];

  let state = loadState();
  const listeners = new Set();

  function loadState() {
    try {
      LEGACY_STORAGE_KEYS.forEach((key) => localStorage.removeItem(key));
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return CC.data.createSeedState();
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object' || !parsed.currentUser || !Array.isArray(parsed.posts)) {
        return CC.data.createSeedState();
      }
      return parsed;
    } catch (e) {
      return CC.data.createSeedState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Storage may be unavailable or full
    }
  }

  function emit() {
    saveState();
    listeners.forEach((fn) => fn(state));
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    return state;
  }

  function getPersonById(id) {
    if (id === 'me' || id === state.currentUser.id) return state.currentUser;
    return state.students.find((s) => s.id === id) || {
      id: id || 'unknown',
      name: 'Campus Student',
      handle: '@student',
      major: 'Student',
      year: '',
      avatarColor: CC.utils.AVATAR_GRADIENTS[0],
    };
  }

  function pushNotification(text, targetView) {
    state.notifications.unshift({
      id: CC.utils.uid('n'),
      text,
      createdAt: Date.now(),
      read: false,
      targetView: targetView || 'feed',
    });
    if (state.notifications.length > 25) {
      state.notifications = state.notifications.slice(0, 25);
    }
  }

  // Posts
  function addPost({ title, body, category, tags, pollOptions }) {
    const cleanOptions = (pollOptions || [])
      .map((t) => String(t || '').trim())
      .filter(Boolean)
      .slice(0, 4);

    const post = {
      id: CC.utils.uid('post'),
      authorId: 'me',
      category: category || 'Discussion',
      title: String(title).trim(),
      body: String(body).trim(),
      tags: tags || [],
      pinned: false,
      createdAt: Date.now(),
      likes: 1,
      liked: true,
      bookmarked: false,
      poll: cleanOptions.length >= 2
        ? {
            options: cleanOptions.map((text, idx) => ({
              id: 'opt_' + idx + '_' + Date.now().toString(36),
              text,
              votes: 0,
            })),
            votedOptionId: null,
          }
        : null,
      comments: [],
    };
    state.posts.unshift(post);
    pushNotification(`Your post "${post.title}" is now live in the feed.`, 'feed');
    emit();
    return post;
  }

  function deletePost(postId) {
    state.posts = state.posts.filter((p) => p.id !== postId);
    emit();
  }

  function toggleLike(postId) {
    const post = state.posts.find((p) => p.id === postId);
    if (!post) return;
    post.liked = !post.liked;
    post.likes = Math.max(0, post.likes + (post.liked ? 1 : -1));
    emit();
  }

  function toggleBookmark(postId) {
    const post = state.posts.find((p) => p.id === postId);
    if (!post) return false;
    post.bookmarked = !post.bookmarked;
    emit();
    return post.bookmarked;
  }

  function votePoll(postId, optionId) {
    const post = state.posts.find((p) => p.id === postId);
    if (!post || !post.poll) return;
    const prevId = post.poll.votedOptionId;
    if (prevId === optionId) return;
    if (prevId) {
      const prev = post.poll.options.find((o) => o.id === prevId);
      if (prev) prev.votes = Math.max(0, prev.votes - 1);
    }
    const next = post.poll.options.find((o) => o.id === optionId);
    if (next) {
      next.votes += 1;
      post.poll.votedOptionId = optionId;
      emit();
    }
  }

  function addComment(postId, text) {
    const clean = String(text || '').trim();
    if (!clean) return;
    const post = state.posts.find((p) => p.id === postId);
    if (!post) return;
    post.comments.push({
      id: CC.utils.uid('c'),
      authorId: 'me',
      text: clean,
      createdAt: Date.now(),
    });
    emit();
  }

  // Events
  function toggleRsvp(eventId) {
    const ev = state.events.find((e) => e.id === eventId);
    if (!ev) return false;
    ev.rsvped = !ev.rsvped;
    ev.attendees = Math.max(0, ev.attendees + (ev.rsvped ? 1 : -1));
    if (ev.rsvped) {
      pushNotification(`You're going to "${ev.title}" (${ev.location}).`, 'events');
    }
    emit();
    return ev.rsvped;
  }

  function addEvent({ title, category, date, time, location, host, description }) {
    const gradients = {
      Tech: ['linear-gradient(135deg, #1d4ed8, #4f46e5)', '💻'],
      Workshop: ['linear-gradient(135deg, #7c3aed, #2563eb)', '🎨'],
      Social: ['linear-gradient(135deg, #d97706, #ea580c)', '🎉'],
      Sports: ['linear-gradient(135deg, #059669, #15803d)', '🏃'],
      Cultural: ['linear-gradient(135deg, #ea580c, #db2777)', '🎭'],
      Career: ['linear-gradient(135deg, #0d9488, #0284c7)', '💼'],
    };
    const [gradient, art] = gradients[category] || gradients.Social;
    const ev = {
      id: CC.utils.uid('evt'),
      title: String(title).trim(),
      category: category || 'Social',
      date: date || CC.data.daysFromNowISO(3),
      time: String(time || '5:00 PM').trim(),
      location: String(location || 'Student Union').trim(),
      host: String(host || state.currentUser.name).trim(),
      description: String(description || '').trim(),
      attendees: 1,
      rsvped: true,
      gradient,
      art,
    };
    state.events.unshift(ev);
    pushNotification(`Event created: "${ev.title}". You're automatically RSVP'd!`, 'events');
    emit();
    return ev;
  }

  // Clubs
  function toggleClub(clubId) {
    const club = state.clubs.find((c) => c.id === clubId);
    if (!club) return false;
    club.joined = !club.joined;
    club.members = Math.max(0, club.members + (club.joined ? 1 : -1));
    if (club.joined) {
      pushNotification(`Welcome to ${club.name}! Meetings: ${club.schedule}`, 'clubs');
    }
    emit();
    return club.joined;
  }

  function addClub({ name, category, description, schedule, tags, icon }) {
    const color = CC.utils.AVATAR_GRADIENTS[state.clubs.length % CC.utils.AVATAR_GRADIENTS.length];
    const club = {
      id: CC.utils.uid('club'),
      name: String(name).trim(),
      category: category || 'Tech',
      icon: icon || '✨',
      color,
      description: String(description).trim(),
      schedule: String(schedule || 'Schedule TBA').trim(),
      lead: state.currentUser.name,
      members: 1,
      joined: true,
      tags: tags || [],
    };
    state.clubs.unshift(club);
    pushNotification(`You founded "${club.name}"!`, 'clubs');
    emit();
    return club;
  }

  // Study Groups
  function toggleStudyGroup(groupId) {
    const sg = state.studyGroups.find((g) => g.id === groupId);
    if (!sg) return { ok: false, reason: 'missing' };
    if (!sg.joined && sg.members >= sg.maxMembers) {
      return { ok: false, reason: 'full' };
    }
    sg.joined = !sg.joined;
    sg.members = Math.max(0, sg.members + (sg.joined ? 1 : -1));
    if (sg.joined) {
      pushNotification(`Joined ${sg.course} study group (${sg.schedule}).`, 'study');
    }
    emit();
    return { ok: true, joined: sg.joined };
  }

  function addStudyGroup({ course, title, topic, schedule, location, maxMembers }) {
    const sg = {
      id: CC.utils.uid('sg'),
      course: String(course).trim().toUpperCase(),
      title: String(title).trim(),
      topic: String(topic || '').trim(),
      schedule: String(schedule || 'Weekly · TBA').trim(),
      location: String(location || 'Location TBA').trim(),
      host: state.currentUser.name,
      members: 1,
      maxMembers: Math.max(2, Math.min(30, Number(maxMembers) || 8)),
      joined: true,
    };
    state.studyGroups.unshift(sg);
    pushNotification(`Created ${sg.course} study group: ${sg.title}.`, 'study');
    emit();
    return sg;
  }

  // Marketplace
  function addListing({ title, category, price, condition, description }) {
    const visuals = {
      Textbooks: ['📘', 'linear-gradient(135deg, #dbeafe, #e0e7ff)'],
      Electronics: ['🎧', 'linear-gradient(135deg, #ede9fe, #fae8ff)'],
      Dorm: ['🛋️', 'linear-gradient(135deg, #fef3c7, #ffedd5)'],
      Bikes: ['🚲', 'linear-gradient(135deg, #d1fae5, #ccfbf1)'],
      Tutoring: ['📚', 'linear-gradient(135deg, #ffedd5, #fee2e2)'],
      Free: ['🎁', 'linear-gradient(135deg, #dcfce7, #d1fae5)'],
    };
    const [emoji, bg] = visuals[category] || visuals.Dorm;
    const item = {
      id: CC.utils.uid('mkt'),
      title: String(title).trim(),
      category: category || 'Dorm',
      price: Math.max(0, Number(price) || 0),
      condition: condition || 'Good',
      description: String(description || '').trim(),
      sellerId: 'me',
      sellerName: state.currentUser.name,
      createdAt: Date.now(),
      emoji,
      bg,
      sold: false,
      inquired: false,
    };
    state.marketplace.unshift(item);
    pushNotification(`Listed "${item.title}" in the Marketplace.`, 'marketplace');
    emit();
    return item;
  }

  function toggleListingSold(itemId) {
    const item = state.marketplace.find((i) => i.id === itemId);
    if (!item) return;
    item.sold = !item.sold;
    emit();
  }

  function deleteListing(itemId) {
    state.marketplace = state.marketplace.filter((i) => i.id !== itemId);
    emit();
  }

  function markListingInquired(itemId, message) {
    const item = state.marketplace.find((i) => i.id === itemId);
    if (!item) return;
    item.inquired = true;
    pushNotification(`Message sent to ${item.sellerName} about "${item.title}".`, 'marketplace');
    emit();
  }

  // Directory
  function toggleConnect(studentId) {
    const stu = state.students.find((s) => s.id === studentId);
    if (!stu) return false;
    stu.connected = !stu.connected;
    stu.connections = Math.max(0, stu.connections + (stu.connected ? 1 : -1));
    state.currentUser.connections = Math.max(0, state.currentUser.connections + (stu.connected ? 1 : -1));
    if (stu.connected) {
      pushNotification(`You connected with ${stu.name} (${stu.major}).`, 'directory');
    }
    emit();
    return stu.connected;
  }

  // Profile
  function updateProfile({ name, major, year, dorm, bio, interests, avatarColor }) {
    if (name !== undefined && String(name).trim()) {
      const cleanName = String(name).trim();
      state.currentUser.name = cleanName;
      const slug = cleanName.toLowerCase().replace(/[^a-z0-9]+/g, '');
      if (slug) state.currentUser.handle = '@' + slug;
    }
    if (major !== undefined) state.currentUser.major = String(major).trim();
    if (year !== undefined) state.currentUser.year = String(year).trim();
    if (dorm !== undefined) state.currentUser.dorm = String(dorm).trim();
    if (bio !== undefined) state.currentUser.bio = String(bio).trim();
    if (Array.isArray(interests)) state.currentUser.interests = interests;
    if (avatarColor) state.currentUser.avatarColor = avatarColor;
    emit();
  }

  // Notifications
  function markAllNotificationsRead() {
    state.notifications.forEach((n) => { n.read = true; });
    emit();
  }

  function markNotificationRead(id) {
    const n = state.notifications.find((item) => item.id === id);
    if (n && !n.read) {
      n.read = true;
      emit();
    }
  }

  function resetDemoData() {
    state = CC.data.createSeedState();
    emit();
  }

  CC.store = {
    getState,
    subscribe,
    getPersonById,
    addPost,
    deletePost,
    toggleLike,
    toggleBookmark,
    votePoll,
    addComment,
    toggleRsvp,
    addEvent,
    toggleClub,
    addClub,
    toggleStudyGroup,
    addStudyGroup,
    addListing,
    toggleListingSold,
    deleteListing,
    markListingInquired,
    toggleConnect,
    updateProfile,
    markAllNotificationsRead,
    markNotificationRead,
    resetDemoData,
  };
})(window);
