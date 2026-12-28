/**
 * ClearFlue Compliance — Progressive Enhancement Interactions
 * Vanilla JS only. Zero external dependencies.
 */
(function () {
  'use strict';

  var prefersReducedMotion =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isWaitlistRegion(region) {
    return typeof region === 'string' && region.indexOf('Waitlist') !== -1;
  }

  /* ---------------------------------------------------------
   * 1. Mobile Navigation Drawer
   * --------------------------------------------------------- */
  function initMobileNav() {
    var toggle = document.querySelector('[data-nav-toggle]');
    var drawer = document.getElementById('mobile-nav');
    if (!toggle || !drawer) return;

    var closeTimer = null;

    function openDrawer() {
      if (closeTimer) {
        window.clearTimeout(closeTimer);
        closeTimer = null;
      }
      drawer.hidden = false;
      toggle.setAttribute('aria-expanded', 'true');
      toggle.setAttribute('aria-label', 'Close navigation menu');
      if (prefersReducedMotion) {
        drawer.classList.add('is-open');
      } else {
        window.requestAnimationFrame(function () {
          drawer.classList.add('is-open');
        });
      }
    }

    function closeDrawer(returnFocus) {
      if (drawer.hidden) return;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Open navigation menu');
      drawer.classList.remove('is-open');
      if (prefersReducedMotion) {
        drawer.hidden = true;
      } else {
        closeTimer = window.setTimeout(function () {
          drawer.hidden = true;
          closeTimer = null;
        }, 210);
      }
      if (returnFocus) {
        toggle.focus();
      }
    }

    toggle.addEventListener('click', function () {
      var expanded = toggle.getAttribute('aria-expanded') === 'true';
      if (expanded) {
        closeDrawer(false);
      } else {
        openDrawer();
      }
    });

    drawer.addEventListener('click', function (e) {
      if (e.target.closest('a')) {
        closeDrawer(false);
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
        closeDrawer(true);
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 1024 && toggle.getAttribute('aria-expanded') === 'true') {
        closeDrawer(false);
      }
    });
  }

  /* ---------------------------------------------------------
   * 2. TR19® Compliance Schedule & Cost Calculator
   * --------------------------------------------------------- */
  var REGION_META = {
    'Lincolnshire': {
      badge: 'Active Batch Corridor',
      badgeClass: 'calc-route-badge',
      headline: 'A1, A15, A16 & A17 county route',
      detail:
        'Batching 2–3 kitchens in the same postcode corridor removes separate out-of-county mobilisation days (LN, PE & NG postcodes; 4,303 FSA-registered kitchens).'
    },
    'Somerset': {
      badge: 'Active Batch Corridor',
      badgeClass: 'calc-route-badge',
      headline: 'M5 J22–J26 & A303 county route',
      detail:
        'Coordinating Taunton, Bridgwater, Yeovil and Bath-corridor Somerset sites into shared route days helps avoid standalone long-distance callout surcharges (3,093 FSA kitchens).'
    },
    'Devon (Waitlist)': {
      badge: 'Expansion Waitlist',
      badgeClass: 'calc-route-badge calc-route-badge--warn',
      headline: 'Devon route launch waitlist',
      detail:
        'Devon (6,779 FSA kitchens; 1 BESA VHR firm within 25 miles) is not yet a weekly ClearFlue corridor. Register interest for first-wave batched scheduling.'
    },
    'Norfolk (Waitlist)': {
      badge: 'Expansion Waitlist',
      badgeClass: 'calc-route-badge calc-route-badge--warn',
      headline: 'Norfolk route launch waitlist',
      detail:
        'Norfolk (4,799 FSA kitchens; 1 BESA VHR firm within 25 miles) is on our expansion register. Submit your postcode to trigger corridor batching demand.'
    }
  };

  var CANOPY_PRICING = {
    'Small: 1–2m': {
      band: '£495 – £950',
      note: 'Indicative 2026 UK band, ex VAT. Final fee confirmed directly by attending BESA VHR contractor.'
    },
    'Medium: 3–4m': {
      band: '£1,200 – £2,100',
      note: 'Indicative 2026 UK band, ex VAT. Access hatch fitting or heavy vertical risers priced after survey.'
    },
    'Large: 5m+ / Multi-canopy': {
      band: '£2,500 – £4,500+',
      note: 'Indicative 2026 UK band, ex VAT. Multi-site schools, care estates & hotels quoted site-by-site.'
    }
  };

  var HOURS_INTERVAL = {
    '2–6 hrs': { months: 12, label: 'Every 12 months', duty: 'Light duty (2–6 hrs/day)' },
    '6–12 hrs': { months: 6, label: 'Every 6 months', duty: 'Moderate duty (6–12 hrs/day)' },
    '12–16+ hrs': { months: 3, label: 'Every 3 months', duty: 'Heavy duty (12–16+ hrs/day)' }
  };

  var LAST_CLEAN_MONTHS = {
    'over-12': { label: 'Over 12 months ago / Unknown', elapsed: 14 },
    '6-12': { label: '6–12 months ago', elapsed: 9 },
    '3-6': { label: '3–6 months ago', elapsed: 4.5 },
    'under-3': { label: 'Within last 3 months', elapsed: 1.5 }
  };

  function formatMonthYear(offsetMonths) {
    var now = new Date();
    var target = new Date(now.getFullYear(), now.getMonth() + offsetMonths, 1);
    return new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric' }).format(target);
  }

  function initCalculator() {
    var calc = document.getElementById('tr19-calculator');
    if (!calc) return;

    var regionEl = document.getElementById('calc-region');
    var venueEl = document.getElementById('calc-venue');
    var canopyEl = document.getElementById('calc-canopy');
    var lastCleanEl = document.getElementById('calc-last-clean');
    var hoursInputs = calc.querySelectorAll('input[name="calc-hours"]');

    var outPrice = document.getElementById('calc-out-price');
    var outPriceNote = document.getElementById('calc-out-price-note');
    var outStatus = document.getElementById('calc-out-status');
    var outInterval = document.getElementById('calc-out-interval');
    var outWindow = document.getElementById('calc-out-window');
    var outDuty = document.getElementById('calc-out-duty');
    var outRouteTitle = document.getElementById('calc-out-route-title');
    var outRouteBadge = document.getElementById('calc-out-route-badge');
    var outRouteDetail = document.getElementById('calc-out-route-detail');
    var prefillBtn = document.getElementById('calc-prefill-btn');

    if (calc.dataset.defaultRegion && regionEl) {
      regionEl.value = calc.dataset.defaultRegion;
    }
    if (calc.dataset.defaultVenue && venueEl) {
      venueEl.value = calc.dataset.defaultVenue;
    }
    if (calc.dataset.defaultCanopy && canopyEl) {
      canopyEl.value = calc.dataset.defaultCanopy;
    }
    if (calc.dataset.defaultHours) {
      for (var h = 0; h < hoursInputs.length; h++) {
        if (hoursInputs[h].value === calc.dataset.defaultHours) {
          hoursInputs[h].checked = true;
        }
      }
    }

    function getSelectedHours() {
      for (var i = 0; i < hoursInputs.length; i++) {
        if (hoursInputs[i].checked) return hoursInputs[i].value;
      }
      return '6–12 hrs';
    }

    var latestState = {};

    function updateCalculator() {
      var region = regionEl ? regionEl.value : 'Lincolnshire';
      var venue = venueEl ? venueEl.value : 'Restaurant / Café';
      var hours = getSelectedHours();
      var canopy = canopyEl ? canopyEl.value : 'Medium: 3–4m';
      var lastCleanKey = lastCleanEl ? lastCleanEl.value : '6-12';

      var intervalObj = HOURS_INTERVAL[hours] || HOURS_INTERVAL['6–12 hrs'];
      var priceObj = CANOPY_PRICING[canopy] || CANOPY_PRICING['Medium: 3–4m'];
      var regionObj = REGION_META[region] || REGION_META['Lincolnshire'];
      var elapsedObj = LAST_CLEAN_MONTHS[lastCleanKey] || LAST_CLEAN_MONTHS['over-12'];

      var remaining = intervalObj.months - elapsedObj.elapsed;
      var statusText;
      var statusClass = 'calc-status-pill';
      var windowText;

      if (remaining <= 0) {
        statusText = elapsedObj.elapsed >= intervalObj.months + 3 ? 'Overdue — Urgent' : 'Due Now';
        statusClass = 'calc-status-pill calc-status-pill--urgent';
        windowText = 'Immediate (' + formatMonthYear(0) + ')';
      } else if (remaining <= 2) {
        statusText = 'Due Soon';
        statusClass = 'calc-status-pill calc-status-pill--warn';
        windowText = formatMonthYear(Math.max(1, Math.round(remaining)));
      } else {
        statusText = 'Compliant Window';
        windowText = formatMonthYear(Math.round(remaining));
      }

      var sectorNote = '';
      if (venue === 'Care Home / Hospital' || venue === 'School / College') {
        sectorNote = ' DBS-checked crews & holiday/off-peak windows available.';
      } else if (venue === 'Hotel / Holiday Park' && region === 'Lincolnshire') {
        sectorNote = ' Pre-Easter & late-summer coastal slots recommended.';
      }

      if (outPrice) outPrice.textContent = priceObj.band;
      if (outPriceNote) outPriceNote.textContent = priceObj.note + sectorNote;
      if (outInterval) outInterval.textContent = intervalObj.label;
      if (outDuty) outDuty.textContent = intervalObj.duty;
      if (outWindow) outWindow.textContent = windowText;
      if (outStatus) {
        outStatus.textContent = statusText;
        outStatus.className = statusClass;
      }
      if (outRouteTitle) outRouteTitle.textContent = regionObj.headline;
      if (outRouteBadge) {
        outRouteBadge.textContent = regionObj.badge;
        outRouteBadge.className = regionObj.badgeClass;
      }
      if (outRouteDetail) outRouteDetail.textContent = regionObj.detail;

      if (prefillBtn) {
        var btnText = isWaitlistRegion(region)
          ? 'Pre-fill Waitlist Enquiry '
          : 'Pre-fill Quote Request ';
        prefillBtn.innerHTML =
          btnText + '<span class="btn-arrow btn-arrow--down" aria-hidden="true">&darr;</span>';
      }

      latestState = {
        region: region,
        venue: venue,
        hours: hours,
        canopy: canopy,
        lastClean: elapsedObj.label,
        interval: intervalObj.label,
        band: priceObj.band,
        windowText: windowText,
        statusText: statusText
      };
    }

    if (regionEl) regionEl.addEventListener('change', updateCalculator);
    if (venueEl) venueEl.addEventListener('change', updateCalculator);
    if (canopyEl) canopyEl.addEventListener('change', updateCalculator);
    if (lastCleanEl) lastCleanEl.addEventListener('change', updateCalculator);
    for (var j = 0; j < hoursInputs.length; j++) {
      hoursInputs[j].addEventListener('change', updateCalculator);
    }

    if (prefillBtn) {
      prefillBtn.addEventListener('click', function () {
        var form = document.getElementById('quote-form');
        if (!form) return;

        var receipt = document.getElementById('quote-receipt');
        if (receipt && !receipt.hidden) {
          receipt.hidden = true;
          form.hidden = false;
        }

        var map = [
          ['quote-region', latestState.region],
          ['quote-venue-type', latestState.venue],
          ['quote-hours', latestState.hours],
          ['quote-canopy', latestState.canopy]
        ];
        for (var k = 0; k < map.length; k++) {
          var field = document.getElementById(map[k][0]);
          if (field && map[k][1]) {
            field.value = map[k][1];
            field.dispatchEvent(new Event('change', { bubbles: true }));
          }
        }

        var notesEl = document.getElementById('quote-notes');
        if (notesEl) {
          var extra = calc.dataset.prefillNote ? ' ' + calc.dataset.prefillNote : '';
          var prefix = isWaitlistRegion(latestState.region)
            ? 'Expansion waitlist pre-fill: '
            : 'TR19® Estimate pre-filled: ';
          notesEl.value =
            prefix +
            latestState.interval +
            ' | Band ' +
            latestState.band +
            ' ex VAT | Last clean: ' +
            latestState.lastClean +
            ' | Target window: ' +
            latestState.windowText +
            ' (' +
            latestState.statusText +
            ').' +
            extra;
        }

        var section = document.getElementById('quote-section') || form;
        section.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });

        window.setTimeout(function () {
          var venueInput = document.getElementById('quote-venue-name');
          if (venueInput) venueInput.focus({ preventScroll: true });
        }, prefersReducedMotion ? 10 : 350);
      });
    }

    updateCalculator();
  }

  /* ---------------------------------------------------------
   * 3. Deep-link FAQ <details> opener
   * --------------------------------------------------------- */
  function initFaqAnchors() {
    if (!window.location.hash) return;
    var target;
    try {
      target = document.querySelector(window.location.hash);
    } catch (_err) {
      return;
    }
    if (target && target.tagName === 'DETAILS') {
      target.open = true;
    }
  }

  /* ---------------------------------------------------------
   * 4. B2B Quote Request Form & Confirmation Receipt
   * --------------------------------------------------------- */
  function formatUkPostcode(raw) {
    var cleaned = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (cleaned.length >= 5 && cleaned.length <= 7) {
      return cleaned.slice(0, -3) + ' ' + cleaned.slice(-3);
    }
    return raw.trim().toUpperCase().replace(/\s+/g, ' ');
  }

  function isValidPostcode(val) {
    return /^[A-Z]{1,2}\d[A-Z\d]?\s?\d[A-Z]{2}$/i.test(val.trim());
  }

  function isValidEmail(val) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(val.trim());
  }

  function isValidPhone(val) {
    var digits = val.replace(/[^\d+]/g, '');
    return digits.length >= 10 && digits.length <= 15;
  }

  function generateReference() {
    var year = new Date().getFullYear();
    var chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    var suffix = '';
    for (var i = 0; i < 4; i++) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return 'CFC-' + year + '-' + suffix;
  }

  function setFieldError(inputEl, message) {
    if (!inputEl) return;
    var errId = inputEl.getAttribute('aria-describedby');
    var errEl = null;
    if (errId) {
      var parts = errId.split(/\s+/);
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].indexOf('err-') === 0) {
          errEl = document.getElementById(parts[i]);
          break;
        }
      }
    }
    if (message) {
      inputEl.setAttribute('aria-invalid', 'true');
      if (errEl) errEl.textContent = message;
    } else {
      inputEl.removeAttribute('aria-invalid');
      if (errEl) errEl.textContent = '';
    }
  }

  function initQuoteForm() {
    var form = document.getElementById('quote-form');
    var receipt = document.getElementById('quote-receipt');
    if (!form || !receipt) return;

    var submitBtn = document.getElementById('quote-submit-btn');
    var submitLabelDefault = submitBtn ? submitBtn.innerHTML : 'Request Batched Quote';
    var alertBox = document.getElementById('quote-form-alert');

    var regionEl = document.getElementById('quote-region');
    var venueTypeEl = document.getElementById('quote-venue-type');
    var postcodeEl = document.getElementById('quote-postcode');
    if (form.dataset.defaultRegion && regionEl) {
      regionEl.value = form.dataset.defaultRegion;
    }
    if (form.dataset.defaultVenue && venueTypeEl) {
      venueTypeEl.value = form.dataset.defaultVenue;
    }

    function syncWaitlistButton() {
      if (!submitBtn || !regionEl) return;
      if (isWaitlistRegion(regionEl.value)) {
        submitBtn.innerHTML =
          'Join Expansion Waitlist <span class="btn-arrow btn-arrow--right" aria-hidden="true">&rarr;</span>';
      } else {
        submitBtn.innerHTML = submitLabelDefault;
      }
    }

    if (regionEl) {
      regionEl.addEventListener('change', syncWaitlistButton);
      syncWaitlistButton();
    }

    if (postcodeEl) {
      postcodeEl.addEventListener('blur', function () {
        if (postcodeEl.value.trim().length > 0) {
          postcodeEl.value = formatUkPostcode(postcodeEl.value);
        }
      });
    }

    var trackedFields = form.querySelectorAll('input, select, textarea');
    for (var t = 0; t < trackedFields.length; t++) {
      (function (el) {
        var evt = el.type === 'checkbox' || el.tagName === 'SELECT' ? 'change' : 'input';
        el.addEventListener(evt, function () {
          if (el.getAttribute('aria-invalid') === 'true') {
            setFieldError(el, '');
          }
          if (alertBox && !alertBox.hidden) {
            alertBox.hidden = true;
          }
        });
      })(trackedFields[t]);
    }

    function setLoading(isLoading) {
      if (!submitBtn) return;
      if (isLoading) {
        submitBtn.setAttribute('aria-busy', 'true');
        submitBtn.disabled = true;
        submitBtn.innerHTML =
          '<span class="btn-spinner" aria-hidden="true"></span> Preparing request…';
      } else {
        submitBtn.removeAttribute('aria-busy');
        submitBtn.disabled = false;
        syncWaitlistButton();
      }
    }

    function renderReceipt(payload, refId, isLive) {
      var refNode = document.getElementById('receipt-ref-id');
      var headingNode = document.getElementById('receipt-heading');
      var statusLabel = document.getElementById('receipt-status-label');
      var modeNote = document.getElementById('receipt-mode-note');
      var footerNote = document.getElementById('receipt-footer-note');
      var dl = document.getElementById('receipt-summary');
      var waLink = document.getElementById('receipt-whatsapp-link');
      var waitlist = isWaitlistRegion(payload.region);

      if (refNode) refNode.textContent = refId;
      if (statusLabel) {
        statusLabel.textContent = waitlist
          ? 'Expansion Waitlist Registered'
          : 'Enquiry Summary Ready';
      }
      if (headingNode) {
        headingNode.textContent = waitlist
          ? 'Waitlist Priority Reference Logged'
          : 'Batched Quote Reference Logged';
      }
      if (modeNote) {
        if (isLive) {
          modeNote.textContent = waitlist
            ? 'Your postcode has been logged on our expansion waitlist for ' +
              payload.region.replace(' (Waitlist)', '') +
              '. We will contact you as soon as batched BESA VHR route days open in your corridor.'
            : 'Your enquiry has been transmitted to the ClearFlue dispatch desk. A coordinator will confirm the next batched route date and attending BESA VHR contractor within one working day.';
        } else {
          modeNote.textContent = waitlist
            ? 'Demo preview mode: no live webhook is configured in config.js, so this waitlist request stayed inside your browser. Print this receipt or share it via WhatsApp below to log your ' +
              payload.region.replace(' (Waitlist)', '') +
              ' postcode.'
            : 'Demo preview mode: no live webhook is configured in config.js, so this enquiry stayed inside your browser. Print this receipt or open WhatsApp below to share the pre-filled details.';
        }
      }
      if (footerNote) {
        footerNote.textContent = waitlist
          ? 'Expansion waitlist note: Devon and Norfolk are prioritised by corridor density before weekly route days open. No booking commitment or fee applies.'
          : 'Batched county route note: coordinating 2–3 kitchens on the same postcode corridor removes separate out-of-county mobilisation days. Written quote, scope and post-clean TR19® Grease certificate are issued directly by the attending BESA VHR Approved contractor.';
      }

      if (dl) {
        var rows = [
          ['Contact', payload.name],
          ['Venue / Organisation', payload.venueName],
          ['Postcode', payload.postcode],
          ['Region', payload.region],
          ['Email', payload.email],
          ['Telephone', payload.phone],
          ['Venue Type', payload.venueType],
          ['Daily Cooking Hours', payload.hours],
          ['Canopy Size', payload.canopy],
          ['Preferred Window', payload.preferredWindow],
          ['Indicative Price Band', (CANOPY_PRICING[payload.canopy] || {}).band + ' ex VAT'],
          ['Recommended Interval', (HOURS_INTERVAL[payload.hours] || {}).label]
        ];
        if (payload.notes) {
          rows.push(['Notes / Pre-fill Summary', payload.notes, true]);
        }

        dl.innerHTML = '';
        for (var i = 0; i < rows.length; i++) {
          var item = document.createElement('div');
          if (rows[i][2]) item.className = 'receipt-full';
          var dt = document.createElement('dt');
          dt.textContent = rows[i][0];
          var dd = document.createElement('dd');
          dd.textContent = rows[i][1];
          item.appendChild(dt);
          item.appendChild(dd);
          dl.appendChild(item);
        }
      }

      if (waLink && window.CLEARFLUE_CONFIG) {
        var intent = waitlist ? 'expansion waitlist registration' : 'TR19® quote request';
        var waMsg =
          'Ref ' +
          refId +
          ' — ClearFlue ' +
          intent +
          ' for ' +
          payload.venueName +
          ' (' +
          payload.postcode +
          ', ' +
          payload.region +
          '). ' +
          payload.venueType +
          ', ' +
          payload.canopy +
          ', ' +
          payload.hours +
          '/day. Window: ' +
          payload.preferredWindow +
          '. Contact: ' +
          payload.name +
          ' / ' +
          payload.phone +
          '.';
        waLink.setAttribute(
          'href',
          'https://wa.me/' +
            window.CLEARFLUE_CONFIG.whatsappNumber +
            '?text=' +
            encodeURIComponent(waMsg)
        );
      }

      form.hidden = true;
      receipt.hidden = false;
      receipt.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'start'
      });
      if (headingNode) {
        headingNode.setAttribute('tabindex', '-1');
        headingNode.focus({ preventScroll: true });
      }
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      var nameEl = document.getElementById('quote-name');
      var venueNameEl = document.getElementById('quote-venue-name');
      var emailEl = document.getElementById('quote-email');
      var phoneEl = document.getElementById('quote-phone');
      var hoursEl = document.getElementById('quote-hours');
      var canopyEl = document.getElementById('quote-canopy');
      var windowEl = document.getElementById('quote-window');
      var notesEl = document.getElementById('quote-notes');
      var consentEl = document.getElementById('quote-consent');

      if (nameEl) nameEl.value = nameEl.value.trim();
      if (venueNameEl) venueNameEl.value = venueNameEl.value.trim();
      if (postcodeEl) postcodeEl.value = formatUkPostcode(postcodeEl.value);
      if (emailEl) emailEl.value = emailEl.value.trim();
      if (phoneEl) phoneEl.value = phoneEl.value.trim();
      if (notesEl) notesEl.value = notesEl.value.trim();

      var errors = [];
      function check(el, condition, msg) {
        if (!condition) {
          setFieldError(el, msg);
          errors.push({ el: el, msg: msg });
        } else {
          setFieldError(el, '');
        }
      }

      check(nameEl, nameEl && nameEl.value.length >= 2, 'Please enter your full name.');
      check(
        venueNameEl,
        venueNameEl && venueNameEl.value.length >= 2,
        'Please enter your business, school, care home or venue name.'
      );
      check(
        postcodeEl,
        postcodeEl && isValidPostcode(postcodeEl.value),
        'Please enter a valid UK postcode (for example LN1 1AA or TA1 1AA).'
      );
      check(
        emailEl,
        emailEl && isValidEmail(emailEl.value),
        'Please enter a valid work email address.'
      );
      check(
        phoneEl,
        phoneEl && isValidPhone(phoneEl.value),
        'Please enter a valid UK telephone number (at least 10 digits).'
      );
      check(
        consentEl,
        consentEl && consentEl.checked,
        'Please confirm consent for ClearFlue to route your enquiry to a vetted BESA VHR contractor.'
      );

      if (errors.length > 0) {
        if (alertBox) {
          alertBox.hidden = false;
          alertBox.className = 'form-alert form-alert--error';
          alertBox.textContent =
            'Please check ' +
            errors.length +
            (errors.length === 1 ? ' highlighted field' : ' highlighted fields') +
            ' below before submitting.';
        }
        errors[0].el.focus();
        return;
      }

      if (alertBox) alertBox.hidden = true;

      var refId = generateReference();
      var payload = {
        reference: refId,
        requestType: regionEl && isWaitlistRegion(regionEl.value) ? 'waitlist' : 'quote',
        submittedAt: new Date().toISOString(),
        sourcePage: window.location.pathname,
        name: nameEl.value,
        venueName: venueNameEl.value,
        postcode: postcodeEl.value,
        email: emailEl.value,
        phone: phoneEl.value,
        region: regionEl ? regionEl.value : '',
        venueType: venueTypeEl ? venueTypeEl.value : '',
        hours: hoursEl ? hoursEl.value : '',
        canopy: canopyEl ? canopyEl.value : '',
        preferredWindow: windowEl ? windowEl.value : '',
        notes: notesEl ? notesEl.value : '',
        consentGiven: true
      };

      var webhookUrl =
        window.CLEARFLUE_CONFIG && typeof window.CLEARFLUE_CONFIG.webhookUrl === 'string'
          ? window.CLEARFLUE_CONFIG.webhookUrl.trim()
          : '';

      setLoading(true);

      if (webhookUrl) {
        fetch(webhookUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        })
          .then(function (res) {
            if (!res.ok) {
              throw new Error('Request returned status ' + res.status);
            }
            setLoading(false);
            renderReceipt(payload, refId, true);
          })
          .catch(function () {
            setLoading(false);
            if (alertBox) {
              var useSomerset =
                regionEl && regionEl.value === 'Somerset' && window.CLEARFLUE_CONFIG.somersetPhoneDisplay;
              var phoneDisp = window.CLEARFLUE_CONFIG
                ? useSomerset
                  ? window.CLEARFLUE_CONFIG.somersetPhoneDisplay
                  : window.CLEARFLUE_CONFIG.phoneDisplay
                : '01522 000 000';
              alertBox.hidden = false;
              alertBox.className = 'form-alert form-alert--error';
              alertBox.textContent =
                'We could not reach the enquiry server right now. Nothing was lost — please try again, or call ' +
                phoneDisp +
                ' / use the WhatsApp Quote Desk beside this form.';
            }
          });
      } else {
        window.setTimeout(function () {
          setLoading(false);
          renderReceipt(payload, refId, false);
        }, prefersReducedMotion ? 40 : 280);
      }
    });

    var printBtn = document.getElementById('receipt-print-btn');
    if (printBtn) {
      window.addEventListener('afterprint', function () {
        document.body.classList.remove('printing-receipt');
      });
      printBtn.addEventListener('click', function () {
        document.body.classList.add('printing-receipt');
        window.print();
      });
    }

    var resetBtn = document.getElementById('receipt-reset-btn');
    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        receipt.hidden = true;
        form.hidden = false;
        form.reset();
        if (form.dataset.defaultRegion && regionEl) {
          regionEl.value = form.dataset.defaultRegion;
        }
        if (form.dataset.defaultVenue && venueTypeEl) {
          venueTypeEl.value = form.dataset.defaultVenue;
        }
        syncWaitlistButton();
        document.body.classList.remove('printing-receipt');
        var nameInput = document.getElementById('quote-name');
        if (nameInput) nameInput.focus();
      });
    }
  }

  function init() {
    initMobileNav();
    initCalculator();
    initFaqAnchors();
    initQuoteForm();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
