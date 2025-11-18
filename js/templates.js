// ===== 템플릿 관리 =====
async function applyTemplate(templateName, clickEvent) {
    document.querySelectorAll('.template-card').forEach(btn => btn.classList.remove('active'));
    
    // clickEvent가 전달되면 사용, 아니면 전역 event 폴백 (onclick 속성 지원)
    const evt = clickEvent || (typeof event !== 'undefined' ? event : null);
    const targetBtn = evt && evt.target ? evt.target.closest('.template-card') : null;
    if (targetBtn) targetBtn.classList.add('active');
    
    const template = templates[templateName];
    if (!template) return;
    
    currentTemplate = templateName;
    
    setVal('bgColor', template.bgColor); 
    setVal('bgColorText', template.bgColor);
    setVal('textColor', template.textColor); 
    setVal('textColorText', template.textColor);
    
    if (template.fontFamily) {
        const fontWeight = template.fontWeight || '700';
        setVal('fontFamily', template.fontFamily);
        
        const sel = $('fontFamily');
        if (sel && sel.options) {
            for (let i = 0; i < sel.options.length; i++) {
                if (sel.options[i].value === template.fontFamily) {
                    sel.selectedIndex = i;
                    sel.options[i].setAttribute('data-weight', fontWeight);
                    break;
                }
            }
        }
        
        await ensureFontLoaded(template.fontFamily, fontWeight);
    }
    
    applyBorderSettings(template);
    await generateThumbnail();
    debouncedSave();
}

// 템플릿 미리보기 개선 함수
function updateTemplatePreviews() {
    document.querySelectorAll('.template-card').forEach(card => {
        const onclickAttr = card.getAttribute('onclick');
        const templateName = onclickAttr ? onclickAttr.match(/'([^']+)'/)?.[1] : null;
        if (!templateName || !templates[templateName]) return;
        
        const template = templates[templateName];
        const preview = card.querySelector('.template-preview');
        if (!preview) return;
        
        // 배경 색상 또는 그라디언트 적용
        if (template.gradient && template.gradientColor) {
            preview.style.background = `linear-gradient(135deg, ${template.bgColor} 0%, ${template.gradientColor} 100%)`;
        } else {
            preview.style.background = template.bgColor;
        }
        
        // 텍스트 색상 표시
        preview.style.color = template.textColor;
        
        // 테두리 적용
        if (template.canvasBorder) {
            preview.style.border = `${template.borderWidth || 2}px solid ${template.borderColor || '#ffffff'}`;
        } else {
            preview.style.border = 'none';
        }
        
        // 텍스트 미리보기 추가 (선택적)
        if (!preview.textContent) {
            preview.textContent = 'Aa';
            preview.style.display = 'flex';
            preview.style.alignItems = 'center';
            preview.style.justifyContent = 'center';
            preview.style.fontSize = '1.5rem';
            preview.style.fontWeight = 'bold';
        }
    });
}

function applyBorderSettings(template) {
    const hasTextStroke = template.textStroke || false;
    const textStrokeCheckbox = $('textStroke');
    const strokeControls = $('strokeControls');
    
    if (textStrokeCheckbox) textStrokeCheckbox.checked = hasTextStroke;
    if (strokeControls) strokeControls.style.display = hasTextStroke ? 'block' : 'none';
    
    if (hasTextStroke) {
        setVal('strokeColor', template.strokeColor || '#000000'); 
        setVal('strokeColorText', template.strokeColor || '#000000');
        setVal('strokeWidth', template.strokeWidth || 8);
        const strokeWidthValue = $('strokeWidthValue');
        if (strokeWidthValue) strokeWidthValue.textContent = (template.strokeWidth || 8) + 'px';
    }
    
    const hasCanvasBorder = template.canvasBorder || false;
    const canvasBorderCheckbox = $('canvasBorder');
    const borderControls = $('borderControls');
    
    if (canvasBorderCheckbox) canvasBorderCheckbox.checked = hasCanvasBorder;
    if (borderControls) borderControls.style.display = hasCanvasBorder ? 'block' : 'none';
    
    if (hasCanvasBorder) {
        setVal('borderColor', template.borderColor || '#ffffff'); 
        setVal('borderColorText', template.borderColor || '#ffffff');
        setVal('borderWidth', template.borderWidth || 20);
        const borderWidthValue = $('borderWidthValue');
        if (borderWidthValue) borderWidthValue.textContent = (template.borderWidth || 20) + 'px';
    }
}

async function randomizeStyle() {
    const templateNames = Object.keys(templates);
    const randomTemplateName = templateNames[Math.floor(Math.random() * templateNames.length)];
    const randomTemplate = templates[randomTemplateName];
    
    document.querySelectorAll('.template-card').forEach(btn => {
        btn.classList.remove('active');
        const onclickAttr = btn.getAttribute('onclick');
        if (onclickAttr && onclickAttr.includes(randomTemplateName)) {
            btn.classList.add('active');
        }
    });
    
    currentTemplate = randomTemplateName;
    setVal('bgColor', randomTemplate.bgColor); 
    setVal('bgColorText', randomTemplate.bgColor);
    setVal('textColor', randomTemplate.textColor); 
    setVal('textColorText', randomTemplate.textColor);
    
    if (randomTemplate.fontFamily) { 
        setVal('fontFamily', randomTemplate.fontFamily); 
        const fontWeight = randomTemplate.fontWeight || '700';
        await ensureFontLoaded(randomTemplate.fontFamily, fontWeight); 
    }
    
    const randomTextStroke = Math.random() > 0.5 || randomTemplate.textStroke;
    const textStrokeCheckbox = $('textStroke');
    const strokeControls = $('strokeControls');
    
    if (textStrokeCheckbox) textStrokeCheckbox.checked = randomTextStroke;
    if (strokeControls) strokeControls.style.display = randomTextStroke ? 'block' : 'none';
    
    if (randomTextStroke) {
        const strokeColors = ['#000000', '#ffffff', '#333333', '#ffff00', '#ff0000', '#00ff00', '#0000ff'];
        const randomStrokeColor = randomTemplate.strokeColor || strokeColors[Math.floor(Math.random() * strokeColors.length)];
        setVal('strokeColor', randomStrokeColor); 
        setVal('strokeColorText', randomStrokeColor);
        const strokeWidth = randomTemplate.strokeWidth || 8;
        setVal('strokeWidth', strokeWidth);
        const strokeWidthValue = $('strokeWidthValue');
        if (strokeWidthValue) strokeWidthValue.textContent = strokeWidth + 'px';
    }
    
    const randomCanvasBorder = Math.random() > 0.7 || randomTemplate.canvasBorder;
    const canvasBorderCheckbox = $('canvasBorder');
    const borderControls = $('borderControls');
    
    if (canvasBorderCheckbox) canvasBorderCheckbox.checked = randomCanvasBorder;
    if (borderControls) borderControls.style.display = randomCanvasBorder ? 'block' : 'none';
    
    if (randomCanvasBorder) {
        const borderColors = ['#ffffff', '#000000', '#667eea', '#f093fb', '#ff6b6b', '#feca57'];
        const randomBorderColor = randomTemplate.borderColor || borderColors[Math.floor(Math.random() * borderColors.length)];
        setVal('borderColor', randomBorderColor); 
        setVal('borderColorText', randomBorderColor);
        const borderWidth = randomTemplate.borderWidth || 20;
        setVal('borderWidth', borderWidth);
        const borderWidthValue = $('borderWidthValue');
        if (borderWidthValue) borderWidthValue.textContent = borderWidth + 'px';
    }
    
    await generateThumbnail(); 
    debouncedSave();
}

async function changeRatio(ratio, clickEvent) {
    currentRatio = ratio;
    const canvas = $('canvas');
    const [width, height] = ratios[ratio];
    canvas.width = width;
    canvas.height = height;
    
    document.querySelectorAll('.ratio-card').forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-pressed', 'false');
    });
    
    // clickEvent가 전달되면 사용, 아니면 전역 event 폴백 (onclick 속성 지원)
    const evt = clickEvent || (typeof event !== 'undefined' ? event : null);
    const targetBtn = evt && evt.target ? evt.target : null;
    if (targetBtn) {
        targetBtn.classList.add('active');
        targetBtn.setAttribute('aria-pressed', 'true');
    }
    
    await generateThumbnail(); 
    debouncedSave();
}
