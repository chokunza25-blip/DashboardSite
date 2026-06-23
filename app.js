const fileInput = document.getElementById('excelFile');
const dashboard = document.getElementById('dashboard');
const summaryCards = document.getElementById('summaryCards');
const dataPreview = document.getElementById('dataPreview');
const messageBox = document.getElementById('message');
const provinceFilter = document.getElementById('provinceFilter');
const applyFilterButton = document.getElementById('applyFilterButton');
const resetFilterButton = document.getElementById('resetFilterButton');
let regionChart = null;
let typeChart = null;
let genderChart = null;
let municipalityChart = null;
let rentCompareChart = null;
let rentCompareTypeChart = null;
let currentRentKey1 = null;
let currentRentKey2 = null;
let currentRows = [];
let currentKeys = [];
let currentProvinceKey = null;
let currentRegionKey = null;
let currentRespondentTypeKey = null;
let currentGenderKey = null;
let selectedProvinces = [];
let selectedRegion = null;
let selectedType = null;
let selectedGender = null;
let thailandMapFeatures = null;
let thailandMapBounds = null;
let mapProvincePaths = [];

const thaiProvinceNameToEnglish = {
  'กรุงเทพมหานคร': 'Bangkok Metropolis',
  'กระบี่': 'Krabi',
  'กาญจนบุรี': 'Kanchanaburi',
  'กาฬสินธุ์': 'Kalasin',
  'กำแพงเพชร': 'Kamphaeng Phet',
  'ขอนแก่น': 'Khon Kaen',
  'จันทบุรี': 'Chanthaburi',
  'ฉะเชิงเทรา': 'Chachoengsao',
  'ชลบุรี': 'Chon Buri',
  'ชัยนาท': 'Chai Nat',
  'ชัยภูมิ': 'Chaiyaphum',
  'ชุมพร': 'Chumphon',
  'เชียงราย': 'Chiang Rai',
  'เชียงใหม่': 'Chiang Mai',
  'ตรัง': 'Trang',
  'ตราด': 'Trat',
  'ตาก': 'Tak',
  'นครนายก': 'Nakhon Nayok',
  'นครปฐม': 'Nakhon Pathom',
  'นครพนม': 'Nakhon Phanom',
  'นครราชสีมา': 'Nakhon Ratchasima',
  'นครศรีธรรมราช': 'Nakhon Si Thammarat',
  'นครสวรรค์': 'Nakhon Sawan',
  'นนทบุรี': 'Nonthaburi',
  'นนทบุรี': 'Nonthaburi',
  'นราธิวาส': 'Narathiwat',
  'น่าน': 'Nan',
  'บึงกาฬ': 'Bueng Kan',
  'บุรีรัมย์': 'Buri Ram',
  'ปทุมธานี': 'Pathum Thani',
  'ประจวบคีรีขันธ์': 'Prachuap Khiri Khan',
  'ปราจีนบุรี': 'Prachin Buri',
  'ปัตตานี': 'Pattani',
  'พะเยา': 'Phayao',
  'พังงา': 'Phangnga',
  'พัทลุง': 'Phatthalung',
  'พิจิตร': 'Phichit',
  'พิษณุโลก': 'Phitsanulok',
  'เพชรบุรี': 'Phetchaburi',
  'เพชรบูรณ์': 'Phetchabun',
  'แพร่': 'Phrae',
  'ภูเก็ต': 'Phuket',
  'มหาสารคาม': 'Maha Sarakham',
  'มุกดาหาร': 'Mukdahan',
  'แม่ฮ่องสอน': 'Mae Hong Son',
  'ยโสธร': 'Yasothon',
  'ยะลา': 'Yala',
  'ร้อยเอ็ด': 'Roi Et',
  'ระนอง': 'Ranong',
  'ระยอง': 'Rayong',
  'ราชบุรี': 'Ratchaburi',
  'ลพบุรี': 'Lop Buri',
  'ลำปาง': 'Lampang',
  'ลำพูน': 'Lamphun',
  'เลย': 'Loei',
  'ศรีสะเกษ': 'Si Sa Ket',
  'สกลนคร': 'Sakon Nakhon',
  'สงขลา': 'Songkhla',
  'สตูล': 'Satun',
  'สมุทรปราการ': 'Samut Prakan',
  'สมุทรสงคราม': 'Samut Songkhram',
  'สมุทรสาคร': 'Samut Sakhon',
  'สระบุรี': 'Saraburi',
  'สระแก้ว': 'Sa Kaeo',
  'สิงห์บุรี': 'Sing Buri',
  'สุโขทัย': 'Sukhothai',
  'สุพรรณบุรี': 'Suphan Buri',
  'สุราษฎร์ธานี': 'Surat Thani',
  'สุรินทร์': 'Surin',
  'หนองคาย': 'Nong Khai',
  'หนองบัวลำภู': 'Nong Bua Lam Phu',
  'อ่างทอง': 'Ang Thong',
  'อุดรธานี': 'Udon Thani',
  'อุทัยธานี': 'Uthai Thani',
  'อุตรดิตถ์': 'Uttaradit',
  'อุบลราชธานี': 'Ubon Ratchathani',
  'อำนาจเจริญ': 'Amnat Charoen',
  'อำนาจเจริญ': 'Amnat Charoen',
};
const englishToThaiProvince = Object.fromEntries(
  Object.entries(thaiProvinceNameToEnglish).map(([thai, english]) => [english.toLowerCase(), thai])
);

const dataLabelPlugin = {
  id: 'dataLabelPlugin',
  afterDatasetsDraw(chart) {
    const ctx = chart.ctx;
    chart.data.datasets.forEach((dataset, datasetIndex) => {
      const meta = chart.getDatasetMeta(datasetIndex);
      meta.data.forEach((element, index) => {
        const value = dataset.data[index];
        if (value === null || value === undefined || value === '') return;
        const label = String(value);
        let x = element.x;
        let y = element.y;
        if (typeof element.tooltipPosition === 'function') {
          const pos = element.tooltipPosition();
          x = pos.x;
          y = pos.y;
        } else if (typeof element.getCenterPoint === 'function') {
          const pos = element.getCenterPoint();
          x = pos.x;
          y = pos.y;
        }
        ctx.save();
        ctx.fillStyle = '#f8fafc';
        ctx.font = '600 13px "Segoe UI", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(label, x, y);
        ctx.restore();
      });
    });
  },
};

fileInput.addEventListener('change', async (event) => {
  const file = event.target.files[0];
  if (!file) {
    return;
  }
  try {
    const rows = await parseExcel(file);
    if (!rows.length) {
      showMessage('ไม่พบแถวข้อมูลในไฟล์ Excel');
      return;
    }
    await renderDashboard(rows);
  } catch (error) {
    console.error(error);
    showMessage('เกิดข้อผิดพลาดในการอ่านไฟล์ Excel: ' + error.message);
  }
});

applyFilterButton?.addEventListener('click', applyProvinceFilter);
resetFilterButton?.addEventListener('click', resetProvinceFilter);

function applyProvinceFilter() {
  if (!provinceFilter) return;
  selectedProvinces = Array.from(provinceFilter.selectedOptions).map(opt => opt.value).filter(v => v);
  updateDashboard();
}

function resetProvinceFilter() {
  if (!provinceFilter) return;
  Array.from(provinceFilter.options).forEach(opt => opt.selected = false);
  selectedProvinces = [];
  selectedRegion = null;
  selectedType = null;
  selectedGender = null;
  updateDashboard();
}

function buildProvinceFilter(rows, key) {
  if (!provinceFilter || !key) return;
  const counts = countBy(rows, key);
  const provinces = Object.keys(counts);
  provinceFilter.innerHTML = `
    <option value="">ทั้งหมดจังหวัด</option>
    ${provinces.map((province) => `<option value="${province}">${province}</option>`).join('')}`;
}

function updateDashboard() {
  // Sync province filter from dropdown
  if (provinceFilter) {
    selectedProvinces = Array.from(provinceFilter.selectedOptions).map(opt => opt.value).filter(v => v);
  }
  
  // Apply all active filters to get filtered rows
  let filteredRows = currentRows;
  
  if (selectedProvinces.length > 0 && currentProvinceKey) {
    filteredRows = filteredRows.filter((row) => selectedProvinces.includes(normalizeValue(row[currentProvinceKey])));
  }
  if (selectedRegion && currentRegionKey) {
    filteredRows = filteredRows.filter((row) => normalizeValue(row[currentRegionKey]) === selectedRegion);
  }
  if (selectedType && currentRespondentTypeKey) {
    filteredRows = filteredRows.filter((row) => normalizeValue(row[currentRespondentTypeKey]) === selectedType);
  }
  if (selectedGender && currentGenderKey) {
    filteredRows = filteredRows.filter((row) => normalizeValue(row[currentGenderKey]) === selectedGender);
  }

  const regionCounts = countBy(filteredRows, currentRegionKey);
  const respondentCounts = countBy(filteredRows, currentRespondentTypeKey);
  const genderCounts = countBy(filteredRows, currentGenderKey);
  // municipalityCounts should reflect applied province filter as well
  const municipalityCounts = countBy(filteredRows, currentProvinceKey);

  summaryCards.innerHTML = '';
  addCard('จำนวนรายการทั้งหมด', currentRows.length);
  
  // Display active filters in summary
  let activeFilterCount = 0;
  if (selectedProvinces.length > 0) { activeFilterCount++; addCard('จังหวัด', selectedProvinces.join(', ')); }
  if (selectedRegion) { activeFilterCount++; addCard('ภูมิภาค', selectedRegion); }
  if (selectedType) { activeFilterCount++; addCard('ประเภทผู้ตอบ', selectedType); }
  if (selectedGender) { activeFilterCount++; addCard('เพศ', selectedGender); }
  
  addCard('จำนวนรายการที่แสดง', filteredRows.length);

  renderChart('municipalityChart', municipalityCounts, 'จังหวัด', 'barH');
  renderChart('regionChart', regionCounts, 'ภูมิภาค', 'barH');
  renderChart('typeChart', respondentCounts, 'จำนวนรายการตามประเภทบ้านเช่า', 'barH');
  renderChart('genderChart', genderCounts, 'เพศ', 'doughnut');
  // Render rent comparison by province using all available provinces from filteredRows
  if (currentProvinceKey && currentRentKey1 && currentRentKey2) {
    const avg1 = avgBy(filteredRows, currentProvinceKey, currentRentKey1);
    const avg2 = avgBy(filteredRows, currentProvinceKey, currentRentKey2);
    const provinceList = Object.keys(municipalityCounts);
    const labels = provinceList;
    const dataA = labels.map((p) => Math.round((avg1[p] || 0)));
    const dataB = labels.map((p) => Math.round((avg2[p] || 0)));
    const datasetA = { label: 'ค่าเช่าปี 2568 (บาท/เดือน)', data: dataA, backgroundColor: '#ef4444' };
    const datasetB = { label: 'ค่าเช่าปัจจุบัน (บาท/เดือน)', data: dataB, backgroundColor: '#3b82f6' };
    renderRentCompareChart('rentCompareChart', labels, datasetA, datasetB);
  }
  if (currentRespondentTypeKey && currentRentKey1 && currentRentKey2) {
    const avgType1 = avgBy(filteredRows, currentRespondentTypeKey, currentRentKey1);
    const avgType2 = avgBy(filteredRows, currentRespondentTypeKey, currentRentKey2);
    const typeList = Object.keys(countBy(filteredRows, currentRespondentTypeKey));
    const typeLabels = typeList;
    const typeDataA = typeLabels.map((t) => Math.round((avgType1[t] || 0)));
    const typeDataB = typeLabels.map((t) => Math.round((avgType2[t] || 0)));
    const typeDatasetA = { label: 'ค่าเช่าปี 2568 (บาท/เดือน)', data: typeDataA, backgroundColor: '#f97316' };
    const typeDatasetB = { label: 'ค่าเช่าปัจจุบัน (บาท/เดือน)', data: typeDataB, backgroundColor: '#22c55e' };
    renderRentCompareChart('rentCompareTypeChart', typeLabels, typeDatasetA, typeDatasetB);
  }
  renderPreviewTable(currentKeys, filteredRows);
  renderThailandMap(filteredRows);

  // Build filter message
  let filterMessage = 'โหลดข้อมูลสำเร็จแล้ว สามารถเลื่อนดูกราฟและตัวอย่างข้อมูลได้ด้านล่าง';
  const activeFilters = [];
  if (selectedProvinces.length > 0) activeFilters.push(`จังหวัด: ${selectedProvinces.join(', ')}`);
  if (selectedRegion) activeFilters.push(`ภูมิภาค: ${selectedRegion}`);
  if (selectedType) activeFilters.push(`ประเภทผู้ตอบ: ${selectedType}`);
  if (selectedGender) activeFilters.push(`เพศ: ${selectedGender}`);
  
  if (activeFilters.length > 0) {
    filterMessage = `กรองข้อมูล: ${activeFilters.join(' + ')}`;
  }
  messageBox.textContent = filterMessage;
}


function showMessage(text) {
  messageBox.textContent = text;
}

function parseExcel(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = new Uint8Array(event.target.result);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const json = XLSX.utils.sheet_to_json(worksheet, { defval: '' });
        resolve(json);
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = reject;
    reader.readAsArrayBuffer(file);
  });
}

async function renderDashboard(rows) {
  dashboard.classList.remove('hidden');
  currentRows = rows;
  currentKeys = Object.keys(rows[0]);

  console.log('All columns:', currentKeys);

  currentProvinceKey = getHeaderKey(currentKeys, ['[จังหวัด]', 'สถานที่ตั้งของบ้านเช่าปัจจุบัน', 'จังหวัด', 'พื้นที่เทศบาล', 'ระบุชื่อเทศบาล', 'เทศบาล']);
  currentRegionKey = getHeaderKey(currentKeys, ['เลือกภูมิภาค', 'ภูมิภาค', 'ภาค']);
  currentRespondentTypeKey = getHeaderKey(currentKeys, ['ประเภทบ้านเช่า', 'ประเภทบ้านเช่า (B2)', 'B2', 'ประเภทผู้ตอบแบบสอบถาม', 'ประเภทผู้ตอบ']);
  currentGenderKey = getHeaderKey(currentKeys, ['เพศ', 'ชาย', 'หญิง', 'gender']);
  currentRentKey1 = getHeaderKey(currentKeys, ['1. ค่าเช่าปี 2568', 'ค่าเช่าปี 2568', '2568', 'ค่าเช่าปี']);
  currentRentKey2 = getHeaderKey(currentKeys, ['1. ค่าเช่าปัจจุบัน', 'ค่าเช่าปัจจุบัน', 'ปัจจุบัน', 'ค่าเช่าปัจจุบัน (บาท/เดือน)']);

  console.log('Municipality Key:', currentProvinceKey);
  console.log('Gender Key:', currentGenderKey);

  buildProvinceFilter(rows, currentProvinceKey);
  await loadThailandGeoJson();
  updateDashboard();
}

function addCard(label, value) {
  const card = document.createElement('div');
  card.className = 'card';
  card.innerHTML = `<h3>${label}</h3><p>${value}</p>`;
  summaryCards.appendChild(card);
}

function getHeaderKey(keys, candidates) {
  const lowerKeys = keys.map((k) => k.toString().toLowerCase());
  for (const candidate of candidates) {
    const lowerCandidate = candidate.toLowerCase();
    const index = lowerKeys.findIndex((key) => key.includes(lowerCandidate));
    if (index >= 0) {
      return keys[index];
    }
  }
  return keys[0] || null;
}

function countUnique(rows, key) {
  if (!key) return 0;
  const set = new Set(rows.map((row) => normalizeValue(row[key])));
  set.delete('');
  return set.size;
}

function countBy(rows, key) {
  const counts = {};
  if (!key) return counts;
  rows.forEach((row) => {
    const value = normalizeValue(row[key]);
    const label = value || 'ไม่ระบุ';
    counts[label] = (counts[label] || 0) + 1;
  });
  const sorted = sortCounts(counts);
  // ลบข้อมูลที่มีค่า 0 หรือ key ที่เป็นตัวเลขเดียว
  Object.keys(sorted).forEach((key) => {
    if (sorted[key] === 0 || /^\d+$/.test(key)) {
      delete sorted[key];
    }
  });
  return sorted;
}

function avgBy(rows, groupKey, valueKey) {
  const sums = {};
  const counts = {};
  if (!groupKey || !valueKey) return {};
  rows.forEach((row) => {
    const group = normalizeValue(row[groupKey]) || 'ไม่ระบุ';
    let raw = row[valueKey];
    if (raw === undefined || raw === null || raw === '') return;
    // Remove commas and non-numeric characters except dot and minus
    const num = parseFloat(String(raw).replace(/[^0-9.-]+/g, ''));
    if (!Number.isFinite(num)) return;
    sums[group] = (sums[group] || 0) + num;
    counts[group] = (counts[group] || 0) + 1;
  });
  const avg = {};
  Object.keys(sums).forEach((k) => {
    avg[k] = counts[k] ? sums[k] / counts[k] : 0;
  });
  return avg;
}

function sortCounts(counts) {
  return Object.fromEntries(
    Object.entries(counts).sort((a, b) => b[1] - a[1])
  );
}

function normalizeValue(value) {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value).trim();
}

function renderChart(canvasId, counts, label, chartType = 'bar') {
  const ctx = document.getElementById(canvasId).getContext('2d');
  const canvas = document.getElementById(canvasId);
  
  // ตั้งค่า canvas height สำหรับ horizontal bars
  if (chartType === 'barH') {
    const numItems = Object.keys(counts).length;
    const height = Math.min(Math.max(400, numItems * 40), 1200);
    canvas.style.height = height + 'px';
    canvas.style.width = '100%';
  } else {
    // default (non-rent) charts keep a compact height
    canvas.style.height = '320px';
    canvas.style.width = '100%';
  }
  
  const labels = Object.keys(counts);
  const values = Object.values(counts);
  const genderColorMap = {
    '1. ชาย': '#3b82f6',
    '2. หญิง': '#f9a8d4',
    ชาย: '#3b82f6',
    หญิง: '#f9a8d4',
    male: '#3b82f6',
    female: '#f9a8d4',
  };
  const backgroundColors = labels.map((label) => {
    if (chartType === 'doughnut') {
      return genderColorMap[label] || '#d8b4fe';
    }
    return `hsl(${(labels.indexOf(label) * 45) % 360}, 75%, 60%)`;
  });

  if (canvasId === 'regionChart' && regionChart) {
    regionChart.destroy();
  }
  if (canvasId === 'typeChart' && typeChart) {
    typeChart.destroy();
  }
  if (canvasId === 'genderChart' && genderChart) {
    genderChart.destroy();
  }
  if (canvasId === 'municipalityChart' && municipalityChart) {
    municipalityChart.destroy();
  }

  if (canvasId === 'rentCompareChart' && rentCompareChart) {
    rentCompareChart.destroy();
  }
  if (canvasId === 'rentCompareTypeChart' && rentCompareTypeChart) {
    rentCompareTypeChart.destroy();
  }

  const isHorizontal = chartType === 'barH';
  const actualChartType = chartType === 'barH' ? 'bar' : chartType;
  
  // Callback for clicking on chart elements
  const handleChartClick = (event, elements) => {
    if (!elements || elements.length === 0) return;
    const clickedElement = elements[0];
    const label = labels[clickedElement.index];
    
    // Set the appropriate filter based on which chart was clicked
    if (canvasId === 'municipalityChart' && currentProvinceKey) {
      selectedProvince = label;
    } else if (canvasId === 'regionChart' && currentRegionKey) {
      selectedRegion = label;
    } else if (canvasId === 'typeChart' && currentRespondentTypeKey) {
      selectedType = label;
    } else if (canvasId === 'genderChart' && currentGenderKey) {
      selectedGender = label;
    }
    
    // Update dashboard with new filter(s)
    updateDashboard();
  };
  
    const chart = new Chart(ctx, {
    type: actualChartType,
    data: {
      labels,
      datasets: [
        {
          label: 'จำนวนรายการ',
          data: values,
          backgroundColor: backgroundColors,
          borderRadius: (chartType === 'bar' || chartType === 'barH') ? 8 : 0,
        },
      ],
    },
    options: {
      indexAxis: isHorizontal ? 'y' : 'x',
      responsive: true,
      maintainAspectRatio: false,
      elements: {
        bar: {
          // limit bar thickness so bars don't grow too wide on big canvases
          maxBarThickness: 80,
        },
      },
      animation: false,
      transitions: {},
      onClick: handleChartClick,
      plugins: {
        legend: {
          display: chartType !== 'bar' && chartType !== 'barH',
          position: chartType === 'doughnut' ? 'bottom' : 'top',
          labels: {
            color: '#ffffff',
            padding: 18,
            font: {
              size: 13,
              weight: '500',
            },
          },
        },
        tooltip: {
          mode: 'index',
          intersect: false,
          bodyColor: '#f8fafc',
          titleColor: '#f8fafc',
          backgroundColor: '#0f172a',
          borderColor: 'rgba(148, 163, 184, 0.3)',
          borderWidth: 1,
        },
      },
      scales: (chartType === 'bar' || chartType === 'barH') ? {
        x: {
          ticks: {
            color: '#cbd5e1',
            font: { size: 12 },
          },
          grid: { display: false },
        },
        y: {
          ticks: {
            color: '#cbd5e1',
            precision: 0,
            font: { size: 12 },
          },
          grid: {
            color: 'rgba(148,163,184,0.15)',
          },
        },
      } : {},
    },
    plugins: (chartType === 'bar' || chartType === 'barH') ? [dataLabelPlugin] : [],
  });

  if (canvasId === 'regionChart') {
    regionChart = chart;
  } else if (canvasId === 'typeChart') {
    typeChart = chart;
  } else if (canvasId === 'genderChart') {
    genderChart = chart;
  } else if (canvasId === 'municipalityChart') {
    municipalityChart = chart;
  }
}

  function renderRentCompareChart(canvasId, labels, datasetA, datasetB) {
    const ctx = document.getElementById(canvasId).getContext('2d');
    const canvas = document.getElementById(canvasId);
    // Make rent comparison chart significantly taller and allow many labels
    const height = Math.min(Math.max(720, labels.length * 36), 1200);
    canvas.style.height = height + 'px';

    // Compute canvas pixel width based on number of labels so it can scroll horizontally
    const approxBarGroupWidth = 60; // px per label group (two bars)
    const padding = 120; // left/right padding for axes/labels
    const totalWidth = Math.max(canvas.parentElement.clientWidth, labels.length * approxBarGroupWidth + padding);

    // Set actual canvas size (use pixel dimensions so Chart.js renders at correct resolution)
    const canvasWidth = Math.min(Math.max(totalWidth, 700), 8000);
    canvas.width = canvasWidth;
    canvas.style.width = canvasWidth + 'px';

    if (canvasId === 'rentCompareChart' && rentCompareChart) {
      rentCompareChart.destroy();
    }
    if (canvasId === 'rentCompareTypeChart' && rentCompareTypeChart) {
      rentCompareTypeChart.destroy();
    }

    // Callback for clicking on rent comparison chart
    const handleRentClick = (event, elements) => {
      if (!elements || elements.length === 0) return;
      const clickedElement = elements[0];
      const label = labels[clickedElement.index];
      
      if (canvasId === 'rentCompareChart' && currentProvinceKey) {
        selectedProvince = label;
      }
      if (canvasId === 'rentCompareTypeChart' && currentRespondentTypeKey) {
        selectedType = label;
      }
      updateDashboard();
    };

    // For a horizontally-scrollable large canvas, make chart non-responsive
    const chart = new Chart(ctx, {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: datasetA.label,
            data: datasetA.data,
            backgroundColor: datasetA.backgroundColor || '#ef4444',
          },
          {
            label: datasetB.label,
            data: datasetB.data,
            backgroundColor: datasetB.backgroundColor || '#3b82f6',
          },
        ],
      },
      options: {
        responsive: false,
        maintainAspectRatio: false,
        animation: false,
        onClick: handleRentClick,
        scales: {
          x: { ticks: { color: '#cbd5e1' }, grid: { display: false } },
          y: { ticks: { color: '#cbd5e1', beginAtZero: true }, grid: { color: 'rgba(148,163,184,0.15)' } },
        },
        plugins: {
          tooltip: { bodyColor: '#f8fafc', titleColor: '#f8fafc', backgroundColor: '#0f172a' },
          legend: { labels: { color: '#ffffff' } },
        },
        elements: {
          bar: {
            maxBarThickness: 72,
          },
        },
      },
    });

    if (canvasId === 'rentCompareChart') {
      rentCompareChart = chart;
    }
    if (canvasId === 'rentCompareTypeChart') {
      rentCompareTypeChart = chart;
    }
  }

function renderPreviewTable(keys, rows) {
  const headerRow = document.createElement('tr');
  keys.slice(0, 8).forEach((key) => {
    const th = document.createElement('th');
    th.textContent = key;
    headerRow.appendChild(th);
  });
  dataPreview.innerHTML = '';
  dataPreview.appendChild(headerRow);

  rows.slice(0, 5).forEach((row) => {
    const tr = document.createElement('tr');
    keys.slice(0, 8).forEach((key) => {
      const td = document.createElement('td');
      td.textContent = normalizeValue(row[key]);
      tr.appendChild(td);
    });
    dataPreview.appendChild(tr);
  });
}

async function loadThailandGeoJson() {
  if (thailandMapFeatures) return;
  try {
    const response = await fetch('https://code.highcharts.com/mapdata/countries/th/th-all.geo.json');
    if (!response.ok) {
      throw new Error('ไม่สามารถโหลดข้อมูลแผนที่ประเทศไทยได้');
    }
    const data = await response.json();
    thailandMapFeatures = data.features || [];
  } catch (err) {
    console.error('Map load failed:', err);
    thailandMapFeatures = [];
  }
}

function normalizeProvinceForMap(value) {
  const normalized = normalizeValue(value);
  if (!normalized) return '';
  return (thaiProvinceNameToEnglish[normalized] || normalized).toLowerCase();
}

function getGeoBounds(features) {
  const bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  features.forEach((feature) => {
    const coords = feature.geometry?.coordinates || [];
    const flatPoints = flattenCoordinates(coords);
    flatPoints.forEach(([x, y]) => {
      if (typeof x === 'number' && typeof y === 'number') {
        bounds.minX = Math.min(bounds.minX, x);
        bounds.maxX = Math.max(bounds.maxX, x);
        bounds.minY = Math.min(bounds.minY, y);
        bounds.maxY = Math.max(bounds.maxY, y);
      }
    });
  });
  return bounds;
}

function flattenCoordinates(coords) {
  const points = [];
  if (!Array.isArray(coords)) return points;
  if (typeof coords[0] === 'number') {
    return [coords];
  }
  coords.forEach((item) => {
    points.push(...flattenCoordinates(item));
  });
  return points;
}

function buildGeoPath(coordinates, transform) {
  if (!Array.isArray(coordinates) || !coordinates.length) return '';
  if (typeof coordinates[0][0][0] === 'number') {
    // Polygon
    return coordinates.map((ring) => {
      const path = ring.map(([x, y], index) => {
        const [tx, ty] = transformPoint([x, y], transform);
        return `${index === 0 ? 'M' : 'L'}${tx} ${ty}`;
      }).join(' ');
      return `${path} Z`;
    }).join(' ');
  }
  // MultiPolygon
  return coordinates.map((polygon) => buildGeoPath(polygon, transform)).join(' ');
}

function transformPoint([x, y], transform) {
  return [x * transform.scale + transform.offsetX, -y * transform.scale + transform.offsetY];
}

function buildTransform(bounds, width, height, padding = 20) {
  const availableWidth = width - padding * 2;
  const availableHeight = height - padding * 2;
  const scaleX = availableWidth / (bounds.maxX - bounds.minX);
  const scaleY = availableHeight / (bounds.maxY - bounds.minY);
  const scale = Math.min(scaleX, scaleY);

  const contentWidth = (bounds.maxX - bounds.minX) * scale;
  const contentHeight = (bounds.maxY - bounds.minY) * scale;
  const extraX = Math.max(0, availableWidth - contentWidth);
  const extraY = Math.max(0, availableHeight - contentHeight);

  const offsetX = padding + extraX / 2 - bounds.minX * scale;
  const offsetY = height - padding - extraY / 2 + bounds.minY * scale;
  return { scale, offsetX, offsetY };
}

function getColorForValue(value, min, max) {
  if (value == null || Number.isNaN(value)) {
    return '#1f2937';
  }
  if (max <= min) {
    return '#f97316';
  }
  const ratio = Math.max(0, Math.min(1, (value - min) / (max - min)));
  const hue = 40 - ratio * 40;
  return `hsl(${hue}, 88%, 60%)`;
}

function renderMapLegend(min, max) {
  const legend = document.getElementById('mapLegend');
  if (!legend) return;
  if (min === null || max === null || min === undefined || max === undefined) {
    legend.innerHTML = '<span class="map-legend-title">ไม่มีข้อมูลค่าเช่าปัจจุบัน</span>';
    return;
  }
  const steps = [min, min + (max - min) * 0.33, min + (max - min) * 0.66, max];
  legend.innerHTML = `
    <div class="map-legend-title">ค่าเช่าปัจจุบันเฉลี่ย (บาท/เดือน)</div>
    <div class="map-legend-scale">
      ${steps
        .map((step) => `<span class="map-legend-step" style="background:${getColorForValue(step, min, max)}"></span>`) 
        .join('')}
      <span>${Math.round(min)}</span>
      <span>${Math.round((min + max) / 2)}</span>
      <span>${Math.round(max)}</span>
    </div>
  `;
}

function renderThailandMap(rows) {
  const svg = document.getElementById('thailandMap');
  const legend = document.getElementById('mapLegend');
  if (!svg || !legend) return;
  svg.innerHTML = '';
  if (!thailandMapFeatures || thailandMapFeatures.length === 0) {
    svg.innerHTML = '<text x="50%" y="50%" fill="#cbd5e1" text-anchor="middle" dominant-baseline="middle">ไม่สามารถโหลดแผนที่ประเทศไทยได้</text>';
    legend.innerHTML = '';
    return;
  }

  const provinceSums = {};
  const provinceCounts = {};
  rows.forEach((row) => {
    const rawProvince = normalizeValue(row[currentProvinceKey]);
    const normalizedProvince = normalizeProvinceForMap(rawProvince);
    if (!normalizedProvince) return;
    const rawRent = row[currentRentKey2];
    const num = parseFloat(String(rawRent).replace(/[^0-9.-]+/g, ''));
    if (!Number.isFinite(num)) return;
    provinceSums[normalizedProvince] = (provinceSums[normalizedProvince] || 0) + num;
    provinceCounts[normalizedProvince] = (provinceCounts[normalizedProvince] || 0) + 1;
  });

  const averageRent = {};
  Object.keys(provinceSums).forEach((provinceKey) => {
    averageRent[provinceKey] = provinceSums[provinceKey] / provinceCounts[provinceKey];
  });

  const values = Object.values(averageRent);
  const min = values.length ? Math.min(...values) : null;
  const max = values.length ? Math.max(...values) : null;
  renderMapLegend(min, max);

  const bounds = getGeoBounds(thailandMapFeatures);
  const container = svg.parentElement;
  const width = container ? container.clientWidth : 1200;
  const height = container ? container.clientHeight : 720;
  const transform = buildTransform(bounds, width, height, 18);
  svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
  svg.setAttribute('width', width);
  svg.setAttribute('height', height);

  thailandMapFeatures.forEach((feature) => {
    const coords = feature.geometry?.coordinates;
    if (!coords) return;
    const pathData = buildGeoPath(coords, transform);
    if (!pathData) return;
    const featureName = normalizeValue(feature.properties?.name || feature.properties?.['hc-key'] || '');
    const featureKey = featureName.toLowerCase();
    const provinceThai = englishToThaiProvince[featureKey] || featureName;
    const provinceValue = averageRent[featureKey] || averageRent[normalizeProvinceForMap(provinceThai)];
    const hasData = provinceValue != null && !Number.isNaN(provinceValue);
    const fill = hasData ? getColorForValue(provinceValue, min, max) : 'none';
    const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', pathData);
    path.setAttribute('fill', fill);
    if (!hasData) {
      path.classList.add('no-data');
    }
    path.setAttribute('data-province', provinceThai);
    path.setAttribute('data-value', hasData ? Math.round(provinceValue) : 'ไม่มีข้อมูล');
    if (selectedProvinces.some(p => normalizeProvinceForMap(p) === normalizeProvinceForMap(provinceThai))) {
      path.classList.add('active');
    }
    path.addEventListener('click', () => {
      const provinceThaiName = englishToThaiProvince[featureKey] || provinceThai;
      if (selectedProvinces.includes(provinceThaiName)) {
        selectedProvinces = selectedProvinces.filter(p => p !== provinceThaiName);
      } else {
        selectedProvinces.push(provinceThaiName);
      }
      if (provinceFilter) {
        Array.from(provinceFilter.options).forEach(opt => {
          opt.selected = selectedProvinces.includes(opt.value);
        });
      }
      updateDashboard();
    });
    path.addEventListener('mouseenter', () => {
      svg.style.cursor = 'pointer';
    });
    const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
    title.textContent = `${provinceThai}: ${hasData ? Math.round(provinceValue) + ' บาท/เดือน' : 'ไม่มีข้อมูล'}`;
    path.appendChild(title);
    svg.appendChild(path);
  });
}
