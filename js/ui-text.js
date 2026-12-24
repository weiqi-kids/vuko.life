// Interface strings that never made it into i18n/*.json (device test, keyboard
// help, tutorial, progress panel). They used to be hard-coded in one language:
// English visitors saw Chinese test messages, Chinese visitors an English panel.
// Chinese pages get Chinese, every other language falls back to English.
const UI_TEXT = {
    en: {
        testing: 'Testing...', micTesting: 'Testing the microphone...', micOk: 'Microphone is working',
        micLow: 'Microphone level is too low', micFail: 'Microphone unavailable', left: 'Playing in the left ear...',
        right: 'Playing in the right ear...', testDone: 'Device test finished',
        demoStatus: 'Demo: a steady beat without the microphone',
        help: { title: 'Keyboard shortcuts', toggle: 'Start / stop', stop: 'Stop', dark: 'Light / dark', show: 'Show this list', esc: 'Close', close: 'Close' },
        tracker: { title: 'Your progress', currentSession: 'This session', todayTime: 'Today', streak: 'Streak', totalTime: 'Total', days: 'days' }
    },
    'zh-tw': {
        testing: '測試中...', micTesting: '麥克風測試中...', micOk: '麥克風正常',
        micLow: '麥克風音量過低', micFail: '無法使用麥克風', left: '左聲道測試中...',
        right: '右聲道測試中...', testDone: '設備測試完成',
        demoStatus: '試聽：不使用麥克風，播放固定拍頻',
        help: { title: '鍵盤快捷鍵', toggle: '開始／停止', stop: '停止', dark: '切換深淺色', show: '顯示此說明', esc: '關閉說明', close: '關閉' },
        tracker: { title: '使用紀錄', currentSession: '這一次', todayTime: '今天', streak: '連續天數', totalTime: '累計', days: '天' },
        onboarding: {
            welcome: { title: '認識 Vuko', text: '選一種模式，Vuko 會用雙耳拍頻播放對應的頻率。' },
            step1: { title: '1. 戴上耳機', text: '左右耳要聽到不同的頻率，所以需要雙聲道耳機。' },
            step2: { title: '2. 選背景音樂', text: '可以搜尋線上音庫，也可以用自己裝置裡的音檔。' },
            step3: { title: '3. 按下播放', text: '允許麥克風後，拍頻會跟著呼吸調整。不允許也能播放固定拍頻。' },
            buttons: { next: '下一步', prev: '上一步', skip: '略過', start: '開始使用', tryDemo: '先試聽', gotIt: '知道了' },
            demo: { indicator: '試聽中', upgrade: '改用完整功能' }
        }
    },
    'zh-cn': {
        testing: '测试中...', micTesting: '麦克风测试中...', micOk: '麦克风正常',
        micLow: '麦克风音量过低', micFail: '无法使用麦克风', left: '左声道测试中...',
        right: '右声道测试中...', testDone: '设备测试完成',
        demoStatus: '试听：不使用麦克风，播放固定拍频',
        help: { title: '键盘快捷键', toggle: '开始／停止', stop: '停止', dark: '切换深浅色', show: '显示此说明', esc: '关闭说明', close: '关闭' },
        tracker: { title: '使用记录', currentSession: '这一次', todayTime: '今天', streak: '连续天数', totalTime: '累计', days: '天' },
        onboarding: {
            welcome: { title: '认识 Vuko', text: '选一种模式，Vuko 会用双耳拍频播放对应的频率。' },
            step1: { title: '1. 戴上耳机', text: '左右耳要听到不同的频率，所以需要双声道耳机。' },
            step2: { title: '2. 选背景音乐', text: '可以搜索线上音库，也可以用自己设备里的音频。' },
            step3: { title: '3. 按下播放', text: '允许麦克风后，拍频会跟着呼吸调整。不允许也能播放固定拍频。' },
            buttons: { next: '下一步', prev: '上一步', skip: '跳过', start: '开始使用', tryDemo: '先试听', gotIt: '知道了' },
            demo: { indicator: '试听中', upgrade: '改用完整功能' }
        }
    }
};
UI_TEXT['zh-hk'] = UI_TEXT['zh-tw'];

function uiText() {
    const lang = String(window.PAGE_LANGUAGE || 'en').toLowerCase();
    return UI_TEXT[lang] || UI_TEXT.en;
}

// i18n strings carry emoji ("🎶 Start"); the design uses none, so drop them on
// output. Same rule as plain() in .github/scripts/prerender_content.py.
function plain(text) {
    return String(text || '').replace(/[\u{1F000}-\u{1FAFF}⌀-⏿☀-➿⬀-⯿️‍]+\s*/gu, '').trim();
}
