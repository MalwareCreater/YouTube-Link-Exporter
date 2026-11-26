// ==UserScript==
// @name         YouTube Link Exporter
// @namespace    http://tampermonkey.net
// @version      0.9
// @description  Extract YouTube Video ID on Ctrl+Q, open localhost URL, and show persistent banner
// @author       You
// @match        https://www.youtube.com/*
// @run-at       document-idle
// @grant        none
// ==/UserScript==

//console.log('=== [YT SCRIPT] INJECTED SUCCESSFULLY ===');

(function() {
    'use strict';

    function getVideoId() {
        const url = new URL(window.location.href);
        const path = url.pathname;

        // Regular video (/watch?v=VIDEO_ID)
        if (path.startsWith('/watch')) {
            return url.searchParams.get('v');
        }

        // Shorts (/shorts/VIDEO_ID)
        if (path.startsWith('/shorts/')) {
            return path.split('/')[2] || null; //,shorts,VNQA7WFJIWM https://www.youtube.com/shorts/c7UuyHylskc
        }

        return null;
    }

    function showBanner(text) {
        if (!document.body) return;

        let box = document.getElementById('yt-test-popup');
        let label = document.getElementById('yt-test-popup-text');

        if (!box) {
            box = document.createElement('div');
            box.id = 'yt-test-popup';
            Object.assign(box.style, {
                position: 'fixed',
                top: '80px',
                right: '20px',
                zIndex: '2147483647',
                background: '#cc0000',
                color: '#ffffff',
                padding: '10px 14px',
                borderRadius: '8px',
                fontSize: '15px',
                fontFamily: 'Roboto, Arial, sans-serif',
                fontWeight: 'bold',
                boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
            });

            label = document.createElement('span');
            label.id = 'yt-test-popup-text';

            const closeBtn = document.createElement('span');
            closeBtn.textContent = '✕';
            Object.assign(closeBtn.style, {
                cursor: 'pointer',
                fontSize: '16px',
                lineHeight: '1',
                padding: '2px 6px',
                borderRadius: '4px'
            });
            closeBtn.title = 'Close';
            closeBtn.addEventListener('click', () => box.remove());

            box.appendChild(label);
            box.appendChild(closeBtn);
            document.body.appendChild(box);
        }

        label.textContent = text;
    }

    function openTargetUrl(videoId) {
        // Fixed URL syntax: added '/?' after port 2551 so Chrome doesn't block it
        const targetUrl = `http://localhost:3000/?s=${encodeURIComponent(videoId)}`;

        if (typeof GM_openInTab === 'function') {
            GM_openInTab(targetUrl, { active: true });
        } else {
            window.open(targetUrl, '_blank', 'noopener,noreferrer');
        }
    }

    document.addEventListener('keydown', function(e) {
        if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && e.key.toLowerCase() === 'q') {
            const tag = document.activeElement.tagName;
            if (tag === 'INPUT' || tag === 'TEXTAREA' || document.activeElement.isContentEditable) {
                return;
            }

            const videoId = getVideoId();
            if (videoId) {
                e.preventDefault();
                showBanner('Opening: ' + videoId);
                openTargetUrl(videoId);
                showBanner('Opened: ' + videoId);
            }
        }
    });
})();
