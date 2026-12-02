// ============================================
// দৈনিক খরচের হিসাব অ্যাপ — মূল লজিক
// ============================================

// বাংলা সংখ্যায় রূপান্তর
function toBanglaNumber(num) {
  const banglaDigits = ['০','১','২','৩','৪','৫','৬','৭','৮','৯'];
  return num.toString().replace(/\d/g, d => banglaDigits[d]);
}

// সংখ্যাকে টাকার ফরম্যাটে (কমা সহ) দেখানো
function formatMoney(amount) {
  const num = Number(amount) || 0;
  const formatted = num.toLocaleString('en-IN');
  return toBanglaNumber(formatted);
}

// ---------- State ----------
const STORAGE_KEY = 'expenseTrackerData';

let state = {
  heading: 'ভুট্টা চাষের খরচ',
  items: []
};

function loadData() {
  const saved = localStorage.getItem(STORAGE_KEY);
  if (saved) {
    try {
      state = JSON.parse(saved);
      if (!state.items) state.items = [];
    } catch (e) {
      console.warn('ডেটা লোড ব্যর্থ:', e);
    }
  }
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

// ---------- DOM ----------
const headingInput = document.getElementById('headingInput');
const setHeadingBtn = document.getElementById('setHeadingBtn');
const tableHeading = document.getElementById('tableHeading');
const expenseBody = document.getElementById('expenseBody');
const totalAmountEl = document.getElementById('totalAmount');
const itemName = document.getElementById('itemName');
const itemAmount = document.getElementById('itemAmount');
const addBtn = document.getElementById('addBtn');
const printBtn = document.getElementById('printBtn');
const clearBtn = document.getElementById('clearBtn');

// ---------- রেন্ডার ----------
function render() {
  tableHeading.textContent = state.heading || 'খরচের হিসাব';
  headingInput.value = state.heading || '';

  expenseBody.innerHTML = '';

  if (state.items.length === 0) {
    expenseBody.innerHTML = `
      <tr>
        <td colspan="3" style="text-align:center;color:#90a4ae;padding:16px;">
          এখনো কোনো খরচ যোগ করা হয়নি
        </td>
      </tr>
    `;
  } else {
    state.items.forEach((item, index) => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td class="name-col">${escapeHtml(item.name)}</td>
        <td class="amount-col">${formatMoney(item.amount)}</td>
        <td class="action-col no-print">
          <button class="delete-btn" data-index="${index}" title="মুছুন">✕</button>
        </td>
      `;
      expenseBody.appendChild(tr);
    });
  }

  const total = state.items.reduce((sum, item) => sum + (Number(item.amount) || 0), 0);
  totalAmountEl.textContent = formatMoney(total);
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// ---------- অ্যাকশন ----------
setHeadingBtn.addEventListener('click', () => {
  const val = headingInput.value.trim();
  if (!val) {
    alert('খরচের খাতের নাম লিখুন');
    return;
  }
  state.heading = val;
  saveData();
  render();
});

// 🔥 নতুন খরচ যোগ করার ফাংশন (আরও শক্তিশালী করা হয়েছে)
function addItem() {
  const name = itemName.value.trim();
  
  // ইনপুট ভ্যালু থেকে কমা (,) সরিয়ে নেওয়া হচ্ছে (যদি কেউ ৩,৪০০ লেখে)
  let amountStr = itemAmount.value.replace(/,/g, '');
  const amount = parseFloat(amountStr);

  if (!name) {
    alert('খরচের নাম লিখুন');
    itemName.focus();
    return;
  }
  if (isNaN(amount) || amount < 0) {
    alert('সঠিক দাম লিখুন (শুধু সংখ্যা লিখুন)');
    itemAmount.focus();
    return;
  }

  // ডেটা যোগ করা
  state.items.push({ name, amount });
  saveData();
  render();

  // ফর্ম খালি করা
  itemName.value = '';
  itemAmount.value = '';
  itemName.focus();
}

// বাটনে ক্লিক করলে যাতে কাজ করে
addBtn.addEventListener('click', function(e) {
  e.preventDefault(); // পেজ রিফ্রেশ হওয়া আটকায়
  addItem();
});

// Enter চাপলে যাতে কাজ করে
[itemName, itemAmount].forEach(input => {
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addItem();
    }
  });
});

// ডিলিট বাটন
expenseBody.addEventListener('click', (e) => {
  if (e.target.classList.contains('delete-btn')) {
    const index = Number(e.target.dataset.index);
    if (confirm(`"${state.items[index].name}" মুছে ফেলবেন?`)) {
      state.items.splice(index, 1);
      saveData();
      render();
    }
  }
});

// প্রিন্ট
printBtn.addEventListener('click', () => {
  if (state.items.length === 0) {
    alert('প্রথমে কিছু খরচ যোগ করুন');
    return;
  }
  window.print();
});

// সব মুছুন
clearBtn.addEventListener('click', () => {
  if (state.items.length === 0) return;
  if (confirm('সব খরচ মুছে ফেলবেন? এটি ফেরানো যাবে না।')) {
    state.items = [];
    saveData();
    render();
  }
});

// ---------- ইনিশিয়ালাইজ ----------
loadData();
render();