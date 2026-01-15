(function () {
  'use strict';

  const CONFIG = {
    DEBOUNCE_DELAY: 200,
    THROTTLE_LIMIT: 100,
    HEADER_OFFSET: 80,
    FORM_SUBMIT_DELAY: 1500,
    NOTIFICATION_DURATION: 5000,
    SCROLL_THRESHOLD: 300,
    FAQ_MAX_HEIGHT: 500
  };

  const REGEX = {
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PHONE: /^[\d\s\+\-\(\)]{10,20}$/,
    NAME: /^[a-zA-ZÀ-ÿ\s\-']{2,50}$/
  };

  const debounce = function (func, wait) {
    let timeout;
    return function () {
      const context = this;
      const args = arguments;
      clearTimeout(timeout);
      timeout = setTimeout(function () {
        func.apply(context, args);
      }, wait);
    };
  };

  const throttle = function (func, limit) {
    let inThrottle;
    return function () {
      const context = this;
      const args = arguments;
      if (!inThrottle) {
        func.apply(context, args);
        inThrottle = true;
        setTimeout(function () {
          inThrottle = false;
        }, limit);
      }
    };
  };

  const createElement = function (tag, className, content) {
    const el = document.createElement(tag);
    if (className) el.className = className;
    if (content) el.innerHTML = content;
    return el;
  };

  const notify = function (message, type) {
    type = type || 'info';
    let container = document.querySelector('.c-notification-container');
    if (!container) {
      container = createElement('div', 'c-notification-container');
      container.style.cssText = 'position:fixed;top:20px;right:20px;z-index:9999;max-width:400px;';
      document.body.appendChild(container);
    }
    const notification = createElement('div', 'c-notification c-notification--' + type);
    notification.style.cssText = 'background:#fff;padding:1rem 1.5rem;margin-bottom:1rem;border-radius:8px;box-shadow:0 4px 12px rgba(0,0,0,0.15);border-left:4px solid;opacity:0;transform:translateX(100%);transition:all 0.3s;';
    if (type === 'success') notification.style.borderColor = '#10B981';
    else if (type === 'error') notification.style.borderColor = '#DC2626';
    else notification.style.borderColor = '#3B82F6';
    notification.textContent = message;
    container.appendChild(notification);
    setTimeout(function () {
      notification.style.opacity = '1';
      notification.style.transform = 'translateX(0)';
    }, 10);
    setTimeout(function () {
      notification.style.opacity = '0';
      notification.style.transform = 'translateX(100%)';
      setTimeout(function () {
        if (notification.parentNode) {
          notification.parentNode.removeChild(notification);
        }
      }, 300);
    }, CONFIG.NOTIFICATION_DURATION);
  };

  const initBurgerMenu = function () {
    const toggle = document.querySelector('.c-nav__toggle');
    const collapse = document.querySelector('.c-nav__collapse');
    const navLinks = document.querySelectorAll('.c-nav__link');
    const body = document.body;
    if (!toggle || !collapse) return;
    let isOpen = false;
    const closeMenu = function () {
      if (!isOpen) return;
      isOpen = false;
      collapse.classList.remove('is-open');
      toggle.classList.remove('is-open');
      toggle.setAttribute('aria-expanded', 'false');
      body.classList.remove('u-no-scroll');
    };
    const openMenu = function () {
      if (isOpen) return;
      isOpen = true;
      collapse.classList.add('is-open');
      toggle.classList.add('is-open');
      toggle.setAttribute('aria-expanded', 'true');
      body.classList.add('u-no-scroll');
    };
    const toggleMenu = function () {
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    };
    toggle.addEventListener('click', function (e) {
      e.preventDefault();
      toggleMenu();
    });
    for (let i = 0; i < navLinks.length; i++) {
      navLinks[i].addEventListener('click', function () {
        closeMenu();
      });
    }
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) {
        closeMenu();
      }
    });
    document.addEventListener('click', function (e) {
      if (isOpen && !toggle.contains(e.target) && !collapse.contains(e.target)) {
        closeMenu();
      }
    });
    window.addEventListener('resize', debounce(function () {
      if (window.innerWidth >= 1024 && isOpen) {
        closeMenu();
      }
    }, CONFIG.DEBOUNCE_DELAY));
  };

  const initSmoothScroll = function () {
    const links = document.querySelectorAll('a[href^="#"], a[href^="/#"]');
    for (let i = 0; i < links.length; i++) {
      links[i].addEventListener('click', function (e) {
        const href = this.getAttribute('href');
        let hash = '';
        if (href.indexOf('/#') === 0) {
          hash = href.substring(2);
        } else if (href.indexOf('#') === 0) {
          hash = href.substring(1);
        }
        if (!hash || hash === '#' || hash === '!') return;
        const currentPath = window.location.pathname;
        const isHome = currentPath === '/' || currentPath === '/index.html' || currentPath.match(//$/);
        const linkPath = href.indexOf('/#') === 0 ? '/' : currentPath;
        if (!isHome && linkPath === '/') return;
        e.preventDefault();
        const target = document.getElementById(hash);
        if (!target) return;
        const header = document.querySelector('.l-header');
        const offset = header ? header.offsetHeight : CONFIG.HEADER_OFFSET;
        const targetPos = target.getBoundingClientRect().top + window.pageYOffset - offset;
        window.scrollTo({
          top: targetPos,
          behavior: 'smooth'
        });
        if (history.pushState) {
          history.pushState(null, null, '#' + hash);
        }
      });
    }
    const hash = window.location.hash;
    if (hash && hash.length > 1) {
      setTimeout(function () {
        const target = document.getElementById(hash.substring(1));
        if (target) {
          const header = document.querySelector('.l-header');
          const offset = header ? header.offsetHeight : CONFIG.HEADER_OFFSET;
          const targetPos = target.getBoundingClientRect().top + window.pageYOffset - offset;
          window.scrollTo({
            top: targetPos,
            behavior: 'smooth'
          });
        }
      }, 100);
    }
  };

  const initScrollSpy = function () {
    const sections = document.querySelectorAll('section[id], div[id]');
    const navLinks = document.querySelectorAll('.c-nav__link');
    if (sections.length === 0 || navLinks.length === 0) return;
    const observerOptions = {
      root: null,
      rootMargin: '-100px 0px -66%',
      threshold: 0
    };
    const observerCallback = function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          for (let i = 0; i < navLinks.length; i++) {
            const link = navLinks[i];
            const href = link.getAttribute('href');
            if (href === '#' + id || href === '/#' + id) {
              for (let j = 0; j < navLinks.length; j++) {
                navLinks[j].classList.remove('is-active');
                navLinks[j].removeAttribute('aria-current');
              }
              link.classList.add('is-active');
              link.setAttribute('aria-current', 'page');
            }
          }
        }
      });
    };
    const observer = new IntersectionObserver(observerCallback, observerOptions);
    for (let i = 0; i < sections.length; i++) {
      observer.observe(sections[i]);
    }
  };

  const initScrollToTop = function () {
    let btn = document.querySelector('.c-scroll-to-top');
    if (!btn) {
      btn = createElement('button', 'c-scroll-to-top');
      btn.setAttribute('aria-label', 'Nach oben scrollen');
      btn.innerHTML = '↑';
      btn.style.cssText = 'position:fixed;bottom:30px;right:30px;width:50px;height:50px;background:var(--color-secondary);color:var(--color-primary-dark);border:none;border-radius:50%;cursor:pointer;font-size:24px;font-weight:bold;opacity:0;visibility:hidden;transition:all 0.3s;z-index:999;box-shadow:0 4px 12px rgba(0,0,0,0.2);';
      document.body.appendChild(btn);
    }
    const toggleVisibility = function () {
      if (window.pageYOffset > CONFIG.SCROLL_THRESHOLD) {
        btn.style.opacity = '1';
        btn.style.visibility = 'visible';
      } else {
        btn.style.opacity = '0';
        btn.style.visibility = 'hidden';
      }
    };
    btn.addEventListener('click', function () {
      window.scrollTo({
        top: 0,
        behavior: 'smooth'
      });
    });
    window.addEventListener('scroll', throttle(toggleVisibility, CONFIG.THROTTLE_LIMIT));
    toggleVisibility();
  };

  const initFAQ = function () {
    const questions = document.querySelectorAll('.c-faq-item__question');
    for (let i = 0; i < questions.length; i++) {
      questions[i].addEventListener('click', function () {
        const isExpanded = this.getAttribute('aria-expanded') === 'true';
        const answer = this.nextElementSibling;
        if (isExpanded) {
          this.setAttribute('aria-expanded', 'false');
          answer.style.maxHeight = '0';
        } else {
          this.setAttribute('aria-expanded', 'true');
          answer.style.maxHeight = CONFIG.FAQ_MAX_HEIGHT + 'px';
        }
      });
    }
  };

  const validateField = function (field) {
    const type = field.getAttribute('type') || field.tagName.toLowerCase();
    const value = field.value.trim();
    const fieldName = field.getAttribute('name') || field.getAttribute('id');
    const group = field.closest('.c-form__group');
    const errorEl = group ? group.querySelector('.c-form__error') : null;
    let error = '';
    if (field.hasAttribute('required') && !value) {
      error = 'Dieses Feld ist erforderlich.';
    } else if (value) {
      if (type === 'email' && !REGEX.EMAIL.test(value)) {
        error = 'Bitte geben Sie eine gültige E-Mail-Adresse ein.';
      } else if (type === 'tel' && !REGEX.PHONE.test(value)) {
        error = 'Bitte geben Sie eine gültige Telefonnummer ein (10-20 Zeichen).';
      } else if (fieldName === 'name' && !REGEX.NAME.test(value)) {
        error = 'Bitte geben Sie einen gültigen Namen ein (2-50 Zeichen).';
      } else if (field.tagName.toLowerCase() === 'textarea' && value.length < 10) {
        error = 'Bitte geben Sie mindestens 10 Zeichen ein.';
      }
    }
    if (type === 'checkbox' && field.hasAttribute('required') && !field.checked) {
      error = 'Bitte akzeptieren Sie die Datenschutzerklärung.';
    }
    if (group) {
      if (error) {
        group.classList.add('has-error');
        if (errorEl) errorEl.textContent = error;
      } else {
        group.classList.remove('has-error');
        if (errorEl) errorEl.textContent = '';
      }
    }
    return !error;
  };

  const initForms = function () {
    const forms = document.querySelectorAll('.c-form');
    for (let i = 0; i < forms.length; i++) {
      const form = forms[i];
      const submitBtn = form.querySelector('button[type="submit"]');
      const fields = form.querySelectorAll('input, textarea, select');
      for (let j = 0; j < fields.length; j++) {
        fields[j].addEventListener('blur', function () {
          validateField(this);
        });
        fields[j].addEventListener('input', function () {
          const group = this.closest('.c-form__group');
          if (group && group.classList.contains('has-error')) {
            validateField(this);
          }
        });
      }
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        let isValid = true;
        for (let k = 0; k < fields.length; k++) {
          if (!validateField(fields[k])) {
            isValid = false;
          }
        }
        if (!isValid) {
          notify('Bitte überprüfen Sie die Formularfelder.', 'error');
          return;
        }
        if (!submitBtn) return;
        const originalText = submitBtn.innerHTML;
        submitBtn.disabled = true;
        submitBtn.classList.add('is-disabled');
        submitBtn.innerHTML = '<span style="display:inline-block;width:16px;height:16px;border:2px solid currentColor;border-top-color:transparent;border-radius:50%;animation:spin 0.6s linear infinite;margin-right:8px;"></span>Wird gesendet...';
        const style = document.createElement('style');
        style.textContent = '@keyframes spin{to{transform:rotate(360deg)}}';
        if (!document.querySelector('style[data-spin]')) {
          style.setAttribute('data-spin', '');
          document.head.appendChild(style);
        }
        setTimeout(function () {
          notify('Ihre Nachricht wurde erfolgreich gesendet!', 'success');
          setTimeout(function () {
            window.location.href = 'thank_you.html';
          }, 800);
        }, CONFIG.FORM_SUBMIT_DELAY);
      });
    }
  };

  const initCountUp = function () {
    const stats = document.querySelectorAll('.c-stat-card__number');
    if (stats.length === 0) return;
    const animateCount = function (el) {
      const target = parseInt(el.textContent.replace(/[^0-9]/g, ''), 10);
      if (isNaN(target)) return;
      const duration = 2000;
      const increment = target / (duration / 16);
      let current = 0;
      const timer = setInterval(function () {
        current += increment;
        if (current >= target) {
          el.textContent = target.toLocaleString('de-DE');
          clearInterval(timer);
        } else {
          el.textContent = Math.floor(current).toLocaleString('de-DE');
        }
      }, 16);
    };
    const observerOptions = {
      root: null,
      rootMargin: '0px',
      threshold: 0.5
    };
    const observerCallback = function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          observer.unobserve(entry.target);
        }
      });
    };
    const observer = new IntersectionObserver(observerCallback, observerOptions);
    for (let i = 0; i < stats.length; i++) {
      observer.observe(stats[i]);
    }
  };

  const initImages = function () {
    const images = document.querySelectorAll('img');
    for (let i = 0; i < images.length; i++) {
      const img = images[i];
      if (!img.hasAttribute('loading')) {
        img.setAttribute('loading', 'lazy');
      }
      img.addEventListener('error', function () {
        this.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23e9ecef" width="400" height="300"/%3E%3Ctext fill="%236c757d" font-family="sans-serif" font-size="16" x="50%25" y="50%25" text-anchor="middle" dominant-baseline="middle"%3EBild nicht verfügbar%3C/text%3E%3C/svg%3E';
      });
    }
  };

  const init = function () {
    initBurgerMenu();
    initSmoothScroll();
    initScrollSpy();
    initScrollToTop();
    initFAQ();
    initForms();
    initCountUp();
    initImages();
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
