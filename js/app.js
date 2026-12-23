/* ============================================================
   ARTCHOI-AI — Main Application Controller
   Security & Engineering Principles:
   - Pure DOM API rendering (createElement + textContent only)
   - FLIP layout animation engine for #work filtering & search
   - Focus-trapped, keyboard-navigable Cinema Modal & Poster Lightbox
   - Runtime-assembled contact email (anti-harvesting)
   - All external links strictly rel="noopener noreferrer"
   ============================================================ */

(function () {
  'use strict';

  var DATA = window.ARTCHOI_DATA;
  var STAGE = window.ARTCHOI_STAGE;
  var MOTION = window.ARTCHOI_MOTION;
  if (!DATA || !MOTION) return;

  var docEl = document.documentElement;
  var stageAPI = null;

  /* Safe DOM builder helper */
  function el(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (key) {
        var val = attrs[key];
        if (val == null || val === false) return;
        if (key === 'className') {
          node.className = val;
        } else if (key === 'text') {
          node.textContent = val;
        } else if (key === 'style' && typeof val === 'object') {
          Object.keys(val).forEach(function (sk) {
            node.style[sk] = val[sk];
          });
        } else if (key.indexOf('on') === 0 && typeof val === 'function') {
          node.addEventListener(key.slice(2).toLowerCase(), val);
        } else {
          node.setAttribute(key, String(val));
        }
      });
    }
    if (children != null) {
      var list = Array.isArray(children) ? children : [children];
      list.forEach(function (child) {
        if (child == null || child === false) return;
        if (typeof child === 'string' || typeof child === 'number') {
          node.appendChild(document.createTextNode(String(child)));
        } else {
          node.appendChild(child);
        }
      });
    }
    return node;
  }

  function clearNode(node) {
    while (node.firstChild) {
      node.removeChild(node.firstChild);
    }
  }

  /* Toast utility */
  var toastTimer = null;
  function showToast(msg) {
    var toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(function () {
      toast.classList.remove('is-visible');
    }, 2800);
  }

  /* Access label helper */
  function accessLabel(access) {
    if (access === 'public') return '공개';
    if (access === 'pickle') return 'Pickle · 공개 준비';
    if (access === 'protected') return '도메인 보호됨';
    return '비공개 · 보호됨';
  }

  /* -------------------- THEME & MOTION TOGGLES -------------------- */
  function initControls() {
    var themeBtn = document.getElementById('themeToggle');
    var themeLabel = document.getElementById('themeLabel');
    var metaTheme = document.querySelector('meta[name="theme-color"]');

    function applyTheme(mode, persist) {
      var dark = mode === 'dark';
      docEl.dataset.theme = dark ? 'dark' : 'light';
      if (themeBtn) themeBtn.setAttribute('aria-checked', dark ? 'true' : 'false');
      if (themeLabel) themeLabel.textContent = dark ? 'DARK' : 'LIGHT';
      if (metaTheme) metaTheme.setAttribute('content', dark ? '#0A0A0C' : '#E9E7E1');
      if (stageAPI) stageAPI.setTheme(dark);
      if (persist) {
        try {
          localStorage.setItem('artchoi-theme', mode);
        } catch (_) {
          /* ignore */
        }
      }
    }

    applyTheme(docEl.dataset.theme === 'dark' ? 'dark' : 'light', false);
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var next = docEl.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next, true);
        showToast(next === 'dark' ? 'DARK STUDIO 모드로 전환했습니다.' : 'LIGHT PAPER 모드로 전환했습니다.');
      });
    }

    /* Motion Toggle */
    var motionBtn = document.getElementById('motionToggle');
    var motionLabel = document.getElementById('motionLabel');

    function applyMotion(reduced, persist) {
      if (reduced) {
        docEl.dataset.motion = 'reduced';
      } else {
        delete docEl.dataset.motion;
      }
      if (motionBtn) motionBtn.setAttribute('aria-checked', reduced ? 'false' : 'true');
      if (motionLabel) motionLabel.textContent = reduced ? 'CALM' : 'MOTION';
      if (persist) {
        try {
          localStorage.setItem('artchoi-motion', reduced ? 'reduced' : 'full');
        } catch (_) {
          /* ignore */
        }
      }
    }

    applyMotion(docEl.dataset.motion === 'reduced', false);
    if (motionBtn) {
      motionBtn.addEventListener('click', function () {
        var nextReduced = docEl.dataset.motion !== 'reduced';
        applyMotion(nextReduced, true);
        showToast(nextReduced ? '모션 효과를 최소화했습니다.' : '다이내믹 모션그래픽을 활성화했습니다.');
      });
    }

    /* Mobile Drawer */
    var menuBtn = document.getElementById('menuToggle');
    var drawer = document.getElementById('mobileDrawer');
    if (menuBtn && drawer) {
      function setDrawer(open) {
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        drawer.classList.toggle('is-open', open);
        drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
        document.body.classList.toggle('modal-open', open);
      }
      menuBtn.addEventListener('click', function () {
        setDrawer(!drawer.classList.contains('is-open'));
      });
      drawer.addEventListener('click', function (e) {
        if (e.target.closest('a')) setDrawer(false);
      });
    }
  }

  /* -------------------- HERO LIGHTING DECK -------------------- */
  function initHeroDeck() {
    var canvas = document.getElementById('heroCanvas');
    var heroEl = document.getElementById('hero');
    if (STAGE && canvas && heroEl) {
      stageAPI = STAGE.createCinemaStage(canvas, heroEl);
    }

    var modeWrap = document.getElementById('lightingModes');
    var descEl = document.getElementById('lightingDesc');
    var gridSlider = document.getElementById('gridSlider');
    var gridVal = document.getElementById('gridVal');
    var grainSlider = document.getElementById('grainSlider');
    var grainVal = document.getElementById('grainVal');

    if (modeWrap) {
      DATA.LIGHTING_MODES.forEach(function (m, idx) {
        var btn = el('button', {
          type: 'button',
          className: 'mode-btn' + (idx === 0 ? ' is-active' : ''),
          'data-mode': m.id,
          'data-reticle': 'LIGHT',
          'aria-pressed': idx === 0 ? 'true' : 'false',
          text: m.code,
          onClick: function () {
            Array.prototype.slice.call(modeWrap.querySelectorAll('.mode-btn')).forEach(function (b) {
              var act = b === btn;
              b.classList.toggle('is-active', act);
              b.setAttribute('aria-pressed', act ? 'true' : 'false');
            });
            if (descEl) descEl.textContent = m.desc;
            if (stageAPI) stageAPI.setMode(m.id);
          }
        });
        modeWrap.appendChild(btn);
      });
      if (descEl) descEl.textContent = DATA.LIGHTING_MODES[0].desc;
    }

    if (gridSlider) {
      gridSlider.addEventListener('input', function () {
        var v = parseInt(gridSlider.value, 10);
        if (gridVal) gridVal.textContent = v + '%';
        if (stageAPI) stageAPI.setGrid(v / 100);
      });
    }

    if (grainSlider) {
      grainSlider.addEventListener('input', function () {
        var v = parseInt(grainSlider.value, 10);
        if (grainVal) grainVal.textContent = v + '%';
        if (stageAPI) stageAPI.setGrain(v / 100);
      });
    }
  }

  /* -------------------- #WORK WITH FLIP ANIMATION -------------------- */
  var workState = { cat: 'all', query: '' };
  var workCardCache = {};
  var visibleWorkIds = [];

  function buildWorkCard(item) {
    var isPrivate = item.access !== 'public';
    var badge = el('span', {
      className: 'work-card__badge' + (isPrivate ? ' work-card__badge--private' : ''),
      text: accessLabel(item.access)
    });

    var media = el('div', { className: 'film-media work-card__media' }, [
      el('span', { className: 'work-card__num', text: item.num }),
      badge,
      el('img', {
        src: item.img,
        alt: item.alt || item.title + ' 대표 화면',
        decoding: 'async'
      })
    ]);

    var body = el('div', { className: 'work-card__body' }, [
      el('div', { className: 'work-card__meta' }, [
        el('span', { text: DATA.CATEGORY_LABELS[item.cat] || item.cat }),
        el('span', { text: item.year })
      ]),
      el('h3', { className: 'work-card__title', text: item.title }),
      el('p', { className: 'work-card__desc', text: item.desc }),
      el('div', { className: 'work-card__foot' }, [
        el('span', { text: item.kind === 'app' ? 'Pickle AI Studio' : '직접 제작한 웹사이트' }),
        el('span', { className: 'work-card__arrow', 'aria-hidden': 'true', text: '상세 보기 →' })
      ])
    ]);

    return el(
      'button',
      {
        type: 'button',
        className: 'work-card tilt-card',
        'data-work-id': item.id,
        'data-reticle': 'INSPECT',
        'aria-label': item.title + ' 상세 정보 열기',
        onClick: function () {
          openWorkModal(item.id);
        }
      },
      [media, body]
    );
  }

  function renderWorkSection() {
    var chipsWrap = document.getElementById('workChips');
    var grid = document.getElementById('workGrid');
    var searchInput = document.getElementById('workSearch');
    var clearBtn = document.getElementById('workSearchClear');
    var countEl = document.getElementById('workResultCount');
    if (!chipsWrap || !grid) return;

    /* Pre-create card nodes for smooth FLIP reuse */
    DATA.WORKS.forEach(function (w) {
      workCardCache[w.id] = buildWorkCard(w);
    });

    /* Build category filter chips */
    DATA.CATEGORIES.forEach(function (c) {
      var total =
        c.key === 'all'
          ? DATA.WORKS.length
          : DATA.WORKS.filter(function (w) {
              return w.cat === c.key;
            }).length;

      var chip = el(
        'button',
        {
          type: 'button',
          className: 'chip' + (c.key === 'all' ? ' is-active' : ''),
          'data-cat': c.key,
          'aria-pressed': c.key === 'all' ? 'true' : 'false',
          onClick: function () {
            setWorkCategory(c.key);
          }
        },
        [el('span', { text: c.label }), el('span', { className: 'chip__count', text: String(total) })]
      );
      chipsWrap.appendChild(chip);
    });

    function setWorkCategory(catKey) {
      workState.cat = catKey;
      Array.prototype.slice.call(chipsWrap.querySelectorAll('.chip')).forEach(function (btn) {
        var act = btn.getAttribute('data-cat') === catKey;
        btn.classList.toggle('is-active', act);
        btn.setAttribute('aria-pressed', act ? 'true' : 'false');
      });
      updateWorkGrid(true);
    }

    /* Footer category shortcuts */
    Array.prototype.slice.call(document.querySelectorAll('[data-jump-cat]')).forEach(function (btn) {
      btn.addEventListener('click', function () {
        var cat = btn.getAttribute('data-jump-cat');
        setWorkCategory(cat);
        var target = document.getElementById('work');
        if (target) target.scrollIntoView({ behavior: MOTION.isReducedMotion() ? 'auto' : 'smooth' });
      });
    });

    /* FLIP layout update */
    function updateWorkGrid(animateFlip) {
      var q = workState.query.trim().toLowerCase();
      var matched = DATA.WORKS.filter(function (w) {
        if (workState.cat !== 'all' && w.cat !== workState.cat) return false;
        if (!q) return true;
        var hay = (w.title + ' ' + w.desc + ' ' + (w.detail || '') + ' ' + (DATA.CATEGORY_LABELS[w.cat] || '')).toLowerCase();
        return hay.indexOf(q) !== -1;
      });

      visibleWorkIds = matched.map(function (w) {
        return w.id;
      });

      if (countEl) {
        countEl.textContent = 'SHOWING ' + String(matched.length).padStart(2, '0') + ' / ' + String(DATA.WORKS.length).padStart(2, '0');
      }

      /* 1. FIRST: measure existing rects before DOM mutation */
      var firstRects = {};
      var useFlip = animateFlip && !MOTION.isReducedMotion();
      if (useFlip) {
        Array.prototype.slice.call(grid.children).forEach(function (child) {
          var id = child.getAttribute('data-work-id');
          if (id) firstRects[id] = child.getBoundingClientRect();
        });
      }

      /* 2. DOM Update */
      clearNode(grid);
      if (!matched.length) {
        grid.appendChild(
          el('div', { className: 'work-empty' }, [
            el('p', { text: '조건에 맞는 작업물이 없습니다. 검색어나 카테고리를 초기화해 보세요.' }),
            el('button', {
              type: 'button',
              className: 'btn btn--solid btn--sm',
              text: '전체 15개 작업물 보기',
              onClick: function () {
                workState.query = '';
                if (searchInput) searchInput.value = '';
                if (clearBtn) clearBtn.classList.remove('is-visible');
                setWorkCategory('all');
              }
            })
          ])
        );
        return;
      }

      matched.forEach(function (item) {
        grid.appendChild(workCardCache[item.id]);
      });

      /* 3. LAST + INVERT + PLAY */
      if (useFlip) {
        matched.forEach(function (item, index) {
          var node = workCardCache[item.id];
          var first = firstRects[item.id];
          var last = node.getBoundingClientRect();
          if (first) {
            var dx = first.left - last.left;
            var dy = first.top - last.top;
            if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) {
              node.style.transition = 'none';
              node.style.transform = 'translate3d(' + dx + 'px,' + dy + 'px,0)';
              node.getBoundingClientRect();
              node.style.transition = 'transform 0.58s cubic-bezier(0.16, 1, 0.3, 1)';
              node.style.transform = '';
            }
          } else {
            node.style.transition = 'none';
            node.style.opacity = '0';
            node.style.transform = 'translate3d(0, 22px, 0) scale(0.97)';
            node.getBoundingClientRect();
            node.style.transition =
              'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1) ' +
              Math.min(index * 28, 200) +
              'ms, opacity 0.45s ease ' +
              Math.min(index * 28, 200) +
              'ms';
            node.style.opacity = '1';
            node.style.transform = '';
          }
        });
      }
    }

    if (searchInput) {
      var debounceTimer = null;
      searchInput.addEventListener('input', function () {
        workState.query = searchInput.value;
        if (clearBtn) clearBtn.classList.toggle('is-visible', workState.query.length > 0);
        if (debounceTimer) window.clearTimeout(debounceTimer);
        debounceTimer = window.setTimeout(function () {
          updateWorkGrid(true);
        }, 120);
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener('click', function () {
        searchInput.value = '';
        workState.query = '';
        clearBtn.classList.remove('is-visible');
        updateWorkGrid(true);
        searchInput.focus();
      });
    }

    updateWorkGrid(false);
    MOTION.bindTiltCards(grid);
  }

  /* -------------------- #AI SECTION (PICKLE + MUSE) -------------------- */
  function renderAISection() {
    var pickleGrid = document.getElementById('pickleGrid');
    var museGrid = document.getElementById('museGrid');

    if (pickleGrid) {
      DATA.PICKLE_APPS.forEach(function (app) {
        var tags = el(
          'div',
          { className: 'pickle-tags' },
          app.tags.map(function (t) {
            return el('span', { className: 'pickle-tag', text: t });
          })
        );

        var card = el(
          'button',
          {
            type: 'button',
            className: 'pickle-card tilt-card',
            'data-reticle': 'INSPECT',
            'aria-label': app.title + ' 상세 보기',
            onClick: function () {
              openWorkModal(app.id);
            }
          },
          [
            el('div', { className: 'film-media pickle-card__media' }, [
              el('img', { src: app.img, alt: app.title + ' 화면', decoding: 'async' })
            ]),
            el('div', { className: 'pickle-card__body' }, [
              el('span', { className: 'pickle-card__eyebrow', text: app.badge }),
              el('h3', { className: 'pickle-card__title', text: app.title }),
              el('p', { className: 'pickle-card__desc', text: app.desc }),
              tags
            ])
          ]
        );
        pickleGrid.appendChild(card);
      });
      MOTION.bindTiltCards(pickleGrid);
    }

    if (museGrid) {
      DATA.MUSE_ITEMS.forEach(function (m) {
        var footNode = m.url
          ? el('a', {
              className: 'muse-card__link',
              href: m.url,
              target: '_blank',
              rel: 'noopener noreferrer',
              'data-reticle': 'OPEN',
              text: m.cta || '앱 열기 →'
            })
          : el('span', { text: m.status || '개인 작업용 · 소개만 공개' });

        var card = el('article', { className: 'muse-card' }, [
          el('div', { className: 'film-media muse-card__media' }, [
            el('img', { src: m.img, alt: m.title, decoding: 'async' })
          ]),
          el('div', { className: 'muse-card__body' }, [
            el('span', { className: 'muse-card__sub', text: m.sub }),
            el('h4', { className: 'muse-card__title', text: m.title }),
            el('p', { className: 'muse-card__desc', text: m.desc }),
            el('div', { className: 'muse-card__foot' }, [footNode])
          ])
        ]);
        museGrid.appendChild(card);
      });
    }
  }

  /* -------------------- #FILM SECTION -------------------- */
  function renderFilmSection() {
    var filmGrid = document.getElementById('filmGrid');
    var creditsList = document.getElementById('creditsList');

    if (filmGrid) {
      DATA.FILMS.forEach(function (film, index) {
        var img = el('img', {
          src: film.img,
          alt: film.title + ' 포스터',
          decoding: 'async',
          style: film.pos ? { objectPosition: film.pos } : null
        });

        var card = el(
          'button',
          {
            type: 'button',
            className: 'film-card tilt-card',
            'data-reticle': 'ZOOM',
            'aria-label': film.title + ' 포스터 확대 보기',
            onClick: function () {
              openFilmModal(index);
            }
          },
          [
            el('div', { className: 'film-card__sprocket' }, [
              el('span', { text: '35MM · ' + film.frame }),
              el('span', { text: 'KODAK 5219' })
            ]),
            el('div', { className: 'film-media film-card__media' }, [img]),
            el('div', { className: 'film-card__caption' }, [
              el('span', { className: 'film-card__title', text: film.title }),
              el('span', { className: 'film-card__num', text: film.num })
            ])
          ]
        );
        filmGrid.appendChild(card);
      });
      MOTION.bindTiltCards(filmGrid);
    }

    if (creditsList) {
      DATA.EXTRA_CREDITS.forEach(function (title, i) {
        creditsList.appendChild(
          el('li', { className: 'credits-pill' }, [
            el('span', { text: String(i + 9).padStart(2, '0') }),
            title
          ])
        );
      });
    }
  }

  /* -------------------- ACCESSIBLE CINEMA MODAL & LIGHTBOX -------------------- */
  var modalState = {
    type: null,
    index: 0,
    lastFocused: null
  };

  var backdrop = null;
  var dialog = null;

  function initModalSystem() {
    backdrop = document.getElementById('cinemaModal');
    dialog = document.getElementById('cinemaModalDialog');
    var closeBtn = document.getElementById('modalClose');
    var prevBtn = document.getElementById('modalPrev');
    var nextBtn = document.getElementById('modalNext');

    if (!backdrop || !dialog) return;

    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (prevBtn) prevBtn.addEventListener('click', function () { stepModal(-1); });
    if (nextBtn) nextBtn.addEventListener('click', function () { stepModal(1); });

    backdrop.addEventListener('click', function (e) {
      if (e.target === backdrop) closeModal();
    });

    document.addEventListener('keydown', function (e) {
      if (!backdrop.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        closeModal();
      } else if (e.key === 'ArrowLeft') {
        stepModal(-1);
      } else if (e.key === 'ArrowRight') {
        stepModal(1);
      } else if (e.key === 'Tab') {
        trapFocus(e);
      }
    });
  }

  function trapFocus(e) {
    var focusables = Array.prototype.slice.call(
      dialog.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')
    );
    if (!focusables.length) return;
    var first = focusables[0];
    var last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  function showModalUI() {
    modalState.lastFocused = document.activeElement;
    backdrop.classList.add('is-open');
    backdrop.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    var closeBtn = document.getElementById('modalClose');
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!backdrop) return;
    backdrop.classList.remove('is-open');
    backdrop.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    if (modalState.lastFocused && typeof modalState.lastFocused.focus === 'function') {
      modalState.lastFocused.focus();
    }
  }

  function stepModal(delta) {
    if (modalState.type === 'work') {
      var list = visibleWorkIds.length ? visibleWorkIds : DATA.WORKS.map(function (w) { return w.id; });
      var nextIdx = (modalState.index + delta + list.length) % list.length;
      renderWorkModalContent(list[nextIdx], nextIdx, list.length);
    } else if (modalState.type === 'film') {
      var len = DATA.FILMS.length;
      var nextF = (modalState.index + delta + len) % len;
      renderFilmModalContent(nextF);
    }
  }

  function openWorkModal(workId) {
    var list = visibleWorkIds.length ? visibleWorkIds : DATA.WORKS.map(function (w) { return w.id; });
    var idx = list.indexOf(workId);
    if (idx === -1) {
      list = DATA.WORKS.map(function (w) { return w.id; });
      idx = list.indexOf(workId);
    }
    modalState.type = 'work';
    renderWorkModalContent(workId, idx, list.length);
    showModalUI();
  }

  function renderWorkModalContent(workId, idx, total) {
    var item = DATA.WORKS.find(function (w) { return w.id === workId; });
    if (!item) return;
    modalState.index = idx;

    dialog.classList.remove('modal-dialog--film');
    var eyebrow = document.getElementById('modalEyebrow');
    var mediaWrap = document.getElementById('modalMedia');
    var titleEl = document.getElementById('modalTitle');
    var descEl = document.getElementById('modalDesc');
    var factsEl = document.getElementById('modalFacts');
    var noticeEl = document.getElementById('modalNotice');
    var actionsEl = document.getElementById('modalActions');

    if (eyebrow) {
      eyebrow.textContent =
        'DIGITAL WORK · ' + String(idx + 1).padStart(2, '0') + ' / ' + String(total).padStart(2, '0') + ' · ' + (DATA.CATEGORY_LABELS[item.cat] || '');
    }

    clearNode(mediaWrap);
    mediaWrap.appendChild(
      el('img', { src: item.img, alt: item.alt || item.title + ' 확대 화면' })
    );

    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.detail || item.desc;

    clearNode(factsEl);
    var facts = [
      ['번호', item.num + ' / 15'],
      ['분류', DATA.CATEGORY_LABELS[item.cat] || item.cat],
      ['제작 연도', item.year],
      ['공개 상태', accessLabel(item.access)]
    ];
    facts.forEach(function (pair) {
      factsEl.appendChild(
        el('div', { className: 'fact-cell' }, [
          el('div', { className: 'fact-cell__k', text: pair[0] }),
          el('div', { className: 'fact-cell__v', text: pair[1] })
        ])
      );
    });

    clearNode(noticeEl);
    if (item.note) {
      noticeEl.hidden = false;
      noticeEl.appendChild(
        el('strong', {
          text: item.access === 'pickle' ? 'PICKLE STUDIO 안내' : 'SECURITY & ACCESS NOTICE'
        })
      );
      noticeEl.appendChild(document.createTextNode(item.note));
    } else {
      noticeEl.hidden = true;
    }

    clearNode(actionsEl);
    if (item.url) {
      actionsEl.appendChild(
        el('a', {
          className: 'btn btn--solid',
          href: item.url,
          target: '_blank',
          rel: 'noopener noreferrer',
          text: '공개 사이트 열기 ↗'
        })
      );
    }
    actionsEl.appendChild(
      el('button', {
        type: 'button',
        className: item.url ? 'btn btn--ghost' : 'btn btn--solid',
        text: '이 작품으로 협업 · 열람 문의하기 →',
        onClick: function () {
          closeModal();
          prefillContactInquiry(item.title);
        }
      })
    );
  }

  function openFilmModal(index) {
    modalState.type = 'film';
    renderFilmModalContent(index);
    showModalUI();
  }

  function renderFilmModalContent(index) {
    var film = DATA.FILMS[index];
    if (!film) return;
    modalState.index = index;

    dialog.classList.add('modal-dialog--film');
    var eyebrow = document.getElementById('modalEyebrow');
    var mediaWrap = document.getElementById('modalMedia');
    var titleEl = document.getElementById('modalTitle');
    var descEl = document.getElementById('modalDesc');
    var factsEl = document.getElementById('modalFacts');
    var noticeEl = document.getElementById('modalNotice');
    var actionsEl = document.getElementById('modalActions');

    if (eyebrow) {
      eyebrow.textContent = 'SELECTED FILMOGRAPHY — ' + film.num + ' / 08 · 35MM FRAME ' + film.frame;
    }

    clearNode(mediaWrap);
    mediaWrap.appendChild(el('img', { src: film.img, alt: film.title + ' 원본 포스터' }));

    if (titleEl) titleEl.textContent = film.title;
    if (descEl) descEl.textContent = '2008년 11월부터 영화와 드라마 현장에서 함께 장면을 만들어 온 대표 필모그래피 포스터입니다.';

    clearNode(factsEl);
    [
      ['번호', film.num + ' / 08'],
      ['구분', '대표 포스터'],
      ['역할', '영화 · 드라마 미술 현장']
    ].forEach(function (pair) {
      factsEl.appendChild(
        el('div', { className: 'fact-cell' }, [
          el('div', { className: 'fact-cell__k', text: pair[0] }),
          el('div', { className: 'fact-cell__v', text: pair[1] })
        ])
      );
    });

    clearNode(noticeEl);
    noticeEl.hidden = true;
    clearNode(actionsEl);
  }

  /* -------------------- HARDENED CONTACT MODULE -------------------- */
  function prefillContactInquiry(projectTitle) {
    var msgField = document.getElementById('fMsg');
    var typeField = document.getElementById('fType');
    var contactSec = document.getElementById('contact');
    if (typeField) typeField.value = '작품 및 협업 문의';
    if (msgField) {
      msgField.value = '[' + projectTitle + '] 관련 열람 및 협업 문의드립니다.\n\n';
      msgField.dispatchEvent(new Event('input'));
    }
    if (contactSec) {
      contactSec.scrollIntoView({ behavior: MOTION.isReducedMotion() ? 'auto' : 'smooth' });
    }
    window.setTimeout(function () {
      var nameField = document.getElementById('fName');
      if (nameField) nameField.focus();
    }, 450);
  }

  function initContact() {
    var email = DATA.getContactEmail();
    var addrDisplay = document.getElementById('contactEmailDisplay');
    var footerEmailBtn = document.getElementById('footerEmailBtn');
    var copyBtn = document.getElementById('copyEmailBtn');
    var mailAppBtn = document.getElementById('openMailBtn');

    /* Display dynamically so static HTML contains no scrapeable plaintext email */
    if (addrDisplay) addrDisplay.textContent = email;
    if (footerEmailBtn) {
      footerEmailBtn.textContent = email;
      footerEmailBtn.addEventListener('click', function () {
        copyEmail(email);
      });
    }

    function copyEmail(addr) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(
          function () {
            showToast('이메일 주소를 복사했습니다: ' + addr);
          },
          function () {
            showToast('이메일 주소: ' + addr);
          }
        );
      } else {
        showToast('이메일 주소: ' + addr);
      }
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        copyEmail(email);
      });
    }

    if (mailAppBtn) {
      mailAppBtn.addEventListener('click', function () {
        window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('[ARTCHOI-AI] 문의드립니다');
      });
    }

    /* Email draft composer */
    var form = document.getElementById('briefForm');
    var nameInput = document.getElementById('fName');
    var typeInput = document.getElementById('fType');
    var msgInput = document.getElementById('fMsg');
    var charCount = document.getElementById('fMsgCount');
    var nameErr = document.getElementById('fNameErr');
    var msgErr = document.getElementById('fMsgErr');
    var statusEl = document.getElementById('formStatus');
    var submitBtn = document.getElementById('prepareDraft');

    if (msgInput && charCount) {
      msgInput.addEventListener('input', function () {
        charCount.textContent = msgInput.value.length + ' / 1200';
      });
    }

    if (submitBtn && form) {
      submitBtn.addEventListener('click', function () {
        var nameVal = nameInput ? nameInput.value.trim() : '';
        var typeVal = typeInput ? typeInput.value : '작품 및 협업 문의';
        var msgVal = msgInput ? msgInput.value.trim() : '';

        var valid = true;
        if (!nameVal) {
          valid = false;
          if (nameInput) nameInput.setAttribute('aria-invalid', 'true');
          if (nameErr) nameErr.textContent = '이름 또는 소속을 입력해 주세요.';
        } else {
          if (nameInput) nameInput.setAttribute('aria-invalid', 'false');
          if (nameErr) nameErr.textContent = '';
        }

        if (!msgVal || msgVal.length < 4) {
          valid = false;
          if (msgInput) msgInput.setAttribute('aria-invalid', 'true');
          if (msgErr) msgErr.textContent = '문의 내용을 4자 이상 입력해 주세요.';
        } else {
          if (msgInput) msgInput.setAttribute('aria-invalid', 'false');
          if (msgErr) msgErr.textContent = '';
        }

        if (!valid) {
          if (statusEl) statusEl.textContent = '필수 항목을 확인해 주세요.';
          return;
        }

        var subject = '[ARTCHOI-AI · ' + typeVal + '] ' + nameVal + '님의 문의';
        var body = '보낸 사람: ' + nameVal + '\n문의 유형: ' + typeVal + '\n\n' + msgVal;
        var mailtoUrl =
          'mailto:' +
          email +
          '?subject=' +
          encodeURIComponent(subject) +
          '&body=' +
          encodeURIComponent(body);

        if (statusEl) statusEl.textContent = '이메일 초안을 준비했습니다. 메일 앱을 여는 중...';
        showToast('이메일 초안을 생성했습니다.');
        window.location.href = mailtoUrl;
      });
    }
  }

  /* -------------------- BOOTSTRAP -------------------- */
  function boot() {
    initControls();
    initHeroDeck();
    renderWorkSection();
    renderAISection();
    renderFilmSection();
    initModalSystem();
    initContact();

    MOTION.initPreloader();
    MOTION.initTelemetry();
    MOTION.initScrollChoreography();
    MOTION.initVelocityMarquee();
    MOTION.initRevealsAndCounters();
    MOTION.initReticleAndMagnetics();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
