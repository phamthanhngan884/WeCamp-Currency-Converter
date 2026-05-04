// Initialize Lucide icons
lucide.createIcons();

const amountInput = document.getElementById('amount');
const fromCurrency = document.getElementById('from-currency');
const toCurrency = document.getElementById('to-currency');
const swapBtn = document.getElementById('swap-btn');
const convertBtn = document.getElementById('convert-btn');
const rateInfo = document.getElementById('rate-info');
const convertedAmount = document.getElementById('converted-amount');
const resultContainer = document.getElementById('result-container');
const quickBtns = document.querySelectorAll('.quick-btn');

// Common currencies to show at the top
const commonCurrencies = ['USD', 'VND', 'EUR', 'GBP', 'JPY', 'CNY', 'KRW', 'SGD', 'AUD', 'CAD'];

// Fetch supported currencies and populate selects
async function init() {
    try {
        const response = await fetch('https://open.er-api.com/v6/latest/USD');
        const data = await response.json();
        
        if (data.result === 'success') {
            const currencies = Object.keys(data.rates);
            
            // Populate select options
            populateSelect(fromCurrency, currencies, 'USD');
            populateSelect(toCurrency, currencies, 'VND');
            
            // Initial conversion
            convert();
        }
    } catch (error) {
        console.error('Error fetching currencies:', error);
        rateInfo.textContent = 'Lỗi kết nối API';
    }
}

function populateSelect(selectElement, currencies, defaultValue) {
    // Sort currencies: common ones first, then alphabetical
    const sortedCurrencies = [...currencies].sort((a, b) => {
        const aIndex = commonCurrencies.indexOf(a);
        const bIndex = commonCurrencies.indexOf(b);
        
        if (aIndex !== -1 && bIndex !== -1) return aIndex - bIndex;
        if (aIndex !== -1) return -1;
        if (bIndex !== -1) return 1;
        return a.localeCompare(b);
    });

    sortedCurrencies.forEach(currency => {
        const option = document.createElement('option');
        option.value = currency;
        option.textContent = currency;
        if (currency === defaultValue) option.selected = true;
        selectElement.appendChild(option);
    });
}

async function convert() {
    const amount = amountInput.value;
    const from = fromCurrency.value;
    const to = toCurrency.value;

    if (!amount || amount <= 0) return;

    // Show loading state
    resultContainer.classList.add('loading');
    convertBtn.disabled = true;

    try {
        const response = await fetch(`https://open.er-api.com/v6/latest/${from}`);
        const data = await response.json();

        if (data.result === 'success') {
            const rate = data.rates[to];
            const total = (amount * rate).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2
            });

            rateInfo.textContent = `1 ${from} = ${rate.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${to}`;
            convertedAmount.textContent = `${total} ${to}`;
        }
    } catch (error) {
        console.error('Conversion error:', error);
        rateInfo.textContent = 'Không thể lấy tỷ giá';
    } finally {
        resultContainer.classList.remove('loading');
        convertBtn.disabled = false;
    }
}

// Swap currencies
swapBtn.addEventListener('click', () => {
    const temp = fromCurrency.value;
    fromCurrency.value = toCurrency.value;
    toCurrency.value = temp;
    
    // Add animation class
    swapBtn.classList.add('active');
    setTimeout(() => swapBtn.classList.remove('active'), 300);
    
    convert();
});

// Event listeners
convertBtn.addEventListener('click', convert);
amountInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') convert();
});

// Optional: Live update on select change
fromCurrency.addEventListener('change', convert);
toCurrency.addEventListener('change', convert);

// Quick access buttons
quickBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const selected = btn.getAttribute('data-currency');
        
        // If clicking already selected 'from', do nothing or swap? 
        // Let's set 'from' if it's different from current 'to', else set 'to'
        if (fromCurrency.value !== selected) {
            fromCurrency.value = selected;
        } else {
            // If already from, swap to 'to'
            toCurrency.value = selected;
        }
        
        // Update active class
        quickBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        
        convert();
    });
});

// Start the app
init();
