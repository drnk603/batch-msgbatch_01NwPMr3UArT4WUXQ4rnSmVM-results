(function() {
  var header = document.querySelector('.dr-header');
  if (!header) return;

  var toggle = header.querySelector('.dr-nav-toggle');
  var navList = header.querySelector('.dr-nav-list');
  if (!toggle || !navList) return;

  var mq = window.matchMedia('(min-width: 768px)');

  function setInitialState() {
    if (mq.matches) {
      navList.hidden = false;
      toggle.setAttribute('aria-expanded', 'false');
    } else {
      navList.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
    }
  }

  setInitialState();
  if (mq.addEventListener) {
    mq.addEventListener('change', setInitialState);
  } else if (mq.addListener) {
    mq.addListener(setInitialState);
  }

  toggle.addEventListener('click', function() {
    var expanded = toggle.getAttribute('aria-expanded') === 'true';
    var newState = !expanded;
    toggle.setAttribute('aria-expanded', String(newState));
    if (mq.matches) {
      navList.hidden = false;
    } else {
      navList.hidden = !newState;
    }
  });
})();
