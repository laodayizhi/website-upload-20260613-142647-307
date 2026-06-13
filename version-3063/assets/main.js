(function () {
  function selectAll(selector, root) {
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function normalize(value) {
    return String(value || '').toLowerCase().trim();
  }

  function fillOptions(select, values) {
    if (!select) {
      return;
    }
    values.filter(Boolean).sort().forEach(function (value) {
      var option = document.createElement('option');
      option.value = value;
      option.textContent = value;
      select.appendChild(option);
    });
  }

  function setupMenu() {
    var toggle = document.querySelector('[data-menu-toggle]');
    var menu = document.querySelector('[data-nav-menu]');
    if (!toggle || !menu) {
      return;
    }
    toggle.addEventListener('click', function () {
      menu.classList.toggle('is-open');
    });
  }

  function setupHero() {
    var hero = document.querySelector('[data-hero]');
    if (!hero) {
      return;
    }
    var slides = selectAll('[data-hero-slide]', hero);
    var dots = selectAll('[data-hero-dot]', hero);
    var prev = hero.querySelector('[data-hero-prev]');
    var next = hero.querySelector('[data-hero-next]');
    var index = 0;
    var timer = null;

    function show(nextIndex) {
      if (!slides.length) {
        return;
      }
      index = (nextIndex + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === index);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === index);
      });
    }

    function start() {
      stop();
      timer = window.setInterval(function () {
        show(index + 1);
      }, 5000);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    if (prev) {
      prev.addEventListener('click', function () {
        show(index - 1);
        start();
      });
    }
    if (next) {
      next.addEventListener('click', function () {
        show(index + 1);
        start();
      });
    }
    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        show(Number(dot.getAttribute('data-hero-dot')) || 0);
        start();
      });
    });
    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    show(0);
    start();
  }

  function setupLocalFilters() {
    var list = document.querySelector('[data-filter-list]');
    if (!list) {
      return;
    }
    var cards = selectAll('.movie-card', list);
    var input = document.querySelector('[data-filter-input]');
    var year = document.querySelector('[data-filter-year]');
    var type = document.querySelector('[data-filter-type]');
    var reset = document.querySelector('[data-filter-reset]');
    var years = Array.from(new Set(cards.map(function (card) { return card.getAttribute('data-year'); })));
    var types = Array.from(new Set(cards.map(function (card) { return card.getAttribute('data-type'); })));
    fillOptions(year, years);
    fillOptions(type, types);

    function apply() {
      var q = normalize(input && input.value);
      var y = year && year.value;
      var t = type && type.value;
      cards.forEach(function (card) {
        var haystack = normalize([
          card.getAttribute('data-title'),
          card.getAttribute('data-region'),
          card.getAttribute('data-type'),
          card.getAttribute('data-genre'),
          card.getAttribute('data-tags'),
          card.getAttribute('data-category'),
          card.getAttribute('data-year')
        ].join(' '));
        var visible = (!q || haystack.indexOf(q) !== -1) && (!y || card.getAttribute('data-year') === y) && (!t || card.getAttribute('data-type') === t);
        card.classList.toggle('is-filtered-out', !visible);
      });
    }

    [input, year, type].forEach(function (control) {
      if (control) {
        control.addEventListener('input', apply);
        control.addEventListener('change', apply);
      }
    });
    if (reset) {
      reset.addEventListener('click', function () {
        if (input) {
          input.value = '';
        }
        if (year) {
          year.value = '';
        }
        if (type) {
          type.value = '';
        }
        apply();
      });
    }
    apply();
  }

  function escapeHtml(value) {
    return String(value || '').replace(/[&<>"']/g, function (char) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char];
    });
  }

  function setupSiteSearch() {
    var data = window.SITE_MOVIES;
    var results = document.querySelector('[data-site-search-results]');
    if (!Array.isArray(data) || !results) {
      return;
    }
    var input = document.querySelector('[data-site-search-input]');
    var year = document.querySelector('[data-site-search-year]');
    var type = document.querySelector('[data-site-search-type]');
    var reset = document.querySelector('[data-site-search-reset]');
    fillOptions(year, Array.from(new Set(data.map(function (item) { return item.year; }))));
    fillOptions(type, Array.from(new Set(data.map(function (item) { return item.type; }))));

    var params = new URLSearchParams(window.location.search);
    if (input && params.get('q')) {
      input.value = params.get('q');
    }

    function card(item) {
      return '<article class="movie-card">' +
        '<a class="movie-thumb" href="' + escapeHtml(item.url) + '">' +
        '<img src="' + escapeHtml(item.cover) + '" alt="' + escapeHtml(item.title) + '" loading="lazy">' +
        '<span class="duration">' + escapeHtml(item.duration) + '</span>' +
        '<span class="play-dot">▶</span>' +
        '</a>' +
        '<div class="movie-info">' +
        '<a class="movie-title" href="' + escapeHtml(item.url) + '">' + escapeHtml(item.title) + '</a>' +
        '<p>' + escapeHtml(item.one_line) + '</p>' +
        '<div class="movie-meta"><span>' + escapeHtml(item.year) + '</span><span>' + escapeHtml(item.region) + '</span><a href="' + escapeHtml(item.category_url) + '">' + escapeHtml(item.category_name) + '</a></div>' +
        '</div>' +
        '</article>';
    }

    function apply() {
      var q = normalize(input && input.value);
      var y = year && year.value;
      var t = type && type.value;
      var matched = data.filter(function (item) {
        var haystack = normalize([item.title, item.region, item.type, item.genre, item.tags, item.category_name, item.year].join(' '));
        return (!q || haystack.indexOf(q) !== -1) && (!y || item.year === y) && (!t || item.type === t);
      }).slice(0, 120);
      if (!matched.length) {
        results.innerHTML = '<div class="empty-state">没有找到匹配的影片</div>';
        return;
      }
      results.innerHTML = matched.map(card).join('');
    }

    [input, year, type].forEach(function (control) {
      if (control) {
        control.addEventListener('input', apply);
        control.addEventListener('change', apply);
      }
    });
    if (reset) {
      reset.addEventListener('click', function () {
        if (input) {
          input.value = '';
        }
        if (year) {
          year.value = '';
        }
        if (type) {
          type.value = '';
        }
        apply();
      });
    }
    apply();
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupMenu();
    setupHero();
    setupLocalFilters();
    setupSiteSearch();
  });
})();
