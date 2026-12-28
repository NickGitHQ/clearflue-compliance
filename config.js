/**
 * ClearFlue Compliance — Central Launch Configuration
 *
 * Edit ONLY this file to switch from demo preview to live production details.
 * Every page reads phone numbers, email, WhatsApp routing, statutory IDs, and
 * optional form webhook endpoint from window.CLEARFLUE_CONFIG at load time.
 *
 * Regional telephone tip: swap both numbers for a single national 0330 number
 * if you prefer one shared UK dispatch desk for Lincolnshire and Somerset.
 */
(function () {
  'use strict';

  var config = {
    brandName: 'ClearFlue Compliance',
    domain: 'https://clearfluecompliance.co.uk',
    phoneDisplay: '01522 000 000',
    phoneHref: 'tel:+441522000000',
    somersetPhoneDisplay: '01823 000 000',
    somersetPhoneHref: 'tel:+441823000000',
    email: 'quotes@clearfluecompliance.co.uk',
    whatsappNumber: '447700900000',
    whatsappLabel: 'WhatsApp Quote Desk',
    companyStatus: 'Company No. [Pending Incorporation]',
    icoNumber: 'ICO Tier 1 [Pending]',

    /**
     * Drop-in webhook endpoint for quote form submissions (POST JSON).
     * Examples:
     *   Formspree: 'https://formspree.io/f/yourFormId'
     *   Web3Forms: 'https://api.web3forms.com/submit'
     *   Make / Zapier / n8n webhook URL
     * Leave empty ('') to run in interactive demo receipt mode.
     */
    webhookUrl: '',

    noticeBanner:
      'Demo Preview — Swap placeholder contact details and webhook URL inside config.js before launch.'
  };

  window.CLEARFLUE_CONFIG = config;

  function hydrateConfigBindings() {
    var nodes;
    var i;
    var el;

    nodes = document.querySelectorAll('[data-config-phone]');
    for (i = 0; i < nodes.length; i++) {
      nodes[i].textContent = config.phoneDisplay;
    }

    nodes = document.querySelectorAll('[data-config-phone-href]');
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i];
      if (el.tagName === 'A') {
        el.setAttribute('href', config.phoneHref);
      }
    }

    nodes = document.querySelectorAll('[data-config-somerset-phone]');
    for (i = 0; i < nodes.length; i++) {
      nodes[i].textContent = config.somersetPhoneDisplay;
    }

    nodes = document.querySelectorAll('[data-config-somerset-phone-href]');
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i];
      if (el.tagName === 'A') {
        el.setAttribute('href', config.somersetPhoneHref);
      }
    }

    nodes = document.querySelectorAll('[data-config-email]');
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i];
      el.textContent = config.email;
      if (el.tagName === 'A') {
        el.setAttribute('href', 'mailto:' + config.email);
      }
    }

    nodes = document.querySelectorAll('[data-config-whatsapp]');
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i];
      var presetMsg =
        el.getAttribute('data-whatsapp-message') ||
        'Hello ClearFlue Compliance — I would like to check the next batched TR19® Grease route for my kitchen.';
      if (el.tagName === 'A') {
        el.setAttribute(
          'href',
          'https://wa.me/' + config.whatsappNumber + '?text=' + encodeURIComponent(presetMsg)
        );
      }
      if (!el.hasAttribute('data-keep-label')) {
        el.textContent = config.whatsappLabel;
      }
    }

    nodes = document.querySelectorAll('[data-config-company]');
    for (i = 0; i < nodes.length; i++) {
      nodes[i].textContent = config.companyStatus;
    }

    nodes = document.querySelectorAll('[data-config-ico]');
    for (i = 0; i < nodes.length; i++) {
      nodes[i].textContent = config.icoNumber;
    }

    nodes = document.querySelectorAll('[data-config-notice]');
    for (i = 0; i < nodes.length; i++) {
      el = nodes[i];
      var textTarget = el.querySelector('[data-config-notice-text]') || el;
      textTarget.textContent = config.noticeBanner;
      try {
        if (window.sessionStorage && window.sessionStorage.getItem('cfc_notice_dismissed') === '1') {
          el.hidden = true;
        }
      } catch (_err) {
        /* ignore storage restrictions */
      }
    }

    nodes = document.querySelectorAll('[data-dismiss-notice]');
    for (i = 0; i < nodes.length; i++) {
      nodes[i].addEventListener('click', function () {
        var bar = this.closest('[data-config-notice]');
        if (bar) {
          bar.hidden = true;
        }
        try {
          if (window.sessionStorage) {
            window.sessionStorage.setItem('cfc_notice_dismissed', '1');
          }
        } catch (_err) {
          /* ignore storage restrictions */
        }
      });
    }
  }

  window.CLEARFLUE_CONFIG.hydrate = hydrateConfigBindings;

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', hydrateConfigBindings);
  } else {
    hydrateConfigBindings();
  }
})();
