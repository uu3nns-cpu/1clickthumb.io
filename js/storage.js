// ===== 설정 저장/불러오기 =====
async function loadSettings() {
    const saved = localStorage.getItem('thumbnailSettings');
    if (!saved) return;
    
    try {
        const s = JSON.parse(saved);
        
        if (s.ratio) {
            currentRatio = s.ratio;
            const canvas = $('canvas');
            const [width, height] = ratios[s.ratio];
            canvas.width = width;
            canvas.height = height;
            document.querySelectorAll('.ratio-card').forEach(btn => {
                btn.classList.toggle('active', btn.textContent === s.ratio);
            });
        }
        
        if (s.template) {
            currentTemplate = s.template;
            document.querySelectorAll('.template-card').forEach(btn => {
                const onclick = btn.getAttribute('onclick');
                btn.classList.toggle('active', onclick && onclick.includes(s.template));
            });
        }
        
        if (s.text) setVal('thumbnailText', s.text);
        if (s.bgColor) { 
            setVal('bgColor', s.bgColor); 
            setVal('bgColorText', s.bgColor); 
        }
        if (s.textColor) { 
            setVal('textColor', s.textColor); 
            setVal('textColorText', s.textColor); 
        }
        
        if (s.fontFamily) { 
            setVal('fontFamily', s.fontFamily); 
            const template = templates[currentTemplate];
            const fontWeight = (template && template.fontWeight) || '700';
            await ensureFontLoaded(s.fontFamily, fontWeight); 
        }
        
        if (s.fontSize) { 
            setVal('fontSizeScale', s.fontSize); 
            $('fontSizeValue').textContent = s.fontSize + '%'; 
        }
        
        if (s.hasStroke) {
            $('textStroke').checked = true;
            $('strokeControls').style.display = 'block';
            if (s.strokeColor) { 
                setVal('strokeColor', s.strokeColor); 
                setVal('strokeColorText', s.strokeColor); 
            }
            if (s.strokeWidth) { 
                setVal('strokeWidth', s.strokeWidth); 
                $('strokeWidthValue').textContent = s.strokeWidth + 'px'; 
            }
        }
        
        if (s.hasBorder) {
            $('canvasBorder').checked = true;
            $('borderControls').style.display = 'block';
            if (s.borderColor) { 
                setVal('borderColor', s.borderColor); 
                setVal('borderColorText', s.borderColor); 
            }
            if (s.borderWidth) { 
                setVal('borderWidth', s.borderWidth); 
                $('borderWidthValue').textContent = s.borderWidth + 'px'; 
            }
        }
    } catch (e) { 
        console.error('설정 불러오기 실패:', e); 
    }
}

async function resetSettings() {
    if (!confirm('모든 설정을 초기화하시겠습니까?')) return;
    
    localStorage.removeItem('thumbnailSettings');
    
    currentTemplate = 'modern'; 
    currentRatio = '1:1';
    
    const canvas = $('canvas');
    canvas.width = 800; 
    canvas.height = 800;
    
    setVal('thumbnailText', '✨\n딸깍\n원클릭\n썸네일'); 
    setVal('bgColor', '#ffffff'); 
    setVal('bgColorText', '#ffffff');
    setVal('textColor', '#37352f'); 
    setVal('textColorText', '#37352f'); 
    setVal('fontFamily', "'Noto Sans KR', sans-serif");
    setVal('fontSizeScale', 100); 
    $('fontSizeValue').textContent = '100%';
    
    $('textStroke').checked = false; 
    $('strokeControls').style.display = 'none';
    $('canvasBorder').checked = true; 
    $('borderControls').style.display = 'block';
    setVal('borderColor', '#e9e9e7');
    setVal('borderColorText', '#e9e9e7');
    setVal('borderWidth', 2);
    $('borderWidthValue').textContent = '2px';
    
    document.querySelectorAll('.ratio-card').forEach((btn, i) => {
        btn.classList.toggle('active', i === 0); 
        btn.setAttribute('aria-pressed', i === 0 ? 'true' : 'false');
    });
    
    document.querySelectorAll('.template-card').forEach(btn => {
        const onclick = btn.getAttribute('onclick');
        btn.classList.toggle('active', onclick && onclick.includes('modern'));
    });
    
    updateTextCounter(); 
    await generateThumbnail();
    
    alert('설정이 초기화되었습니다!');
}
