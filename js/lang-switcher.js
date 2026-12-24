// P2-4: 語言切換器
(function() {
    const LANGUAGES = [
        { code: 'zh-tw', name: '繁體中文' },
        { code: 'zh-cn', name: '简体中文' },
        { code: 'zh-hk', name: '香港中文' },
        { code: 'en', name: 'English' },
        { code: 'ja', name: '日本語' },
        { code: 'ko', name: '한국어' },
        { code: 'es', name: 'Español' },
        { code: 'pt', name: 'Português' },
        { code: 'fr-fr', name: 'Français' },
        { code: 'de-de', name: 'Deutsch' },
        { code: 'ru', name: 'Русский' },
        { code: 'ar', name: 'العربية' },
        { code: 'hi', name: 'हिन्दी' },
        { code: 'th', name: 'ไทย' },
        { code: 'vi', name: 'Tiếng Việt' },
        { code: 'id', name: 'Indonesia' },
        { code: 'ms', name: 'Melayu' },
        { code: 'tr', name: 'Türkçe' },
        { code: 'pl', name: 'Polski' },
        { code: 'uk', name: 'Українська' },
        { code: 'he', name: 'עברית' },
        { code: 'bn', name: 'বাংলা' },
        { code: 'ta', name: 'தமிழ்' },
        { code: 'pa', name: 'ਪੰਜਾਬੀ' },
        { code: 'my', name: 'မြန်မာ' },
        { code: 'sw', name: 'Kiswahili' },
        { code: 'fr-ca', name: 'Français (CA)' },
        { code: 'fr-be', name: 'Français (BE)' },
        { code: 'de-at', name: 'Deutsch (AT)' },
        { code: 'de-ch', name: 'Deutsch (CH)' }
    ];

    function getCurrentLang() {
        const path = window.location.pathname;
        const match = path.match(/\/app\/([a-z]{2}(?:-[a-z]{2})?)\./i);
        return match ? match[1].toLowerCase() : 'en'; // 首頁 / 是英文版，網址沒有 /app/<lang>
    }

    function switchLanguage(langCode) {
        // 一律用絕對路徑：首頁網址是 /，用取代的方式換不到語言頁
        window.location.href = `/app/${langCode}.html`;
    }

    function createSwitcher() {
        const currentLang = getCurrentLang();
        const currentLangObj = LANGUAGES.find(l => l.code === currentLang) || LANGUAGES[0];

        const container = document.createElement('div');
        container.className = 'lang-switcher';
        container.innerHTML = `
            <button class="lang-switcher-btn" id="langSwitcherBtn" aria-label="Switch language" aria-expanded="false" aria-controls="langDropdown">
                <span class="lang-code">${currentLangObj.name}</span>
            </button>
            <div class="lang-dropdown" id="langDropdown">
                ${LANGUAGES.map(lang => `
                    <button class="lang-option ${lang.code === currentLang ? 'active' : ''}" data-lang="${lang.code}">
                        <span class="lang-name">${lang.name}</span>
                    </button>
                `).join('')}
            </div>
        `;

        (document.getElementById('barTools') || document.body).prepend(container);

        // 綁定事件
        const btn = document.getElementById('langSwitcherBtn');
        const dropdown = document.getElementById('langDropdown');

        btn.addEventListener('click', function(e) {
            e.stopPropagation();
            btn.setAttribute('aria-expanded', dropdown.classList.toggle('visible') ? 'true' : 'false');
        });

        dropdown.addEventListener('click', function(e) {
            const option = e.target.closest('.lang-option');
            if (option) {
                const lang = option.dataset.lang;
                if (lang !== currentLang) {
                    switchLanguage(lang);
                }
                dropdown.classList.remove('visible');
            }
        });

        // 點擊外部關閉
        const close = function() {
            dropdown.classList.remove('visible');
            btn.setAttribute('aria-expanded', 'false');
        };
        document.addEventListener('click', close);
        document.addEventListener('keydown', function(e) { if (e.key === 'Escape') close(); });
    }

    // Defer switcher creation to avoid blocking main thread
    if ('requestIdleCallback' in window) {
        requestIdleCallback(createSwitcher, { timeout: 2000 });
    } else {
        setTimeout(createSwitcher, 100);
    }
})();
