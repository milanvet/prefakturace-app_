let items = [];
let customer = null;
let apiKey = localStorage.getItem('anthropic_api_key') || '';

window.onload = function() {
    if (apiKey) {
        document.getElementById('apiKey').value = apiKey;
        updateApiStatus(true);
    }
};

const uploadArea = document.getElementById('uploadArea');
const fileInput = document.getElementById('fileInput');

uploadArea.addEventListener('click', () => {
    if (apiKey) fileInput.click();
    else showStatus('error', 'Nejprve nastavte API klíč!');
});

uploadArea.addEventListener('dragover', (e) => {
    e.preventDefault();
    if (apiKey) uploadArea.style.borderColor = '#764ba2';
});

uploadArea.addEventListener('dragleave', () => {
    uploadArea.style.borderColor = '#667eea';
});

uploadArea.addEventListener('drop', (e) => {
    e.preventDefault();
    uploadArea.style.borderColor = '#667eea';
    if (apiKey && e.dataTransfer.files.length > 0) {
        handleFile(e.dataTransfer.files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

function saveApiKey() {
    const input = document.getElementById('apiKey').value.trim();
    
    if (!input.startsWith('sk-ant-api03-')) {
        showStatus('error', 'API klíč musí začínat "sk-ant-api03-"');
        return;
    }

    apiKey = input;
    localStorage.setItem('anthropic_api_key', apiKey);
    updateApiStatus(true);
    showStatus('success', '✓ API klíč uložen!');
}

function updateApiStatus(ready) {
    const status = document.getElementById('apiStatus');
    if (ready) {
        status.textContent = '✓ Nastaven';
        status.className = 'api-status ready';
    } else {
        status.textContent = '❌ Není nastaven';
        status.className = 'api-status not-ready';
    }
}

async function handleFile(file) {
    if (file.type !== 'application/pdf') {
        showStatus('error', 'Vyberte PDF soubor');
        return;
    }

    if (!apiKey) {
        showStatus('error', 'Nejprve nastavte API klíč!');
        return;
    }

    document.getElementById('fileName').textContent = '📄 ' + file.name;
    document.getElementById('filePreview').classList.remove('hidden');
    document.getElementById('loading').style.display = 'block';
    showStatus('info', 'Zpracovávám...');

    try {
        const base64 = await fileToBase64(file);
        
        const response = await fetch('https://api.anthropic.com/v1/messages', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': apiKey,
                'anthropic-version': '2023-06-01'
            },
            body: JSON.stringify({
                model: 'claude-sonnet-4-20250514',
                max_tokens: 2048,
                messages: [{
                    role: 'user',
                    content: [
                        {
                            type: 'document',
                            source: {
                                type: 'base64',
                                media_type: 'application/pdf',
                                data: base64
                            }
                        },
                        {
                            type: 'text',
                            text: `Analyzuj fakturu a extrahuj položky ve formátu JSON:
[{"name":"název","quantity":číslo,"unit":"ks/ltr/kg/bal","unitPrice":číslo}]
Ignoruj položky s cenou 0. Vrať POUZE JSON.`
                        }
                    ]
                }]
            })
        });

        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error?.message || 'Chyba API');
        }

        const data = await response.json();
        const text = data.content[0].text;
        
        const jsonMatch = text.match(/\[[\s\S]*\]/);
        if (jsonMatch) {
            items = JSON.parse(jsonMatch[0]);
            renderItems();
            
            document.getElementById('loading').style.display = 'none';
            document.getElementById('step2').classList.remove('hidden');
            document.getElementById('step3').classList.remove('hidden');
            document.getElementById('step4').classList.remove('hidden');
            document.getElementById('itemCount').textContent = items.length;
            
            showStatus('success', `✓ Nalezeno ${items.length} položek!`);
        } else {
            throw new Error('Neplatná odpověď');
        }
    } catch (error) {
        document.getElementById('loading').style.display = 'none';
        showStatus('error', 'Chyba: ' + error.message);
    }
}

function fileToBase64(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result.split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

function addItem() {
    items.push({ name: '', quantity: 1, unit: 'ks', unitPrice: 0 });
    renderItems();
}

function removeItem(index) {
    if (confirm('Smazat položku?')) {
        items.splice(index, 1);
        renderItems();
    }
}

function updateItem(index, field, value) {
    items[index][field] = value;
    renderItems();
}

function calculateTotals(item) {
    const q = parseFloat(item.quantity) || 0;
    const p = parseFloat(item.unitPrice) || 0;
    const totalNoDPH = Math.round(q * p * 100) / 100;
    const dph = Math.round(totalNoDPH * 0.21 * 100) / 100;
    const totalWithDPH = totalNoDPH + dph;
    return { totalNoDPH, dph, totalWithDPH };
}

function renderItems() {
    const tbody = document.getElementById('itemsBody');
    tbody.innerHTML = '';

    items.forEach((item, i) => {
        const t = calculateTotals(item);
        const row = tbody.insertRow();
        row.innerHTML = `
            <td><input type="text" value="${item.name}" onchange="updateItem(${i}, 'name', this.value)" /></td>
            <td><input type="number" value="${item.quantity}" step="0.001" onchange="updateItem(${i}, 'quantity', this.value)" style="width: 80px;" /></td>
            <td>
                <select onchange="updateItem(${i}, 'unit', this.value)" style="width: 70px;">
                    <option value="ks" ${item.unit === 'ks' ? 'selected' : ''}>ks</option>
                    <option value="ltr" ${item.unit === 'ltr' ? 'selected' : ''}>ltr</option>
                    <option value="kg" ${item.unit === 'kg' ? 'selected' : ''}>kg</option>
                    <option value="bal" ${item.unit === 'bal' ? 'selected' : ''}>bal</option>
                </select>
            </td>
            <td><input type="number" value="${item.unitPrice}" step="0.01" onchange="updateItem(${i}, 'unitPrice', this.value)" style="width: 90px;" /></td>
            <td><strong>${fmt(t.totalNoDPH)}</strong></td>
            <td><strong>${fmt(t.dph)}</strong></td>
            <td><strong>${fmt(t.totalWithDPH)}</strong></td>
            <td><button class="btn btn-danger" onclick="removeItem(${i})">🗑️</button></td>
        `;
    });

    updateSummary();
}

function updateSummary() {
    let totalNoDPH = 0, totalDPH = 0;
    items.forEach(item => {
        const t = calculateTotals(item);
        totalNoDPH += t.totalNoDPH;
        totalDPH += t.dph;
    });

    document.getElementById('totalNoDPH').textContent = fmt(totalNoDPH);
    document.getElementById('totalDPH').textContent = fmt(totalDPH);
    document.getElementById('totalWithDPH').textContent = fmt(totalNoDPH + totalDPH);
}

async function fetchARES() {
    const ico = document.getElementById('ico').value.trim();
    
    if (ico.length !== 8 || !/^\d+$/.test(ico)) {
        showStatus('error', 'IČO musí mít 8 číslic');
        return;
    }

    try {
        const response = await fetch(`https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty/${ico}`);
        
        if (!response.ok) throw new Error('Firma nebyla nalezena');

        const data = await response.json();
        const sidlo = data.sidlo || {};
        
        const addr = [];
        if (sidlo.nazevUlice) addr.push(sidlo.nazevUlice);
        if (sidlo.cisloDomovni) {
            let n = sidlo.cisloDomovni;
            if (sidlo.cisloOrientacni) n += '/' + sidlo.cisloOrientacni;
            addr.push(n);
        }
        
        customer = {
            name: data.obchodniJmeno || '',
            ico: ico,
            dic: data.dic || 'CZ' + ico,
            address: `${addr.join(' ')}, ${sidlo.psc || ''} ${sidlo.nazevObce || ''}`.trim()
        };

        document.getElementById('customerInfo').classList.remove('hidden');
        document.getElementById('companyName').textContent = customer.name;
        document.getElementById('companyICO').textContent = customer.ico;
        document.getElementById('companyDIC').textContent = customer.dic;
        document.getElementById('companyAddress').textContent = customer.address;
        
        showStatus('success', '✓ Načteno z ARES!');
    } catch (error) {
        showStatus('error', 'Chyba: ' + error.message);
    }
}

function downloadCSV() {
    if (!customer) {
        alert('Nejprve zadejte zákazníka');
        return;
    }

    let csv = '\uFEFF';
    csv += 'Název;Množství;Jednotka;Cena;Bez DPH;DPH;S DPH\n';
    
    items.forEach(item => {
        const t = calculateTotals(item);
        csv += `"${item.name}";${item.quantity};${item.unit};${item.unitPrice};${t.totalNoDPH};${t.dph};${t.totalWithDPH}\n`;
    });
    
    csv += '\nOdběratel:;"' + customer.name + '"\n';
    csv += 'IČO:;' + customer.ico + '\n';
    csv += 'DIČ:;' + customer.dic + '\n';
    
    download(csv, 'faktura.csv', 'text/csv;charset=utf-8;');
    showStatus('success', '✓ CSV staženo!');
}

function downloadExcel() {
    if (!customer) {
        alert('Nejprve zadejte zákazníka');
        return;
    }

    const data = [['Název', 'Množ', 'Jedn', 'Cena', 'Bez DPH', 'DPH', 'S DPH']];

    items.forEach(item => {
        const t = calculateTotals(item);
        data.push([item.name, item.quantity, item.unit, item.unitPrice, t.totalNoDPH, t.dph, t.totalWithDPH]);
    });

    data.push([]);
    data.push(['Odběratel:', customer.name]);
    data.push(['IČO:', customer.ico]);
    data.push(['DIČ:', customer.dic]);

    const ws = XLSX.utils.aoa_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Faktura');
    XLSX.writeFile(wb, 'faktura.xlsx');
    
    showStatus('success', '✓ Excel stažen!');
}

function download(content, filename, type) {
    const blob = new Blob([content], { type });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
}

function fmt(val) {
    return new Intl.NumberFormat('cs-CZ', { 
        style: 'currency', 
        currency: 'CZK' 
    }).format(val);
}

function showStatus(type, msg) {
    const el = document.getElementById('statusMessage');
    el.className = `status-message status-${type}`;
    el.textContent = msg;
    el.style.display = 'block';
    setTimeout(() => el.style.display = 'none', 5000);
}
