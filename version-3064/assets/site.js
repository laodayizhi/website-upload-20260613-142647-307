(function () {
  function qs(selector, parent) {
    return (parent || document).querySelector(selector);
  }

  function qsa(selector, parent) {
    return Array.prototype.slice.call((parent || document).querySelectorAll(selector));
  }

  function setupMobileMenu() {
    var button = qs('[data-menu-button]');
    var menu = qs('[data-mobile-nav]');

    if (!button || !menu) {
      return;
    }

    button.addEventListener('click', function () {
      menu.classList.toggle('is-open');
    });
  }

  function setupHero() {
    var hero = qs('[data-hero]');

    if (!hero) {
      return;
    }

    var slides = qsa('[data-hero-slide]', hero);
    var dots = qsa('[data-hero-dot]', hero);
    var current = 0;
    var timer = null;

    function show(index) {
      current = (index + slides.length) % slides.length;
      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('is-active', slideIndex === current);
      });
      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('is-active', dotIndex === current);
      });
    }

    function start() {
      if (timer || slides.length <= 1) {
        return;
      }
      timer = window.setInterval(function () {
        show(current + 1);
      }, 5200);
    }

    function stop() {
      if (timer) {
        window.clearInterval(timer);
        timer = null;
      }
    }

    dots.forEach(function (dot) {
      dot.addEventListener('click', function () {
        stop();
        show(Number(dot.getAttribute('data-hero-dot')) || 0);
        start();
      });
    });

    hero.addEventListener('mouseenter', stop);
    hero.addEventListener('mouseleave', start);
    start();
  }

  function textOf(card) {
    return [
      card.getAttribute('data-title') || '',
      card.getAttribute('data-region') || '',
      card.getAttribute('data-type') || '',
      card.getAttribute('data-genre') || '',
      card.getAttribute('data-category') || '',
      card.textContent || ''
    ].join(' ').toLowerCase();
  }

  function setupFilters() {
    var panel = qs('[data-filter-panel]');

    if (!panel) {
      return;
    }

    var searchInput = qs('[data-search-input]', panel);
    var typeFilter = qs('[data-type-filter]', panel);
    var categoryFilter = qs('[data-category-filter]', panel);
    var countNode = qs('[data-filter-count]', panel);
    var cards = qsa('[data-card]');
    var emptyState = qs('[data-empty-state]');

    function applyFilter() {
      var query = searchInput ? searchInput.value.trim().toLowerCase() : '';
      var typeValue = typeFilter ? typeFilter.value : 'all';
      var categoryValue = categoryFilter ? categoryFilter.value : 'all';
      var visibleCount = 0;

      cards.forEach(function (card) {
        var matchesQuery = !query || textOf(card).indexOf(query) !== -1;
        var matchesType = typeValue === 'all' || (card.getAttribute('data-type') || '').indexOf(typeValue) !== -1;
        var matchesCategory = categoryValue === 'all' || card.getAttribute('data-category') === categoryValue;
        var visible = matchesQuery && matchesType && matchesCategory;

        card.style.display = visible ? '' : 'none';
        if (visible) {
          visibleCount += 1;
        }
      });

      if (countNode) {
        countNode.textContent = '当前显示 ' + visibleCount + ' 部影片';
      }

      if (emptyState) {
        emptyState.classList.toggle('is-visible', visibleCount === 0);
      }
    }

    [searchInput, typeFilter, categoryFilter].forEach(function (node) {
      if (node) {
        node.addEventListener('input', applyFilter);
        node.addEventListener('change', applyFilter);
      }
    });

    applyFilter();
  }

  function attachSource(video, source, statusNode) {
    if (!source) {
      if (statusNode) {
        statusNode.textContent = '当前影片暂无可用播放源';
      }
      return Promise.resolve(false);
    }

    if (video.getAttribute('data-loaded') === 'true') {
      return Promise.resolve(true);
    }

    video.setAttribute('data-loaded', 'true');

    if (video.canPlayType('application/vnd.apple.mpegurl')) {
      video.src = source;
      if (statusNode) {
        statusNode.textContent = '正在使用浏览器原生 HLS 播放';
      }
      return Promise.resolve(true);
    }

    if (window.Hls && window.Hls.isSupported()) {
      var hls = new window.Hls({
        enableWorker: true,
        lowLatencyMode: true,
        backBufferLength: 90
      });

      hls.loadSource(source);
      hls.attachMedia(video);

      if (statusNode) {
        statusNode.textContent = 'HLS 播放器已初始化';
      }

      return Promise.resolve(true);
    }

    video.src = source;
    if (statusNode) {
      statusNode.textContent = '已尝试直接加载播放源';
    }
    return Promise.resolve(true);
  }

  function setupPlayers() {
    qsa('[data-player]').forEach(function (player) {
      var video = qs('video[data-src]', player);
      var button = qs('[data-play-button]', player);
      var statusNode = qs('[data-player-status]', player);

      if (!video) {
        return;
      }

      function play() {
        var source = video.getAttribute('data-src');
        attachSource(video, source, statusNode).then(function () {
          if (button) {
            button.classList.add('is-hidden');
          }
          var playPromise = video.play();
          if (playPromise && typeof playPromise.catch === 'function') {
            playPromise.catch(function () {
              if (statusNode) {
                statusNode.textContent = '请再次点击播放器开始播放';
              }
            });
          }
        });
      }

      if (button) {
        button.addEventListener('click', play);
      }

      video.addEventListener('play', function () {
        if (video.getAttribute('data-loaded') !== 'true') {
          play();
        }
      }, { once: true });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    setupMobileMenu();
    setupHero();
    setupFilters();
    setupPlayers();
  });
})();
