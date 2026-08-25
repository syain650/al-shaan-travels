(function () {
    const ANALYTICS_KEY = 'ast_conversion_events';

    const ASTAnalytics = {
        track: function (eventName, eventParams = {}) {
            const timestamp = new Date().toISOString();
            const payload = {
                event: eventName,
                timestamp: timestamp,
                params: eventParams,
                url: window.location.href,
                referrer: document.referrer || 'direct'
            };

            console.log(`📊 [AST Analytics] Event: "${eventName}"`, payload);

            try {
                const logs = JSON.parse(localStorage.getItem(ANALYTICS_KEY)) || [];
                logs.push(payload);
                if (logs.length > 50) logs.shift();
                localStorage.setItem(ANALYTICS_KEY, JSON.stringify(logs));
            } catch (err) {
                console.warn('⚠️ LocalStorage is disabled, bypassing analytics persistency.');
            }

            if (typeof window.gtag === 'function') {
                window.gtag('event', eventName, eventParams);
            }
        },

        getEventsLogs: function () {
            try {
                return JSON.parse(localStorage.getItem(ANALYTICS_KEY)) || [];
            } catch (err) {
                return [];
            }
        }
    };

    document.addEventListener('DOMContentLoaded', () => {
        document.body.addEventListener('click', (e) => {
            const anchor = e.target.closest('a');
            if (!anchor) return;

            const href = anchor.getAttribute('href') || '';
            const text = (anchor.textContent || anchor.getAttribute('aria-label') || '').trim();

            if (href.startsWith('tel:')) {
                ASTAnalytics.track('Phone Link Click', {
                    phoneNumber: href.replace('tel:', ''),
                    buttonText: text,
                    elementId: anchor.id || 'none'
                });
            }

            else if (href.includes('wa.me') || href.includes('whatsapp.com')) {
                ASTAnalytics.track('WhatsApp Redirect Click', {
                    buttonText: text,
                    elementId: anchor.id || 'none'
                });
            }

            else if (href.startsWith('mailto:') || href.includes('mail.google.com')) {
                ASTAnalytics.track('Email Client Compose Click', {
                    buttonText: text,
                    elementId: anchor.id || 'none'
                });
            }
        });

        document.querySelectorAll('form').forEach(form => {
            form.addEventListener('submit', (e) => {
                ASTAnalytics.track('Form Submission Clicked', {
                    formId: form.id || 'unidentified'
                });
            });
        });
    });

    window.ASTAnalytics = ASTAnalytics;
    console.log('✦ Al Shaan Travels — Analytics converter module active');
})();
