(function () {
  function setupPlayer() {
    var video = document.getElementById('movie-player');
    var start = document.getElementById('player-start');
    if (!video) {
      return;
    }
    var source = video.getAttribute('data-hls');
    var ready = false;
    var hls = null;

    function init() {
      if (ready || !source) {
        return;
      }
      ready = true;
      if (window.Hls && window.Hls.isSupported()) {
        hls = new window.Hls({
          enableWorker: true,
          lowLatencyMode: true
        });
        hls.loadSource(source);
        hls.attachMedia(video);
        hls.on(window.Hls.Events.ERROR, function (event, data) {
          if (!data || !data.fatal) {
            return;
          }
          if (data.type === window.Hls.ErrorTypes.NETWORK_ERROR) {
            hls.startLoad();
          } else if (data.type === window.Hls.ErrorTypes.MEDIA_ERROR) {
            hls.recoverMediaError();
          } else {
            hls.destroy();
          }
        });
      } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
        video.src = source;
      }
    }

    function play() {
      init();
      if (start) {
        start.classList.add('is-hidden');
      }
      var attempt = video.play();
      if (attempt && typeof attempt.catch === 'function') {
        attempt.catch(function () {
          if (start) {
            start.classList.remove('is-hidden');
          }
        });
      }
    }

    if (start) {
      start.addEventListener('click', play);
    }
    video.addEventListener('click', function () {
      if (!ready || video.paused) {
        play();
      }
    });
    video.addEventListener('play', function () {
      if (start) {
        start.classList.add('is-hidden');
      }
    });
    video.addEventListener('pause', function () {
      if (start && video.currentTime === 0) {
        start.classList.remove('is-hidden');
      }
    });
    window.addEventListener('pagehide', function () {
      if (hls) {
        hls.destroy();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', setupPlayer);
})();
