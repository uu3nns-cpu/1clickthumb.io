// ===== 썸네일 생성 =====

// 폰트 설정 헬퍼 함수 (코드 중복 제거)
function applyFontSettings(ctx, fontString, textAlign, fillStyle, strokeSettings = null) {
    ctx.font = fontString;
    ctx.textAlign = textAlign;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = fillStyle;
    
    if (strokeSettings) {
        ctx.strokeStyle = strokeSettings.color;
        ctx.lineWidth = strokeSettings.width;
        ctx.lineJoin = 'round';
        ctx.miterLimit = 2;
    }
}

function wrapText(ctx, text, maxWidth, fontString) {
    // 폰트 명시적 설정
    applyFontSettings(ctx, fontString, 'center', ctx.fillStyle);
    
    const paragraphs = text.split('\n');
    const lines = [];
    
    paragraphs.forEach(p => {
        if (!p.trim()) { 
            lines.push(''); 
            return; 
        }
        let currentLine = '';
        const chars = Array.from(p);
        
        for (let i = 0; i < chars.length; i++) {
            const testLine = currentLine + chars[i];
            
            // 각 측정 전에 폰트 재설정
            ctx.font = fontString;
            const metrics = ctx.measureText(testLine);
            
            if (metrics.width > maxWidth && currentLine !== '') {
                lines.push(currentLine);
                currentLine = chars[i];
            } else {
                currentLine = testLine;
            }
        }
        if (currentLine) lines.push(currentLine);
    });
    return lines;
}

async function generateThumbnail() {
    const canvas = $('canvas');
    const ctx = canvas.getContext('2d');
    const text = val('thumbnailText').trim();
    
    if (!text) { 
        ctx.clearRect(0, 0, canvas.width, canvas.height); 
        saveToHistory();
        return; 
    }
    
    const bgColor = val('bgColor');
    const textColor = val('textColor');
    const template = templates[currentTemplate];
    const fontFamily = val('fontFamily');
    const fontSizeScale = parseInt(val('fontSizeScale')) / 100;
    const hasStroke = $('textStroke').checked;
    const strokeColor = val('strokeColor');
    const strokeWidth = parseInt(val('strokeWidth'));
    const hasBorder = $('canvasBorder').checked;
    const borderColor = val('borderColor');
    const borderWidth = parseInt(val('borderWidth'));
    
    // Fix: Add null check before accessing sel.options
    const sel = $('fontFamily');
    let fontWeight = '700'; // Default weight
    
    if (sel && sel.options && sel.options[sel.selectedIndex]) {
        fontWeight = sel.options[sel.selectedIndex].getAttribute('data-weight') || '700';
    }
    
    if (template && template.fontWeight) {
        fontWeight = template.fontWeight;
    }
    
    // 폰트 로드 대기 - 중요!
    await ensureFontLoaded(fontFamily, fontWeight);
    
    // 폰트가 실제로 사용 가능할 때까지 추가 대기
    const fontName = fontFamily.match(/'([^']+)'/)?.[1] || fontFamily.split(',')[0].trim();
    let retryCount = 0;
    const maxRetries = 5;
    
    while (retryCount < maxRetries) {
        const fontString = `${fontWeight} 48px "${fontName}"`;
        const testChar = text[0];
        
        ctx.font = fontString;
        const testWidth = ctx.measureText(testChar).width;
        
        ctx.font = `${fontWeight} 48px sans-serif`;
        const fallbackWidth = ctx.measureText(testChar).width;
        
        // 폰트가 제대로 로드되었는지 확인
        if (Math.abs(testWidth - fallbackWidth) > 0.5) {
            console.log(`✓ 폰트 적용 확인 (${retryCount + 1}/${maxRetries})`);
            break;
        }
        
        console.log(`⏳ 폰트 로딩 대기 중... (${retryCount + 1}/${maxRetries})`);
        await new Promise(r => setTimeout(r, 100));
        retryCount++;
    }
    
    // 컨텍스트 초기화
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // 배경 그리기
    if (template && template.gradient) {
        const gradient = ctx.createLinearGradient(0, 0, canvas.width, canvas.height);
        gradient.addColorStop(0, bgColor);
        gradient.addColorStop(1, template.gradientColor);
        ctx.fillStyle = gradient;
    } else {
        ctx.fillStyle = bgColor;
    }
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    if (hasBorder) {
        ctx.strokeStyle = borderColor;
        ctx.lineWidth = borderWidth;
        ctx.strokeRect(borderWidth / 2, borderWidth / 2, canvas.width - borderWidth, canvas.height - borderWidth);
    }
    
    const baseFontSize = Math.min(canvas.width, canvas.height) * 0.15;
    const fontSize = baseFontSize * fontSizeScale;
    const fontString = `${fontWeight} ${fontSize}px ${fontFamily}`;
    
    // 텍스트 렌더링 품질 향상
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    
    // 폰트 설정을 명시적으로 강제 적용
    ctx.textRendering = 'optimizeLegibility';
    
    const maxWidth = canvas.width * 0.95;
    const lines = wrapText(ctx, text, maxWidth, fontString);
    const lineHeight = fontSize * 1.3;
    const totalHeight = lines.length * lineHeight;
    
    // 중앙 정렬로 고정
    const startY = (canvas.height - totalHeight) / 2 + lineHeight / 2;
    const textX = canvas.width / 2;
    const canvasTextAlign = 'center';
    
    // 스트로크 설정 준비
    const strokeSettings = hasStroke ? { color: strokeColor, width: strokeWidth } : null;
    
    // 각 줄을 그릴 때마다 폰트 재설정
    lines.forEach((line, index) => {
        const y = startY + index * lineHeight;
        
        // 폰트 설정 명시적으로 재적용 (매우 중요!)
        ctx.save(); // 상태 저장
        
        applyFontSettings(ctx, fontString, canvasTextAlign, textColor, strokeSettings);
        
        // 텍스트 그리기 전 폰트 적용 확인
        const actualFont = ctx.font;
        if (!actualFont.includes(fontName)) {
            console.warn(`⚠️ 폰트 미적용: ${actualFont}`);
        }
        
        if (hasStroke) {
            ctx.strokeText(line, textX, y);
        }
        
        ctx.fillText(line, textX, y);
        
        ctx.restore(); // 상태 복원
    });
    
    // 히스토리에 저장
    saveToHistory();
}

function downloadThumbnail() {
    const canvas = $('canvas');
    const btn = document.querySelector('.download-button');
    const txt = $('downloadText');

    if (!btn || !txt) {
        console.warn('Download controls are missing');
        return;
    }

    btn.disabled = true;
    btn.classList.add('is-loading');
    const originalText = txt.innerHTML;
    txt.innerHTML = '다운로드 중...';

    setTimeout(() => {
        try {
            const link = document.createElement('a');
            const text = val('thumbnailText').trim();

            const now = new Date();
            const year = now.getFullYear();
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const day = String(now.getDate()).padStart(2, '0');
            const hours = String(now.getHours()).padStart(2, '0');
            const minutes = String(now.getMinutes()).padStart(2, '0');
            const seconds = String(now.getSeconds()).padStart(2, '0');
            const dateTimeStr = `${year}-${month}-${day}_${hours}${minutes}${seconds}`;

            let filename;
            if (text) {
                const firstLine = text.split('\n')[0].trim();
                const sanitized = firstLine.substring(0, 30).replace(/[^\w\s\uac00-\ud7a3\u3131-\u318e\u314f-\u3163]/g, '');
                filename = `${sanitized}_${dateTimeStr}.png`;
            } else {
                filename = `thumbnail_${dateTimeStr}.png`;
            }

            link.download = filename;
            link.href = canvas.toDataURL('image/png');
            link.click();
            txt.innerHTML = '완료!';
            setTimeout(() => {
                txt.innerHTML = originalText;
                btn.disabled = false;
                btn.classList.remove('is-loading');
            }, 2000);
        } catch (e) {
            txt.innerHTML = '실패';
            console.error('Download failed:', e);
            setTimeout(() => {
                txt.innerHTML = originalText;
                btn.disabled = false;
                btn.classList.remove('is-loading');
            }, 2000);
        }
    }, 300);
}
