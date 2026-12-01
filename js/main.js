/* ==========================================================================
   Josh Mayo portfolio: behaviour only. Content lives in index.html.

   1. Theme toggle          4. Fade-in on scroll
   2. Mobile menu           5. Project write-ups (dialogs)
   3. Active nav link       6. Footer year
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;

  /* 1. Theme toggle --------------------------------------------------------
     Dark is the default. The inline script in <head> has already applied
     the visitor's saved choice, if any. Here we wire up the button and save
     the choice. */
  var themeBtn = document.querySelector('.theme-toggle');
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    if (themeBtn) {
      themeBtn.setAttribute('aria-label', 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' theme');
    }
    if (themeMeta) {
      themeMeta.setAttribute('content', theme === 'dark' ? '#10181f' : '#f6f8f9');
    }
  }

  applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

  if (themeBtn) {
    themeBtn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem('theme', next); } catch (e) { /* private mode: choice lasts for this visit */ }
      applyTheme(next);
    });
  }

  /* 2. Mobile menu --------------------------------------------------------- */
  var menuBtn = document.querySelector('.nav__toggle');
  var menu = document.getElementById('nav-menu');

  function setMenu(open) {
    if (!menuBtn || !menu) { return; }
    menu.classList.toggle('is-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  }

  if (menuBtn && menu) {
    menuBtn.addEventListener('click', function () {
      setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
    });

    // Close after choosing a link, on Escape, or when clicking elsewhere
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) { setMenu(false); }
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') {
        setMenu(false);
        menuBtn.focus();
      }
    });
    document.addEventListener('click', function (e) {
      if (!e.target.closest('.nav__primary')) { setMenu(false); }
    });
  }

  /* 3. Active nav link -----------------------------------------------------
     Marks the link for the section currently under the top third of the
     screen. The last section wins once the page is scrolled to the bottom. */
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav__menu a'));
  var sections = navLinks
    .map(function (link) { return document.getElementById(link.getAttribute('href').slice(1)); })
    .filter(Boolean);
  var ticking = false;

  function updateActiveLink() {
    ticking = false;
    var marker = window.innerHeight * 0.33;
    var current = sections[0];
    sections.forEach(function (section) {
      if (section.getBoundingClientRect().top <= marker) { current = section; }
    });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
      current = sections[sections.length - 1];
    }
    navLinks.forEach(function (link) {
      if (current && link.getAttribute('href') === '#' + current.id) {
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateActiveLink);
    }
  }

  if (sections.length) {
    window.addEventListener('scroll', requestUpdate, { passive: true });
    window.addEventListener('resize', requestUpdate);
    updateActiveLink();
  }

  /* 4. Fade-in on scroll ---------------------------------------------------
     Adds .is-visible once. The CSS only animates when the visitor has not
     asked for reduced motion. */
  var revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.05 });

    revealEls.forEach(function (el) { revealObserver.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* 5. Project write-ups ---------------------------------------------------
     Any link with data-writeup opens the <dialog> whose id matches its href.
     The address bar keeps the #writeup-... part so a write-up can be shared. */
  function openWriteup(id) {
    var dialog = document.getElementById(id);
    if (!dialog || typeof dialog.showModal !== 'function' || dialog.open) { return false; }
    dialog.showModal();
    dialog.scrollTop = 0;
    return true;
  }

  document.querySelectorAll('a[data-writeup]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      var id = link.getAttribute('href').slice(1);
      if (openWriteup(id)) {
        e.preventDefault();
        history.replaceState(null, '', '#' + id);
      }
    });
  });

  document.querySelectorAll('dialog.writeup').forEach(function (dialog) {
    var closeBtn = dialog.querySelector('[data-close]');
    if (closeBtn) {
      closeBtn.addEventListener('click', function () { dialog.close(); });
    }

    // Click on the dimmed area outside the panel closes it
    dialog.addEventListener('click', function (e) {
      if (e.target !== dialog) { return; }
      var box = dialog.getBoundingClientRect();
      var outside = e.clientX < box.left || e.clientX > box.right ||
                    e.clientY < box.top || e.clientY > box.bottom;
      if (outside) { dialog.close(); }
    });

    // Tidy the address bar when it closes (Escape is handled by the browser)
    dialog.addEventListener('close', function () {
      if (location.hash === '#' + dialog.id) {
        history.replaceState(null, '', location.pathname + location.search);
      }
    });
  });

  // Opened from a shared link such as /#writeup-splunk
  if (location.hash.indexOf('#writeup-') === 0) {
    var projects = document.getElementById('projects');
    if (openWriteup(location.hash.slice(1)) && projects) {
      projects.scrollIntoView();
    }
  }

  /* 6. Footer year --------------------------------------------------------- */
  var yearEl = document.querySelector('[data-year]');
  if (yearEl) { yearEl.textContent = String(new Date().getFullYear()); }
})();
