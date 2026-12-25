/**
 * El Catecismo Bautista - Main JavaScript
 */

(function () {
    'use strict';

    // Google Analytics helper
    function trackEvent(eventName, params) {
        if (typeof gtag === 'function') {
            gtag('event', eventName, params);
        }
    }

    // Theme Toggle
    function initThemeToggle() {
        const toggle = document.getElementById('theme-toggle');
        if (!toggle) return;

        toggle.addEventListener('click', function () {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);

            // Track theme change
            trackEvent('theme_toggle', { theme: newTheme });
        });
    }

    // Keyboard Navigation
    function initKeyboardNav() {
        document.addEventListener('keydown', function (e) {
            // Only on question pages
            const prevLink = document.querySelector('.nav-prev');
            const nextLink = document.querySelector('.nav-next');

            if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
            if (e.key === 'ArrowLeft' && prevLink && !isInputFocused()) {
                trackEvent('keyboard_nav', { direction: 'previous' });
                prevLink.click();
            } else if (e.key === 'ArrowRight' && nextLink && !isInputFocused()) {
                trackEvent('keyboard_nav', { direction: 'next' });
                nextLink.click();
            }
        });
    }

    function isInputFocused() {
        const active = document.activeElement;
        return (
            active &&
            (active.tagName === 'INPUT' ||
                active.tagName === 'TEXTAREA' ||
                active.isContentEditable)
        );
    }

    // Open the section named in the address (links from the search page)
    function initHashHandler() {
        const target = location.hash && document.getElementById(location.hash.slice(1));
        if (target && target.tagName === 'DETAILS') {
            target.open = true;
            target.scrollIntoView();
        }
    }

    // Cookie Consent
    function initCookieConsent() {
        const banner = document.getElementById('cookie-consent');
        const acceptBtn = document.getElementById('cookie-accept');
        const rejectBtn = document.getElementById('cookie-reject');

        if (!banner) return;

        // Check if user already made a choice
        const consent = localStorage.getItem('cookie-consent');
        if (consent) return;

        // Show banner
        banner.hidden = false;

        // Accept button
        acceptBtn.addEventListener('click', function () {
            localStorage.setItem('cookie-consent', 'accepted');
            banner.hidden = true;

            // Load Google Analytics
            if (typeof loadGoogleAnalytics === 'function') {
                loadGoogleAnalytics();
            }
        });

        // Reject button
        rejectBtn.addEventListener('click', function () {
            localStorage.setItem('cookie-consent', 'rejected');
            banner.hidden = true;
        });
    }

    // Initialize
    document.addEventListener('DOMContentLoaded', function () {
        initThemeToggle();
        initKeyboardNav();
        initHashHandler();
        initCookieConsent();
    });
})();
