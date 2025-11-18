// ===== 데이터 및 설정 =====
const colorPalettes = {
    background: ['#667eea', '#f093fb', '#00c6ff', '#ff6b6b', '#11998e', '#ffeaa7', '#2c3e50', '#1a1a2e', '#ee0979', '#764ba2', '#0072ff', '#38ef7d', '#feca57', '#fab1a0', '#34495e', '#dfe6e9'],
    text: ['#ffffff', '#000000', '#333333', '#ffff00', '#00ff88', '#ff6b6b', '#667eea', '#2d3436', '#f5f5f5', '#1a1a1a', '#feca57', '#00c6ff', '#ee0979', '#38ef7d', '#fab1a0', '#764ba2'],
    stroke: ['#000000', '#ffffff', '#333333', '#ffff00', '#ff0000', '#00ff00', '#0000ff', '#ff6b6b', '#667eea', '#2c3e50', '#1a1a2e', '#764ba2', '#ee0979', '#38ef7d', '#fab1a0', '#feca57'],
    border: ['#ffffff', '#000000', '#667eea', '#f093fb', '#ff6b6b', '#feca57', '#00c6ff', '#38ef7d', '#764ba2', '#2c3e50', '#ffff00', '#00ff88', '#ee0979', '#fab1a0', '#1a1a2e', '#dfe6e9']
};

// 프로페셔널 검증된 디자인 템플릿 (유명 플랫폼 레퍼런스)
const templates = {
    // 1. Notion 스타일 - 깔끔하고 모던한 디자인
    modern: { 
        bgColor: '#ffffff', 
        textColor: '#37352f', 
        gradient: false, 
        fontFamily: "'Noto Sans KR', sans-serif", 
        fontWeight: '700',
        canvasBorder: true,
        borderColor: '#e9e9e7',
        borderWidth: 2
    },
    
    // 2. Vercel 스타일 - 블랙 바탕에 흰색 텍스트
    gradient: { 
        bgColor: '#000000', 
        textColor: '#ffffff', 
        gradient: false, 
        fontFamily: "'Gothic A1', sans-serif", 
        fontWeight: '700'
    },
    
    // 3. Linear 스타일 - 퍼플 그라디언트
    minimal: { 
        bgColor: '#5e6ad2', 
        textColor: '#ffffff', 
        gradient: true, 
        gradientColor: '#8b5cf6', 
        fontFamily: "'Noto Sans KR', sans-serif", 
        fontWeight: '700'
    },
    
    // 4. Stripe 스타일 - 딥 블루 그라디언트
    bold: { 
        bgColor: '#0a2540', 
        textColor: '#ffffff', 
        gradient: true, 
        gradientColor: '#635bff', 
        fontFamily: "'Gothic A1', sans-serif", 
        fontWeight: '700'
    },
    
    // 5. Spotify 스타일 - 그린 포인트
    ocean: { 
        bgColor: '#191414', 
        textColor: '#1db954', 
        gradient: false, 
        fontFamily: "'Black Han Sans', sans-serif", 
        fontWeight: '400',
        textStroke: false
    },
    
    // 6. YouTube 스타일 - 레드 포인트
    sunset: { 
        bgColor: '#ffffff', 
        textColor: '#ff0000', 
        gradient: false, 
        fontFamily: "'Noto Sans KR', sans-serif", 
        fontWeight: '700',
        canvasBorder: true,
        borderColor: '#f1f1f1',
        borderWidth: 20
    },
    
    // 7. Figma 스타일 - 다크 모드
    neon: { 
        bgColor: '#1e1e1e', 
        textColor: '#ffffff', 
        gradient: false, 
        fontFamily: "'Gothic A1', sans-serif", 
        fontWeight: '700'
    },
    
    // 8. Dribbble 스타일 - 핑크 그라디언트
    pastel: { 
        bgColor: '#ea4c89', 
        textColor: '#ffffff', 
        gradient: true, 
        gradientColor: '#f082ac', 
        fontFamily: "'Jua', sans-serif", 
        fontWeight: '400'
    },
    
    // 9. Medium 스타일 - 클래식 블랙앤화이트
    vintage: { 
        bgColor: '#ffffff', 
        textColor: '#242424', 
        gradient: false, 
        fontFamily: "'Noto Serif KR', serif", 
        fontWeight: '700',
        canvasBorder: true,
        borderColor: '#242424',
        borderWidth: 3
    },
    
    // 10. Discord 스타일 - 블러플 컬러
    dark: { 
        bgColor: '#5865f2', 
        textColor: '#ffffff', 
        gradient: true, 
        gradientColor: '#7289da', 
        fontFamily: "'Noto Sans KR', sans-serif", 
        fontWeight: '700'
    },
    
    // 11. Slack 스타일 - 멀티컬러 보더
    nature: { 
        bgColor: '#ffffff', 
        textColor: '#1d1c1d', 
        gradient: false, 
        fontFamily: "'Gothic A1', sans-serif", 
        fontWeight: '700',
        canvasBorder: true,
        borderColor: '#e01e5a',
        borderWidth: 8
    },
    
    // 12. Netflix 스타일 - 다크 레드
    candy: { 
        bgColor: '#000000', 
        textColor: '#e50914', 
        gradient: false, 
        fontFamily: "'Black Han Sans', sans-serif", 
        fontWeight: '400',
        textStroke: false
    }
};

const ratios = { 
    '1:1': [800, 800], 
    '9:16': [864, 1536], 
    '3:4': [864, 1152], 
    '4:3': [1152, 864], 
    '16:9': [1536, 864] 
};

// 감정표현 이모지 18종 (9종 추가)
const emojis = [
    '😀', '😊', '😍', '🥰', '😎', '🤩', '😭', '🤔', '😱', // 감정표현 9종
    '🤗', '🥳', '😅', '🤭', '😏', '🥺', '😤', '🤯', '😇', // 감정표현 추가 9종
    '✨', '🔥', '💡', '🎉', '❤️', '🚀', '🌟', '👍', '💯', 
    '🎯', '💬', '📚', '✅', '🔔', '🎨'
];

let currentTemplate = 'modern';
let currentRatio = '1:1';
let saveTimer = null;

// Undo 기능을 위한 히스토리 관리
let historyStack = [];
let historyIndex = -1;
const MAX_HISTORY = 50;
let isRestoringHistory = false;

function saveToHistory() {
    if (isRestoringHistory) return;
    
    const state = {
        template: currentTemplate,
        ratio: currentRatio,
        text: val('thumbnailText'),
        bgColor: val('bgColor'),
        textColor: val('textColor'),
        fontFamily: val('fontFamily'),
        fontSize: val('fontSizeScale'),
        hasStroke: $('textStroke').checked,
        strokeColor: val('strokeColor'),
        strokeWidth: val('strokeWidth'),
        hasBorder: $('canvasBorder').checked,
        borderColor: val('borderColor'),
        borderWidth: val('borderWidth'),
        textAlign: val('textAlign') || 'center',
        textVerticalAlign: val('textVerticalAlign') || 'middle',
        textRotation: val('textRotation') || 0
    };
    
    // 현재 인덱스 이후의 히스토리 제거 (새로운 변경사항)
    historyStack = historyStack.slice(0, historyIndex + 1);
    
    const serialized = JSON.stringify(state);
    
    // 직전 상태와 동일하면 추가하지 않음
    if (historyStack.length && historyStack[historyStack.length - 1] === serialized) {
        return;
    }
    
    // 새로운 상태 추가
    historyStack.push(serialized);
    
    // 최대 히스토리 개수 제한
    if (historyStack.length > MAX_HISTORY) {
        historyStack.shift();
    }
    
    historyIndex = historyStack.length - 1;
}

function undo() {
    if (historyIndex > 0) {
        historyIndex--;
        restoreFromHistory(historyIndex);
    }
}

function redo() {
    if (historyIndex < historyStack.length - 1) {
        historyIndex++;
        restoreFromHistory(historyIndex);
    }
}

async function restoreFromHistory(index) {
    const snapshot = historyStack[index];
    if (!snapshot) return;
    
    const state = JSON.parse(snapshot);
    
    currentTemplate = state.template;
    currentRatio = state.ratio;
    
    setVal('thumbnailText', state.text);
    if (typeof updateTextCounter === 'function') {
        updateTextCounter();
    }
    setVal('bgColor', state.bgColor);
    setVal('bgColorText', state.bgColor);
    setVal('textColor', state.textColor);
    setVal('textColorText', state.textColor);
    setVal('fontFamily', state.fontFamily);
    setVal('fontSizeScale', state.fontSize);
    const fontSizeValue = $('fontSizeValue');
    if (fontSizeValue) {
        fontSizeValue.textContent = state.fontSize + '%';
    }
    
    $('textStroke').checked = state.hasStroke;
    $('strokeControls').style.display = state.hasStroke ? 'block' : 'none';
    setVal('strokeColor', state.strokeColor);
    setVal('strokeColorText', state.strokeColor);
    setVal('strokeWidth', state.strokeWidth);
    $('strokeWidthValue').textContent = state.strokeWidth + 'px';
    
    $('canvasBorder').checked = state.hasBorder;
    $('borderControls').style.display = state.hasBorder ? 'block' : 'none';
    setVal('borderColor', state.borderColor);
    setVal('borderColorText', state.borderColor);
    setVal('borderWidth', state.borderWidth);
    $('borderWidthValue').textContent = state.borderWidth + 'px';
    
    // 텍스트 정렬 복원
    if (state.textAlign) setVal('textAlign', state.textAlign);
    if (state.textVerticalAlign) setVal('textVerticalAlign', state.textVerticalAlign);
    if (state.textRotation !== undefined) setVal('textRotation', state.textRotation);
    
    // 비율 변경
    const canvas = $('canvas');
    const [width, height] = ratios[state.ratio];
    canvas.width = width;
    canvas.height = height;
    
    // UI 업데이트
    document.querySelectorAll('.ratio-card').forEach(btn => {
        btn.classList.remove('active');
        if (btn.textContent === state.ratio) btn.classList.add('active');
    });
    
    isRestoringHistory = true;
    try {
        await generateThumbnail();
    } finally {
        isRestoringHistory = false;
    }
}
