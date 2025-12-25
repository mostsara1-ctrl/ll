const mainInput = document.getElementById('mainInput');
const displayArea = document.getElementById('displayArea');
const imageUpload = document.getElementById('imageUpload');

// محرك التلوين الأساسي
function colorize() {
    const text = mainInput.value;
    const mode = document.getElementById('paintMode').value;
    
    const colors = {
        f: document.getElementById('fatha').value,
        d: document.getElementById('damma').value,
        k: document.getElementById('kasra').value,
        sh_f: document.getElementById('sh_fatha').value,
        sh_d: document.getElementById('sh_damma').value,
        sh_k: document.getElementById('sh_kasra').value,
        s: document.getElementById('sukun').value,
        m: document.getElementById('mad').value,
        tf: document.getElementById('t_fatha').value,
        td: document.getElementById('t_damma').value,
        tk: document.getElementById('t_kasra').value,
        base: document.getElementById('baseText').value
    };

    const AR = { F:'\u064E', D:'\u064F', K:'\u0650', SU:'\u0652', TF:'\u064B', TD:'\u064C', TK:'\u064D', SH:'\u0651' };
    const allDiacritics = Object.values(AR);

    let html = "";
    const chars = Array.from(text);

    for (let i = 0; i < chars.length; i++) {
        let char = chars[i];
        let n1 = chars[i+1];
        let n2 = chars[i+2];

        if (allDiacritics.includes(char)) continue;

        // الشدة وحركاتها
        if (n1 === AR.SH) {
            let shColor = colors.sh_f;
            let diacs = AR.SH;
            if (n2 === AR.D) { shColor = colors.sh_d; diacs += AR.D; i++; }
            else if (n2 === AR.K) { shColor = colors.sh_k; diacs += AR.K; i++; }
            else if (n2 === AR.F) { shColor = colors.sh_f; diacs += AR.F; i++; }

            if (mode === 'all') html += `<span style="color:${shColor}">${char}${diacs}</span>`;
            else html += `<span style="color:${colors.base}">${char}</span><span style="color:${shColor}">${diacs}</span>`;
            i++;
        }
        // المدود
        else if (['ا', 'و', 'ي', 'ى'].includes(char) && !allDiacritics.includes(n1)) {
            html += `<span style="color:${colors.m}">${char}</span>`;
        }
        // حركات عادية
        else if (allDiacritics.includes(n1)) {
            let activeColor = colors.base;
            if (n1 === AR.F) activeColor = colors.f;
            else if (n1 === AR.D) activeColor = colors.d;
            else if (n1 === AR.K) activeColor = colors.k;
            else if (n1 === AR.SU) activeColor = colors.s;
            else if (n1 === AR.TF) activeColor = colors.tf;
            else if (n1 === AR.TD) activeColor = colors.td;
            else if (n1 === AR.TK) activeColor = colors.tk;

            if (mode === 'all') html += `<span style="color:${activeColor}">${char}${n1}</span>`;
            else html += `<span style="color:${colors.base}">${char}</span><span style="color:${activeColor}">${n1}</span>`;
            i++;
        }
        else {
            html += `<span style="color:${colors.base}">${char}</span>`;
        }
    }

    displayArea.innerHTML = html;
    displayArea.style.fontFamily = document.getElementById('fontFamily').value;
    displayArea.style.fontSize = document.getElementById('fontSize').value + 'px';
}

// قراءة الصور
imageUpload.onchange = function() {
    document.getElementById('ocrStatus').innerText = "جاري قراءة الصورة...";
    Tesseract.recognize(this.files[0], 'ara').then(({ data: { text } }) => {
        mainInput.value = text;
        document.getElementById('ocrStatus').innerText = "تمت القراءة!";
        colorize();
    });
};

// وظائف الأرشيف
function saveToArchive() {
    if (!mainInput.value.trim()) return;
    let saved = JSON.parse(localStorage.getItem('megaArchive') || '[]');
    saved.push({ id: Date.now(), text: mainInput.value, html: displayArea.innerHTML });
    localStorage.setItem('megaArchive', JSON.stringify(saved));
    renderArchive();
}

function renderArchive() {
    const container = document.getElementById('archiveContainer');
    let saved = JSON.parse(localStorage.getItem('megaArchive') || '[]');
    container.innerHTML = saved.map(item => `
        <div class="archive-card">
            <span>${item.text.substring(0,30)}...</span>
            <div class="arch-btns">
                <button style="background:#3182ce" onclick="openIndependentHTML('${item.id}')">فتح</button>
                <button style="background:#e53e3e" onclick="deleteItem('${item.id}')">حذف</button>
            </div>
        </div>
    `).reverse().join('');
}

window.openIndependentHTML = (id) => {
    let item = JSON.parse(localStorage.getItem('megaArchive')).find(i => i.id == id);
    const win = window.open('', '_blank');
    win.document.write(`<html dir="rtl"><head><title>عرض - الملون الذكي</title></head><body style="padding:50px; text-align:right; font-family:${document.getElementById('fontFamily').value}; font-size:${document.getElementById('fontSize').value}px;">${item.html}</body></html>`);
};

window.deleteItem = (id) => {
    let saved = JSON.parse(localStorage.getItem('megaArchive')).filter(i => i.id != id);
    localStorage.setItem('megaArchive', JSON.stringify(saved));
    renderArchive();
};

// النسخ والطباعة
window.openIndependent = () => {
    const win = window.open('', '_blank');
    win.document.write(`<html dir="rtl"><head><title>معاينة</title></head><body style="padding:50px; text-align:right; font-family:${document.getElementById('fontFamily').value}; font-size:${document.getElementById('fontSize').value}px;">${displayArea.innerHTML}</body></html>`);
};

function copyToWord() {
    const range = document.createRange();
    range.selectNode(displayArea);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    document.execCommand("copy");
    alert("تم نسخ النص الملون! يمكنك الآن لصقه في Word.");
}

// الأحداث
document.getElementById('nightModeBtn').onclick = () => document.body.classList.toggle('dark');
mainInput.addEventListener('input', colorize);
document.getElementById('fontSize').oninput = function() { 
    document.getElementById('sizeLabel').innerText = this.value; 
    colorize(); 
};
document.querySelectorAll('input, select').forEach(el => el.addEventListener('change', colorize));
window.onload = renderArchive;