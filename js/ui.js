// ===== UI 컨트롤 =====
function switchTab(tabName, event) {
    if (!event || !event.target) return;
    
    document.querySelectorAll('.tab-button').forEach(btn => btn.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    event.target.classList.add('active');
    const tabContent = $(tabName + 'Tab');
    if (tabContent) {
        tabContent.classList.add('active');
    }
}

async function insertEmoji(emoji) {
    const t = $('thumbnailText');
    const start = t.selectionStart;
    const end = t.selectionEnd;
    t.value = t.value.substring(0, start) + emoji + t.value.substring(end);
    t.selectionStart = t.selectionEnd = start + emoji.length;
    t.focus();
    updateTextCounter();
    await generateThumbnail();
    debouncedSave();
}

function updateTextCounter() {
    const t = $('thumbnailText');
    const c = $('textCounter');
    const len = t.value.length;
    const max = t.getAttribute('maxlength');
    c.textContent = `${len} / ${max}자`;
    c.style.color = len >= max * 0.9 ? '#ffcc00' : 'rgba(255, 255, 255, 0.8)';
}

function setupSlider(sliderId, valueId, unit = 'px') {
    const slider = $(sliderId);
    const valueEl = $(valueId);
    if (!slider || !valueEl) return;
    slider.addEventListener('input', async (e) => { 
        valueEl.textContent = e.target.value + unit; 
        await generateThumbnail(); 
        debouncedSave();
    });
}

function initEmojis() {
    const container = document.querySelector('.emoji-picker');
    container.innerHTML = '';
    emojis.forEach(emoji => {
        const btn = document.createElement('button');
        btn.className = 'emoji-btn';
        btn.textContent = emoji;
        btn.onclick = async () => await insertEmoji(emoji);
        container.appendChild(btn);
    });
}

function setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
        // Ctrl+S: 다운로드
        if ((e.ctrlKey || e.metaKey) && e.key === 's') { 
            e.preventDefault(); 
            downloadThumbnail(); 
        }
        // Ctrl+R: 랜덤
        if ((e.ctrlKey || e.metaKey) && e.key === 'r') { 
            e.preventDefault(); 
            randomizeStyle(); 
        }
        // Ctrl+Z: 실행 취소 (Undo)
        if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
            e.preventDefault();
            undo();
        }
        // Ctrl+Shift+Z 또는 Ctrl+Y: 다시 실행 (Redo)
        if ((e.ctrlKey || e.metaKey) && ((e.shiftKey && e.key === 'z') || e.key === 'y')) {
            e.preventDefault();
            redo();
        }
    });
    document.querySelectorAll('.color-swatch, .emoji-btn').forEach(el => {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
        el.addEventListener('keydown', (e) => { 
            if (e.key === 'Enter' || e.key === ' ') { 
                e.preventDefault(); 
                el.click(); 
            } 
        });
    });
}
