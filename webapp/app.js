const tg = window.Telegram.WebApp;

tg.expand(); // Expand web app to full screen

// Mock Data for Houses
const houses = [
    {
        id: 1,
        title: "Коттедж 80 м²",
        price: 6000000,
        area: 80,
        land: 4,
        img: "https://images.unsplash.com/photo-1512917774080-9991f1c4c750?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
        desc: "Компактный дом с террасой. Идеально для небольшой семьи. Скважина, септик, тепловой насос в комплекте."
    },
    {
        id: 2,
        title: "Коттедж 100 м²",
        price: 7500000,
        area: 100,
        land: 5,
        img: "https://images.unsplash.com/photo-1580587771525-78b9dba3b914?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
        desc: "Просторный дом с панорамными окнами. Парковая зона рядом."
    },
    {
        id: 3,
        title: "Вилла 140 м²",
        price: 10500000,
        area: 140,
        land: 6,
        img: "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
        desc: "Премиальный коттедж. 4 спальни, огромная кухня-гостиная. На территории поселка бассейн."
    }
];

const catalog = document.getElementById('catalog');
const filterBtns = document.querySelectorAll('.filter-btn');

const modal = document.getElementById('house-modal');
const closeBtn = document.querySelector('.close-btn');
const bookBtn = document.getElementById('book-btn');
const downPaymentInput = document.getElementById('down-payment');
const monthlyPaymentSpan = document.getElementById('monthly-payment');

let currentHouse = null;

// Format numbers
const formatPrice = (price) => {
    return new Intl.NumberFormat('ru-RU').format(price) + ' ₽';
};

// Render catalog
const renderCatalog = (filter = 'all') => {
    catalog.innerHTML = '';
    
    let filteredHouses = houses;
    if (filter === '80') filteredHouses = houses.filter(h => h.area < 100);
    if (filter === '120') filteredHouses = houses.filter(h => h.area >= 100);

    filteredHouses.forEach(house => {
        const card = document.createElement('div');
        card.className = 'card';
        card.innerHTML = `
            <img src="${house.img}" alt="${house.title}">
            <div class="card-info">
                <h3 class="card-title">${house.title}</h3>
                <p class="card-price">${formatPrice(house.price)}</p>
                <div class="card-details">
                    <span>${house.area} м²</span>
                    <span>${house.land} сот.</span>
                </div>
            </div>
        `;
        card.onclick = () => openModal(house);
        catalog.appendChild(card);
    });
};

// Filtering
filterBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
        filterBtns.forEach(b => b.classList.remove('active'));
        e.target.classList.add('active');
        renderCatalog(e.target.dataset.filter);
    });
});

// Calculate Mortgage (Simplified 6% Family Mortgage, 20 years)
const calculateMortgage = () => {
    if (!currentHouse) return;
    const downPayment = parseInt(downPaymentInput.value) || 0;
    const loanAmount = currentHouse.price - downPayment;
    
    if (loanAmount <= 0) {
        monthlyPaymentSpan.textContent = "0";
        return;
    }
    
    // Formula: M = P[r(1+r)^n/((1+r)^n-1)]
    // r = 6% / 12 = 0.005
    // n = 20 * 12 = 240
    const r = 0.06 / 12;
    const n = 240;
    const M = loanAmount * (r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
    
    monthlyPaymentSpan.textContent = formatPrice(Math.round(M));
};

// Modal Logic
const openModal = (house) => {
    currentHouse = house;
    document.getElementById('modal-img').src = house.img;
    document.getElementById('modal-title').textContent = house.title;
    document.getElementById('modal-price').textContent = formatPrice(house.price);
    document.getElementById('modal-area').textContent = house.area;
    document.getElementById('modal-land').textContent = house.land;
    document.getElementById('modal-desc').textContent = house.desc;
    
    downPaymentInput.value = house.price * 0.2; // 20% default down payment
    calculateMortgage();
    
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
};

closeBtn.onclick = () => {
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
};

downPaymentInput.addEventListener('input', calculateMortgage);

// Booking
bookBtn.onclick = () => {
    const data = {
        houseId: currentHouse.id,
        title: currentHouse.title,
        price: currentHouse.price,
        downPayment: downPaymentInput.value,
        monthly: monthlyPaymentSpan.textContent
    };
    
    // Send data back to Telegram bot
    tg.sendData(JSON.stringify(data));
};

// Init
renderCatalog();
