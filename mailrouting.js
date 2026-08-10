// ============================================================
// mailrouting.js — Email Routing for Al-Shaan Travels (Gmail Only)
// ============================================================

(function () {
    const COMPANY_EMAIL = 'astshafi@gmail.com';

    function openAlShaanMail(options) {
        if (options && options.event) {
            options.event.preventDefault();
        }

        const subject = options && options.subject ? options.subject : 'Enquiry — Al-Shaan Travels';
        const body = options && options.body ? options.body : 'Hello Al-Shaan Travels,\n\nI would like to enquire about your services.\n\nPlease contact me with availability and pricing.\n\nThank you.';

        // Gmail compose URL (works on mobile & desktop, avoids Workspace redirect)
        const gmailUrl =
            `https://mail.google.com/mail/u/0/?view=cm&fs=1&to=${encodeURIComponent(COMPANY_EMAIL)}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

        window.open(gmailUrl, '_blank');
    }

    window.openAlShaanMail = openAlShaanMail;

    console.log('✦ Al-Shaan Travels — Gmail routing loaded');
    console.log('✦ Email: ' + COMPANY_EMAIL);
})();