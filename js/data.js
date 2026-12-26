(function (window) {
  'use strict';

  const CC = (window.CampusConnect = window.CampusConnect || {});

  function daysFromNowISO(days) {
    const d = new Date();
    d.setDate(d.getDate() + days);
    return d.toISOString().slice(0, 10);
  }

  function createSeedState() {
    return {
      version: 2,
      currentUser: {
        id: 'me',
        name: 'Student',
        handle: '@student',
        major: '',
        year: '',
        dorm: '',
        bio: '',
        interests: [],
        avatarColor: 'linear-gradient(135deg, #2563eb, #4f46e5)',
        connections: 0,
      },
      students: [],
      posts: [],
      events: [],
      clubs: [],
      studyGroups: [],
      marketplace: [],
      notifications: [],
    };
  }

  CC.data = {
    createSeedState,
    daysFromNowISO,
  };
})(window);
