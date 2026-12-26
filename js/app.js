/* ============================================================
   ARTCHOI-AI v2.0 — Main Interactive Cinema Application
   - Interactive 3D Perspective Showreel Carousel (Drag + Auto-Play)
   - Dual View Switcher (#work): 3D Cards Grid vs Director's Hover List
   - Ambient Full-Section Backdrop Bloom + FLIP Layout Transitions
   - 35mm Horizontal Filmstrip Gallery + Keyboard Lightbox
   - Pure DOM API (createElement + textContent only) & Anti-Harvesting
   ============================================================ */

(function () {
  'use strict';

  var DATA = window.ARTCHOI_DATA;
  var STAGE = window.ARTCHOI_STAGE;
  var MOTION = window.ARTCHOI_MOTION;
  if (!DATA || !MOTION) return;

  var docEl = document.documentElement;
  var stageAPI = null;
  var hoverPreview = null;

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
    while (node.firstChild) node.removeChild(node.firstChild);
  }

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

  function accessLabel(access) {
    if (access === 'public') return '공개';
    if (access === 'pickle') return 'Pickle · 공개 준비';
    if (access === 'protected') return '도메인 보호됨';
    return '비공개 · 보호됨';
  }

  /* -------------------- THEME, MOTION & DRAWER -------------------- */
  function initControls() {
    var themeBtn = document.getElementById('themeToggle');
    var themeLabel = document.getElementById('themeLabel');
    var metaTheme = document.querySelector('meta[name="theme-color"]');

    function applyTheme(mode, persist) {
      var isLight = mode === 'light';
      docEl.dataset.theme = isLight ? 'light' : 'dark';
      if (themeBtn) themeBtn.setAttribute('aria-checked', isLight ? 'false' : 'true');
      if (themeLabel) themeLabel.textContent = isLight ? 'LIGHT' : 'NOIR';
      if (metaTheme) metaTheme.setAttribute('content', isLight ? '#EFEDE7' : '#070709');
      if (stageAPI) stageAPI.setTheme(isLight);
      if (persist) {
        try { localStorage.setItem('artchoi-theme-v2', mode); } catch (_) {}
      }
    }

    applyTheme(docEl.dataset.theme === 'light' ? 'light' : 'dark', false);
    if (themeBtn) {
      themeBtn.addEventListener('click', function () {
        var next = docEl.dataset.theme === 'light' ? 'dark' : 'light';
        applyTheme(next, true);
        showToast(next === 'dark' ? 'CINEMA NOIR 다크 스테이지로 전환했습니다.' : 'ARCHIVAL LIGHT 모드로 전환했습니다.');
      });
    }

    var motionBtn = document.getElementById('motionToggle');
    var motionLabel = document.getElementById('motionLabel');
    function applyMotion(reduced, persist) {
      if (reduced) docEl.dataset.motion = 'reduced';
      else delete docEl.dataset.motion;
      if (motionBtn) motionBtn.setAttribute('aria-checked', reduced ? 'false' : 'true');
      if (motionLabel) motionLabel.textContent = reduced ? 'CALM' : '3D ON';
      if (persist) {
        try { localStorage.setItem('artchoi-motion', reduced ? 'reduced' : 'full'); } catch (_) {}
      }
    }
    applyMotion(docEl.dataset.motion === 'reduced', false);
    if (motionBtn) {
      motionBtn.addEventListener('click', function () {
        var nextReduced = docEl.dataset.motion !== 'reduced';
        applyMotion(nextReduced, true);
        showToast(nextReduced ? '모션 효과를 최소화했습니다.' : '3D 시네마 모션을 활성화했습니다.');
      });
    }

    var menuBtn = document.getElementById('menuToggle');
    var drawer = document.getElementById('mobileDrawer');
    if (menuBtn && drawer) {
      function setDrawer(open) {
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
        drawer.classList.toggle('is-open', open);
        drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
        document.body.classList.toggle('modal-open', open);
      }
      menuBtn.addEventListener('click', function () { setDrawer(!drawer.classList.contains('is-open')); });
      drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setDrawer(false); });
    }
  }

  /* -------------------- FULL-PAGE 3D WEBGL2 STAGE DECK -------------------- */
  function initStageDeck() {
    var canvas = document.getElementById('stageCanvas');
    if (STAGE && canvas) {
      stageAPI = STAGE.createCinemaStage(canvas);
    }

    var modeWrap = document.getElementById('lightingModes');
    var descEl = document.getElementById('lightingDesc');
    var expSlider = document.getElementById('expSlider');
    var expVal = document.getElementById('expVal');
    var speedSlider = document.getElementById('speedSlider');
    var speedVal = document.getElementById('speedVal');

    if (modeWrap) {
      DATA.LIGHTING_MODES.forEach(function (m, idx) {
        var btn = el('button', {
          type: 'button',
          className: 'mode-btn' + (idx === 0 ? ' is-active' : ''),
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

    if (expSlider) {
      expSlider.addEventListener('input', function () {
        var v = parseInt(expSlider.value, 10);
        if (expVal) expVal.textContent = v + '%';
        if (stageAPI) stageAPI.setExposure(v / 100);
      });
    }
    if (speedSlider) {
      speedSlider.addEventListener('input', function () {
        var v = parseInt(speedSlider.value, 10);
        if (speedVal) speedVal.textContent = v + '%';
        if (stageAPI) stageAPI.setSpeed(v / 100);
      });
    }
  }

  /* -------------------- #WORK: 3D SHOWREEL CAROUSEL + AMBIENT BACKDROP -------------------- */
  var ambientEl = null;
  function setWorkAmbient(imgSrc) {
    if (!ambientEl) ambientEl = document.getElementById('workAmbient');
    if (!ambientEl) return;
    if (imgSrc) {
      ambientEl.style.backgroundImage = 'url("' + imgSrc + '")';
      ambientEl.classList.add('is-active');
    } else {
      ambientEl.classList.remove('is-active');
    }
  }

  function init3DShowreel() {
    var viewport = document.getElementById('showreelViewport');
    var prevBtn = document.getElementById('reelPrev');
    var nextBtn = document.getElementById('reelNext');
    var autoBtn = document.getElementById('reelAuto');
    var counterEl = document.getElementById('reelCounter');
    var activeNameEl = document.getElementById('reelActiveName');
    if (!viewport) return;

    var items = DATA.WORKS;
    var activeIdx = 0;
    var autoPlaying = true;
    var autoTimer = null;
    var nodes = [];

    items.forEach(function (w, idx) {
      var card = el(
        'button',
        {
          type: 'button',
          className: 'reel-card',
          'data-reticle': 'OPEN',
          'aria-label': w.num + ' ' + w.title + ' 보기',
          onClick: function () {
            if (idx === activeIdx) {
              openWorkModal(w.id);
            } else {
              goTo(idx);
            }
          }
        },
        [
          el('div', { className: 'film-media', style: { width: '100%', height: '100%' } }, [
            el('img', { src: w.img, alt: w.alt || w.title, decoding: 'async' })
          ]),
          el('div', { className: 'reel-card__overlay' }, [
            el('div', { className: 'reel-card__top' }, [
              el('span', { className: 'reel-card__pill', text: 'REEL ' + w.num + ' · ' + (DATA.CATEGORY_LABELS[w.cat] || '') }),
              el('span', { text: accessLabel(w.access) })
            ]),
            el('div', null, [
              el('h3', { className: 'reel-card__title', text: w.title }),
              el('p', { className: 'reel-card__desc', text: w.desc })
            ])
          ])
        ]
      );
      nodes.push(card);
      viewport.appendChild(card);
    });

    function layoutReel() {
      var len = items.length;
      var compact = window.innerWidth < 720;
      var xStep = compact ? 155 : 275;

      nodes.forEach(function (node, i) {
        var diff = i - activeIdx;
        if (diff > len / 2) diff -= len;
        if (diff < -len / 2) diff += len;

        var abs = Math.abs(diff);
        var visible = abs <= 2;
        var tx = diff * xStep;
        var tz = -abs * 180;
        var ry = diff * -34;
        var sc = Math.max(0.68, 1 - abs * 0.16);
        var op = visible ? Math.max(0.24, 1 - abs * 0.34) : 0;

        node.classList.toggle('is-center', diff === 0);
        node.style.transform =
          'translate3d(' + tx + 'px, 0, ' + tz + 'px) rotateY(' + ry + 'deg) scale(' + sc.toFixed(2) + ')';
        node.style.opacity = op.toFixed(2);
        node.style.zIndex = String(20 - abs * 3);
        node.style.pointerEvents = visible ? 'auto' : 'none';
        node.style.filter = abs === 0 ? 'none' : 'brightness(' + Math.max(0.45, 1 - abs * 0.25).toFixed(2) + ')';
      });

      var cur = items[activeIdx];
      if (counterEl) counterEl.textContent = cur.num + ' / ' + String(items.length).padStart(2, '0');
      if (activeNameEl) activeNameEl.textContent = cur.title + ' — ' + (DATA.CATEGORY_LABELS[cur.cat] || '');
      setWorkAmbient(cur.img);
    }

    function goTo(index) {
      activeIdx = (index + items.length) % items.length;
      layoutReel();
    }

    function startAuto() {
      stopAuto();
      if (!autoPlaying || MOTION.isReducedMotion()) return;
      autoTimer = window.setInterval(function () {
        goTo(activeIdx + 1);
      }, 3600);
    }

    function stopAuto() {
      if (autoTimer) {
        window.clearInterval(autoTimer);
        autoTimer = null;
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', function () { goTo(activeIdx - 1); startAuto(); });
    if (nextBtn) nextBtn.addEventListener('click', function () { goTo(activeIdx + 1); startAuto(); });
    if (autoBtn) {
      autoBtn.addEventListener('click', function () {
        autoPlaying = !autoPlaying;
        autoBtn.classList.toggle('is-active', autoPlaying);
        autoBtn.textContent = autoPlaying ? 'AUTO: ON' : 'AUTO: OFF';
        if (autoPlaying) startAuto();
        else stopAuto();
      });
    }

    /* Pointer drag support */
    var dragStartX = null;
    viewport.addEventListener('pointerdown', function (e) {
      dragStartX = e.clientX;
      stopAuto();
    });
    viewport.addEventListener('pointerup', function (e) {
      if (dragStartX === null) return;
      var dx = e.clientX - dragStartX;
      dragStartX = null;
      if (Math.abs(dx) > 42) {
        goTo(activeIdx + (dx < 0 ? 1 : -1));
      }
      startAuto();
    });

    viewport.addEventListener('pointerenter', stopAuto);
    viewport.addEventListener('pointerleave', startAuto);
    window.addEventListener('resize', layoutReel, { passive: true });

    layoutReel();
    startAuto();
  }

  /* -------------------- #WORK GRID / DIRECTOR'S LIST + FLIP -------------------- */
  var workState = { cat: 'all', query: '', view: 'grid' };
  var workCardCache = {};
  var workRowCache = {};
  var visibleWorkIds = [];

  function buildWorkCard(item) {
    var isPrivate = item.access !== 'public';
    return el(
      'button',
      {
        type: 'button',
        className: 'work-card tilt-card',
        'data-work-id': item.id,
        'data-reticle': 'INSPECT',
        'aria-label': item.title + ' 상세 정보 열기',
        onPointerenter: function () { setWorkAmbient(item.img); },
        onClick: function () { openWorkModal(item.id); }
      },
      [
        el('div', { className: 'film-media work-card__media' }, [
          el('span', { className: 'work-card__num', text: item.num }),
          el('span', {
            className: 'work-card__badge' + (isPrivate ? ' work-card__badge--private' : ''),
            text: accessLabel(item.access)
          }),
          el('img', { src: item.img, alt: item.alt || item.title + ' 대표 화면', decoding: 'async' })
        ]),
        el('div', { className: 'work-card__body' }, [
          el('div', { className: 'work-card__meta' }, [
            el('span', { text: DATA.CATEGORY_LABELS[item.cat] || item.cat }),
            el('span', { text: item.year })
          ]),
          el('h3', { className: 'work-card__title', text: item.title }),
          el('p', { className: 'work-card__desc', text: item.desc }),
          el('div', { className: 'work-card__foot' }, [
            el('span', { text: item.kind === 'app' ? 'Pickle AI Studio' : '직접 제작한 웹사이트' }),
            el('span', { 'aria-hidden': 'true', text: '상세 보기 →' })
          ])
        ])
      ]
    );
  }

  function buildWorkRow(item) {
    return el(
      'button',
      {
        type: 'button',
        className: 'work-row',
        'data-work-id': item.id,
        'data-reticle': 'VIEW',
        'aria-label': item.title + ' 상세 정보 열기',
        onPointerenter: function () {
          setWorkAmbient(item.img);
          if (hoverPreview) {
            hoverPreview.show(item.img, item.num + ' · ' + (DATA.CATEGORY_LABELS[item.cat] || '') + ' · ' + accessLabel(item.access));
          }
        },
        onPointerleave: function () {
          if (hoverPreview) hoverPreview.hide();
        },
        onClick: function () {
          if (hoverPreview) hoverPreview.hide();
          openWorkModal(item.id);
        }
      },
      [
        el('span', { className: 'work-row__num', text: item.num }),
        el('span', { className: 'work-row__title', text: item.title }),
        el('span', { className: 'work-row__desc', text: item.desc }),
        el('span', { className: 'work-row__cat', text: DATA.CATEGORY_LABELS[item.cat] || item.cat }),
        el('span', { className: 'work-row__arrow', 'aria-hidden': 'true', text: 'INSPECT ↗' })
      ]
    );
  }

  function renderWorkSection() {
    var chipsWrap = document.getElementById('workChips');
    var grid = document.getElementById('workGrid');
    var searchInput = document.getElementById('workSearch');
    var clearBtn = document.getElementById('workSearchClear');
    var countEl = document.getElementById('workResultCount');
    var viewGridBtn = document.getElementById('viewGridBtn');
    var viewListBtn = document.getElementById('viewListBtn');
    if (!chipsWrap || !grid) return;

    DATA.WORKS.forEach(function (w) {
      workCardCache[w.id] = buildWorkCard(w);
      workRowCache[w.id] = buildWorkRow(w);
    });

    DATA.CATEGORIES.forEach(function (c) {
      var total =
        c.key === 'all'
          ? DATA.WORKS.length
          : DATA.WORKS.filter(function (w) { return w.cat === c.key; }).length;
      chipsWrap.appendChild(
        el(
          'button',
          {
            type: 'button',
            className: 'chip' + (c.key === 'all' ? ' is-active' : ''),
            'data-cat': c.key,
            'aria-pressed': c.key === 'all' ? 'true' : 'false',
            onClick: function () { setWorkCategory(c.key); }
          },
          [el('span', { text: c.label }), el('span', { className: 'chip__count', text: String(total) })]
        )
      );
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

    function setWorkView(v) {
      workState.view = v;
      if (hoverPreview) hoverPreview.hide();
      if (viewGridBtn) viewGridBtn.classList.toggle('is-active', v === 'grid');
      if (viewListBtn) viewListBtn.classList.toggle('is-active', v === 'list');
      grid.classList.toggle('work-grid--list', v === 'list');
      updateWorkGrid(false);
    }

    if (viewGridBtn) viewGridBtn.addEventListener('click', function () { setWorkView('grid'); });
    if (viewListBtn) viewListBtn.addEventListener('click', function () { setWorkView('list'); });

    Array.prototype.slice.call(document.querySelectorAll('[data-jump-cat]')).forEach(function (btn) {
      btn.addEventListener('click', function () {
        setWorkCategory(btn.getAttribute('data-jump-cat'));
        var sec = document.getElementById('work');
        if (sec) sec.scrollIntoView({ behavior: MOTION.isReducedMotion() ? 'auto' : 'smooth' });
      });
    });

    function updateWorkGrid(animateFlip) {
      var q = workState.query.trim().toLowerCase();
      var matched = DATA.WORKS.filter(function (w) {
        if (workState.cat !== 'all' && w.cat !== workState.cat) return false;
        if (!q) return true;
        var hay = (w.title + ' ' + w.desc + ' ' + (w.detail || '') + ' ' + (DATA.CATEGORY_LABELS[w.cat] || '')).toLowerCase();
        return hay.indexOf(q) !== -1;
      });

      visibleWorkIds = matched.map(function (w) { return w.id; });
      if (countEl) {
        countEl.textContent =
          'SHOWING ' + String(matched.length).padStart(2, '0') + ' / ' + String(DATA.WORKS.length).padStart(2, '0');
      }

      var cache = workState.view === 'list' ? workRowCache : workCardCache;
      var firstRects = {};
      var useFlip = animateFlip && !MOTION.isReducedMotion();
      if (useFlip) {
        Array.prototype.slice.call(grid.children).forEach(function (child) {
          var id = child.getAttribute('data-work-id');
          if (id) firstRects[id] = child.getBoundingClientRect();
        });
      }

      clearNode(grid);
      if (!matched.length) {
        grid.appendChild(
          el('div', { className: 'work-empty' }, [
            el('p', { text: '조건에 맞는 작업물이 없습니다. 검색어나 카테고리를 초기화해 보세요.' }),
            el('button', {
              type: 'button',
              className: 'btn btn--accent btn--sm',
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
        grid.appendChild(cache[item.id]);
      });

      if (useFlip) {
        matched.forEach(function (item, idx) {
          var node = cache[item.id];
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
            node.style.transform = 'translate3d(0, 24px, 0) scale(0.96)';
            node.getBoundingClientRect();
            node.style.transition =
              'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1) ' +
              Math.min(idx * 25, 180) +
              'ms, opacity 0.42s ease ' +
              Math.min(idx * 25, 180) +
              'ms';
            node.style.opacity = '1';
            node.style.transform = '';
          }
        });
      }
    }

    if (searchInput) {
      var debounce = null;
      searchInput.addEventListener('input', function () {
        workState.query = searchInput.value;
        if (clearBtn) clearBtn.classList.toggle('is-visible', workState.query.length > 0);
        if (debounce) window.clearTimeout(debounce);
        debounce = window.setTimeout(function () { updateWorkGrid(true); }, 110);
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

  /* -------------------- #AI SECTION -------------------- */
  function renderAISection() {
    var pickleGrid = document.getElementById('pickleGrid');
    var museGrid = document.getElementById('museGrid');

    if (pickleGrid) {
      DATA.PICKLE_APPS.forEach(function (app) {
        pickleGrid.appendChild(
          el(
            'button',
            {
              type: 'button',
              className: 'pickle-card tilt-card',
              'data-reticle': 'INSPECT',
              'aria-label': app.title + ' 상세 보기',
              onClick: function () { openWorkModal(app.id); }
            },
            [
              el('div', { className: 'film-media pickle-card__media' }, [
                el('img', { src: app.img, alt: app.title + ' 화면', decoding: 'async' })
              ]),
              el('div', { className: 'pickle-card__body' }, [
                el('span', { className: 'pickle-card__eyebrow', text: app.badge }),
                el('h3', { className: 'pickle-card__title', text: app.title }),
                el('p', { className: 'pickle-card__desc', text: app.desc }),
                el(
                  'div',
                  { className: 'pickle-tags' },
                  app.tags.map(function (t) { return el('span', { className: 'pickle-tag', text: t }); })
                )
              ])
            ]
          )
        );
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

        museGrid.appendChild(
          el('article', { className: 'muse-card' }, [
            el('div', { className: 'film-media muse-card__media' }, [
              el('img', { src: m.img, alt: m.title, decoding: 'async' })
            ]),
            el('div', { className: 'muse-card__body' }, [
              el('span', { className: 'muse-card__sub', text: m.sub }),
              el('h4', { className: 'muse-card__title', text: m.title }),
              el('p', { className: 'muse-card__desc', text: m.desc }),
              el('div', { className: 'muse-card__foot' }, [footNode])
            ])
          ])
        );
      });
    }
  }

  /* -------------------- #FILM 35MM HORIZONTAL FILMSTRIP -------------------- */
  function renderFilmSection() {
    var track = document.getElementById('filmTrack');
    var prevBtn = document.getElementById('filmPrev');
    var nextBtn = document.getElementById('filmNext');
    var creditsList = document.getElementById('creditsList');

    if (track) {
      DATA.FILMS.forEach(function (film, index) {
        track.appendChild(
          el(
            'button',
            {
              type: 'button',
              className: 'film-card tilt-card',
              'data-reticle': 'ZOOM',
              'aria-label': film.title + ' 포스터 확대 보기',
              onClick: function () { openFilmModal(index); }
            },
            [
              el('div', { className: 'film-card__sprocket' }, [
                el('span', { text: '35MM · ' + film.frame }),
                el('span', { text: 'KODAK 5219' })
              ]),
              el('div', { className: 'film-media film-card__media' }, [
                el('img', {
                  src: film.img,
                  alt: film.title + ' 포스터',
                  decoding: 'async',
                  style: film.pos ? { objectPosition: film.pos } : null
                })
              ]),
              el('div', { className: 'film-card__caption' }, [
                el('span', { className: 'film-card__title', text: film.title }),
                el('span', { className: 'film-card__num', text: film.num })
              ])
            ]
          )
        );
      });
      MOTION.bindTiltCards(track);

      if (prevBtn) prevBtn.addEventListener('click', function () {
        track.scrollBy({ left: -340, behavior: MOTION.isReducedMotion() ? 'auto' : 'smooth' });
      });
      if (nextBtn) nextBtn.addEventListener('click', function () {
        track.scrollBy({ left: 340, behavior: MOTION.isReducedMotion() ? 'auto' : 'smooth' });
      });
    }

    if (creditsList) {
      DATA.EXTRA_CREDITS.forEach(function (title, i) {
        creditsList.appendChild(
          el('li', { className: 'credits-pill' }, [el('span', { text: String(i + 9).padStart(2, '0') }), title])
        );
      });
    }
  }

  /* -------------------- CINEMA MODAL & LIGHTBOX -------------------- */
  var modalState = { type: null, index: 0, lastFocused: null };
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
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closeModal(); });

    document.addEventListener('keydown', function (e) {
      if (!backdrop.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeModal();
      else if (e.key === 'ArrowLeft') stepModal(-1);
      else if (e.key === 'ArrowRight') stepModal(1);
      else if (e.key === 'Tab') trapFocus(e);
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
      var nextF = (modalState.index + delta + DATA.FILMS.length) % DATA.FILMS.length;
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
    mediaWrap.appendChild(el('img', { src: item.img, alt: item.alt || item.title + ' 확대 화면' }));
    if (titleEl) titleEl.textContent = item.title;
    if (descEl) descEl.textContent = item.detail || item.desc;

    clearNode(factsEl);
    [
      ['번호', item.num + ' / ' + String(DATA.WORKS.length).padStart(2, '0')],
      ['분류', DATA.CATEGORY_LABELS[item.cat] || item.cat],
      ['제작 연도', item.year],
      ['공개 상태', accessLabel(item.access)]
    ].forEach(function (pair) {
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
        el('strong', { text: item.access === 'pickle' ? 'PICKLE STUDIO 안내' : 'SECURITY & ACCESS NOTICE' })
      );
      noticeEl.appendChild(document.createTextNode(item.note));
    } else {
      noticeEl.hidden = true;
    }

    clearNode(actionsEl);
    if (item.url) {
      var isInternalDemo = item.url.indexOf('http') !== 0;
      actionsEl.appendChild(
        el('a', {
          className: 'btn btn--accent',
          href: item.url,
          target: isInternalDemo ? null : '_blank',
          rel: isInternalDemo ? null : 'noopener noreferrer',
          text: isInternalDemo ? '라이브 모션 데모 체험하기 →' : '공개 사이트 열기 ↗'
        })
      );
    }
    actionsEl.appendChild(
      el('button', {
        type: 'button',
        className: item.url ? 'btn btn--ghost' : 'btn btn--accent',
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

    if (eyebrow) eyebrow.textContent = 'SELECTED FILMOGRAPHY — ' + film.num + ' / 08 · 35MM FRAME ' + film.frame;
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
    if (contactSec) contactSec.scrollIntoView({ behavior: MOTION.isReducedMotion() ? 'auto' : 'smooth' });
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

    if (addrDisplay) addrDisplay.textContent = email;
    if (footerEmailBtn) {
      footerEmailBtn.textContent = email;
      footerEmailBtn.addEventListener('click', function () { copyEmail(email); });
    }

    function copyEmail(addr) {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(addr).then(
          function () { showToast('이메일 주소를 복사했습니다: ' + addr); },
          function () { showToast('이메일 주소: ' + addr); }
        );
      } else {
        showToast('이메일 주소: ' + addr);
      }
    }

    if (copyBtn) copyBtn.addEventListener('click', function () { copyEmail(email); });
    if (mailAppBtn) {
      mailAppBtn.addEventListener('click', function () {
        window.location.href = 'mailto:' + email + '?subject=' + encodeURIComponent('[ARTCHOI-AI] 문의드립니다');
      });
    }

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
        if (statusEl) statusEl.textContent = '이메일 초안을 준비했습니다. 메일 앱을 여는 중...';
        showToast('이메일 초안을 생성했습니다.');
        window.location.href =
          'mailto:' + email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      });
    }
  }

  /* -------------------- BOOT -------------------- */
  function boot() {
    hoverPreview = MOTION.createHoverPreviewController();
    initStageDeck();
    initControls();
    init3DShowreel();
    renderWorkSection();
    renderAISection();
    renderFilmSection();
    initModalSystem();
    initContact();

    MOTION.bindTiltCards(document.getElementById('craftsMonoliths'));
    MOTION.bindTiltCards(document.getElementById('hero'));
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
