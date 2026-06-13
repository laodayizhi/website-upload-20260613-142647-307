(function () {
  var menuButton = document.querySelector('.js-menu-toggle');
  var mobileMenu = document.querySelector('.js-mobile-menu');

  if (menuButton && mobileMenu) {
    menuButton.addEventListener('click', function () {
      mobileMenu.classList.toggle('hidden');
    });
  }

  var hero = document.querySelector('.js-hero');

  if (hero) {
    var slides = Array.prototype.slice.call(hero.querySelectorAll('.hero-slide'));
    var dots = Array.prototype.slice.call(hero.querySelectorAll('.hero-dot'));
    var current = 0;

    function showSlide(index) {
      if (!slides.length) {
        return;
      }

      current = (index + slides.length) % slides.length;

      slides.forEach(function (slide, slideIndex) {
        slide.classList.toggle('active', slideIndex === current);
      });

      dots.forEach(function (dot, dotIndex) {
        dot.classList.toggle('active', dotIndex === current);
      });
    }

    dots.forEach(function (dot, index) {
      dot.addEventListener('click', function () {
        showSlide(index);
      });
    });

    var previous = hero.querySelector('.js-hero-prev');
    var next = hero.querySelector('.js-hero-next');

    if (previous) {
      previous.addEventListener('click', function () {
        showSlide(current - 1);
      });
    }

    if (next) {
      next.addEventListener('click', function () {
        showSlide(current + 1);
      });
    }

    showSlide(0);
    window.setInterval(function () {
      showSlide(current + 1);
    }, 5000);
  }

  var filterInput = document.querySelector('.js-filter-input');
  var filterScope = document.querySelector('.js-filter-scope');
  var noResult = document.querySelector('.js-no-result');

  if (filterInput && filterScope) {
    var items = Array.prototype.slice.call(filterScope.querySelectorAll('.movie-card, .rank-item'));

    filterInput.addEventListener('input', function () {
      var keyword = filterInput.value.trim().toLowerCase();
      var shown = 0;

      items.forEach(function (item) {
        var text = [
          item.getAttribute('data-title') || '',
          item.getAttribute('data-category') || '',
          item.getAttribute('data-tags') || '',
          item.getAttribute('data-year') || ''
        ].join(' ').toLowerCase();
        var matched = !keyword || text.indexOf(keyword) !== -1;

        item.classList.toggle('is-hidden', !matched);
        if (matched) {
          shown += 1;
        }
      });

      if (noResult) {
        noResult.classList.toggle('active', shown === 0);
      }
    });
  }

  var playerCard = document.querySelector('.js-player-card');

  if (playerCard) {
    var video = playerCard.querySelector('video');
    var button = playerCard.querySelector('.js-player-start');
    var errorBox = playerCard.querySelector('.js-player-error');
    var hlsInstance = null;
    var started = false;

    function showPlayerError(message) {
      if (errorBox) {
        errorBox.textContent = message;
        errorBox.classList.add('active');
      }
    }

    function startVideo() {
      if (!video) {
        return;
      }

      var stream = video.getAttribute('data-stream');

      if (!stream) {
        showPlayerError('视频暂时无法播放，请稍后重试。');
        return;
      }

      if (button) {
        button.classList.add('hidden-cover');
      }

      if (!started) {
        started = true;

        if (window.Hls && window.Hls.isSupported()) {
          hlsInstance = new window.Hls({
            enableWorker: true,
            lowLatencyMode: true
          });
          hlsInstance.loadSource(stream);
          hlsInstance.attachMedia(video);
          hlsInstance.on(window.Hls.Events.MANIFEST_PARSED, function () {
            video.play().catch(function () {});
          });
          hlsInstance.on(window.Hls.Events.ERROR, function (event, data) {
            if (!data || !data.fatal) {
              return;
            }

            if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
              hlsInstance.startLoad();
            } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
              hlsInstance.recoverMediaError();
            } else {
              showPlayerError('视频暂时无法播放，请稍后重试。');
              hlsInstance.destroy();
            }
          });
        } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
          video.src = stream;
          video.play().catch(function () {});
        } else {
          showPlayerError('视频暂时无法播放，请稍后重试。');
        }
      } else {
        video.play().catch(function () {});
      }
    }

    if (button) {
      button.addEventListener('click', startVideo);
    }

    video.addEventListener('click', function () {
      if (!started) {
        startVideo();
      }
    });

    window.addEventListener('beforeunload', function () {
      if (hlsInstance) {
        hlsInstance.destroy();
      }
    });
  }
})();
