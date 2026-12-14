// ==UserScript==
// @name         HDBits - Open External Links in New Tabs
// @version      1.0.0
// @description  Open external links in a new tab, bypassing HDBits redirects.
// @author       Audionut
// @match        https://hdbits.org/*
// @grant        none
// @run-at       document-start
// ==/UserScript==

(function () {
    'use strict';

    function openExternalLinkInNewTab(event) {
        const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
        if (!link) return;

        let url;
        try {
            url = new URL(link.href, document.baseURI);
        } catch {
            return;
        }

        if (!['http:', 'https:'].includes(url.protocol)) return;
        const isHdbits = url.hostname === 'hdbits.org' || url.hostname.endsWith('.hdbits.org');
        const isRedirect = url.hostname === 'hdbits.org' && url.pathname === '/redir.php' && url.searchParams.has('url');
        if (isHdbits && !isRedirect) return;

        if (isRedirect) {
            try {
                const bytes = Uint8Array.from(atob(url.searchParams.get('url')), char => char.charCodeAt(0));
                const destination = new URL(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
                if (!['http:', 'https:'].includes(destination.protocol)) return;
                link.href = destination.href;
            } catch {
                // Keep the original redirect when its destination cannot be decoded.
            }
        }

        link.target = '_blank';
        link.relList.add('noopener', 'noreferrer');
    }

    document.addEventListener('click', openExternalLinkInNewTab, true);
    document.addEventListener('auxclick', openExternalLinkInNewTab, true);
})();
