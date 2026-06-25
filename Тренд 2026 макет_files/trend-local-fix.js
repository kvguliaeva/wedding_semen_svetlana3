(function () {
  var WEDDING_DATE = '14.08.2026';
  var MONTHS_RU = [
    'Январь',
    'Февраль',
    'Март',
    'Апрель',
    'Май',
    'Июнь',
    'Июль',
    'Август',
    'Сентябрь',
    'Октябрь',
    'Ноябрь',
    'Декабрь'
  ];
  var WEEKDAYS_RU = ['пн', 'вт', 'ср', 'чт', 'пт', 'сб', 'вс'];
  var timerHandle = null;

  function parseWeddingDate() {
    var parts = WEDDING_DATE.split('.').map(function (part) {
      return parseInt(part, 10);
    });
    return new Date(parts[2], parts[1] - 1, parts[0], 0, 0, 0);
  }

  function pad(value) {
    return String(value).padStart(2, '0');
  }

  function setText(selector, value) {
    document.querySelectorAll(selector).forEach(function (node) {
      node.textContent = value;
      if (node.hasAttribute('title')) node.setAttribute('title', value);
    });
  }

  function renderDigits(id, value) {
    var holder = document.getElementById(id);
    if (!holder) return;

    var digits = String(value).split('');
    var boxes = holder.querySelectorAll('.sm-timer-time_number');

    if (!boxes.length) {
      holder.textContent = digits.join('');
      return;
    }

    while (boxes.length < digits.length) {
      var clone = boxes[boxes.length - 1].cloneNode(true);
      holder.appendChild(clone);
      boxes = holder.querySelectorAll('.sm-timer-time_number');
    }

    boxes.forEach(function (box, index) {
      var span = box.querySelector('.sm-timer-time_number-span') || box;
      if (index < digits.length) {
        span.textContent = digits[index];
        box.style.display = '';
      } else {
        span.textContent = '';
        box.style.display = 'none';
      }
    });
  }

  function updateCountdown() {
    var target = parseWeddingDate();
    var diff = Math.max(0, Math.floor((target.getTime() - Date.now()) / 1000));
    var days = Math.floor(diff / 86400);
    var hours = Math.floor((diff % 86400) / 3600);
    var minutes = Math.floor((diff % 3600) / 60);
    var seconds = diff % 60;

    renderDigits('days', days);
    renderDigits('hours', pad(hours));
    renderDigits('minutes', pad(minutes));
    renderDigits('seconds', pad(seconds));

    timerHandle = window.setTimeout(updateCountdown, 1000);
  }

  function renderCalendar() {
    var date = parseWeddingDate();
    var day = date.getDate();
    var month = date.getMonth() + 1;
    var year = date.getFullYear();

    setText('[data-sm-day]', pad(day));
    setText('[data-sm-month]', pad(month));
    setText('[data-sm-year]', String(year).slice(-2));
    setText('[data-sm-tmonth]', MONTHS_RU[month - 1]);

    var calendar = document.querySelector('.js-calendar-body');
    if (!calendar) return;

    var firstDay = new Date(year, month - 1, 1).getDay();
    var prefix = firstDay === 0 ? 6 : firstDay - 1;
    var daysInMonth = new Date(year, month, 0).getDate();
    var dayClass = 'sm-calendar-day ' + (calendar.dataset.classDay || '');
    var weekClass = 'sm-calendar-day-week-title ' + (calendar.dataset.classNameDay || '');
    var activeClass = 'number-active sm-number-active ' + (calendar.dataset.weddingDayClass || '');
    var html = '';

    WEEKDAYS_RU.forEach(function (weekday, index) {
      html += '<span class="' + weekClass + (index > 4 ? ' sm-weekend' : '') + '">' + weekday + '</span>';
    });

    for (var i = 0; i < prefix; i += 1) {
      html += '<span class="' + dayClass + '"></span>';
    }

    for (var currentDay = 1; currentDay <= daysInMonth; currentDay += 1) {
      html += '<span class="' + dayClass + (currentDay === day ? ' ' + activeClass : '') + '">' + currentDay + '</span>';
    }

    calendar.innerHTML = html;
  }

  function setupAnimations() {
    document.documentElement.classList.add('animating');

    var animated = Array.from(document.querySelectorAll('.item-animation, .item-animation_new'));
    animated.forEach(function (node) {
      node.classList.remove('item-active');
    });

    function activateVisible() {
      document.querySelectorAll('[data-jsscroll], .sm-edit').forEach(function (section) {
        var rect = section.getBoundingClientRect();
        var visible = rect.top < window.innerHeight * 0.85 && rect.bottom > 0;
        if (!visible) return;
        section.classList.add('jsScroll__scrolled');
        section.querySelectorAll('.item-animation, .item-animation_new').forEach(function (node) {
          node.classList.add('item-active');
        });
      });
    }

    activateVisible();
    window.addEventListener('scroll', activateVisible, { passive: true });
    window.addEventListener('resize', activateVisible);
  }

  function setupWishesSlider() {
    var slider = document.querySelector('.sm-wishes__content-slider');
    if (!slider) return;

    var nav = document.getElementById('wishes-navigation');
    var prev = nav ? nav.querySelector('.sm-arrow-prev') : null;
    var next = nav ? nav.querySelector('.sm-arrow-next') : null;
    var current = document.getElementById('current-slide');
    var count = document.getElementById('count-slides');

    if (window.jQuery && window.jQuery.fn && window.jQuery.fn.slick) {
      try {
        var $slider = window.jQuery(slider);
        if ($slider.hasClass('slick-initialized')) $slider.slick('unslick');
      } catch (error) {}
    }

    slider.classList.remove('slick-initialized', 'slick-slider', 'slick-dotted');
    slider.querySelectorAll('.slick-cloned').forEach(function (node) {
      node.remove();
    });

    var wishTexts = [
      'Будем очень признательны, если Вы воздержитесь от криков «Горько». Ведь поцелуй - это знак выражения чувств, и он не может быть по заказу.',
      'Если хотите подарить нам ценный и нужный подарок, мы будем очень благодарны за вклад в бюджет нашей молодой семьи.'
    ];

    slider.innerHTML = wishTexts.map(function (text, index) {
      return '<div class="sm-wishes__content-item"><div class="sm-wishes__content-slide" data-sm-text="WISH_TEXT_ITEMS_' + index + '">' + text + '</div></div>';
    }).join('');

    var slides = Array.from(slider.querySelectorAll('.sm-wishes__content-item'));
    if (!slides.length) return;

    slides.forEach(function (slide) {
      slide.removeAttribute('aria-hidden');
      slide.removeAttribute('tabindex');
      slide.removeAttribute('role');
      slide.style.position = '';
      slide.style.left = '';
      slide.style.top = '';
      slide.style.width = '';
      slide.style.float = '';
    });

    if (prev) {
      prev.replaceWith(prev.cloneNode(true));
      prev = nav.querySelector('.sm-arrow-prev');
    }
    if (next) {
      next.replaceWith(next.cloneNode(true));
      next = nav.querySelector('.sm-arrow-next');
    }

    var active = 0;

    function render() {
      slides.forEach(function (slide, index) {
        slide.style.display = index === active ? 'block' : 'none';
      });
      if (current) current.textContent = String(active + 1);
      if (count) count.textContent = String(slides.length);
    }

    function go(step, event) {
      if (event) {
        event.preventDefault();
        event.stopPropagation();
      }
      active = (active + step + slides.length) % slides.length;
      render();
    }

    if (prev) prev.addEventListener('click', go.bind(null, -1));
    if (next) next.addEventListener('click', go.bind(null, 1));

    render();
  }
  function init() {
    renderCalendar();
    if (timerHandle) window.clearTimeout(timerHandle);
    updateCountdown();
    setupAnimations();
    setupWishesSlider();
    window.setTimeout(setupWishesSlider, 250);
    window.setTimeout(setupWishesSlider, 900);
    window.setTimeout(setupWishesSlider, 1600);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
