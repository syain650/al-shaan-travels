// ============================================================
// analytics.js — Analytics and Conversion Event Tracker (AST Rental)
// ============================================================

(function () {
    const ANALYTICS_KEY = 'ast_conversion_events';

    // Core Analytics namespace definition
    const ASTAnalytics = {
        /**
         * Track custom events to Gtag and local storage
         * @param {string} eventName 
         * @param {Object} eventParams 
         */
        track: function (eventName, eventParams = {}) {
            const timestamp = new Date().toISOString();
            const payload = {
                event: eventName,
                timestamp: timestamp,
                params: eventParams,
                url: window.location.href,
                referrer: document.referrer || 'direct'
            };

            // 1. Log to Console for developers
            console.log(`📊 [AST Analytics] Event: "${eventName}"`, payload);

            // 2. Save event in local storage (for demonstration / admin metrics)
            try {
                const logs = JSON.parse(localStorage.getItem(ANALYTICS_KEY)) || [];
                logs.push(payload);
                // Cap log arrays to preserve memory
                if (logs.length > 50) logs.shift();
                localStorage.setItem(ANALYTICS_KEY, JSON.stringify(logs));
            } catch (err) {
                console.warn('⚠️ LocalStorage is disabled, bypassing analytics persistency.');
            }

            // 3. Fallback/Target GA4 Gtag Trigger
            if (typeof window.gtag === 'function') {
                window.gtag('event', eventName, eventParams);
            }
        },

        /**
         * Return stored conversion activities list
         */
        getEventsLogs: function () {
            try {
                return JSON.parse(localStorage.getItem(ANALYTICS_KEY)) || [];
            } catch (err) {
                return [];
            }
        }
    };

    // Auto-hook click listeners for mobile sticky bars, phone lines, and CTA buttons
    document.addEventListener('DOMContentLoaded', () => {
        // Attach click listeners for outbound links
        document.body.addEventListener('click', (e) => {
            const anchor = e.target.closest('a');
            if (!anchor) return;

            const href = anchor.getAttribute('href') || '';
            const text = (anchor.textContent || anchor.getAttribute('aria-label') || '').trim();

            // Track phone clicks
            if (href.startsWith('tel:')) {
                ASTAnalytics.track('Phone Link Click', {
                    phoneNumber: href.replace('tel:', ''),
                    buttonText: text,
                    elementId: anchor.id || 'none'
                });
            }

            // Track WhatsApp clicks
            else if (href.includes('wa.me') || href.includes('whatsapp.com')) {
                ASTAnalytics.track('WhatsApp Redirect Click', {
                    buttonText: text,
                    elementId: anchor.id || 'none'
                });
            }

            // Track email clicks
            else if (href.startsWith('mailto:') || href.includes('mail.google.com')) {
                ASTAnalytics.track('Email Client Compose Click', {
                    buttonText: text,
                    elementId: anchor.id || 'none'
                });
            }

            // Track sticky bottom action triggers
            else if (anchor.classList.contains('sticky-action-item')) {
                ASTAnalytics.track('Sticky Mobile Action Click', {
                    action: text,
                    elementId: anchor.id || 'none'
                });
            }
        });

        // Auto-hook forms submitting directly on all pages
        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', (e) => {
                ASTAnalytics.track('Form Submission Clicked', {
                    formId: form.id || 'unidentified'
                });
            });
        });
    });

    // Make utility global
    window.ASTAnalytics = ASTAnalytics;
    console.log('✦ AST Rental — Analytics converter module active');
})();
