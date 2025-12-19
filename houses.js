// houses.js - Updated with better error handling
document.addEventListener('DOMContentLoaded', function() {
    console.log('Document loaded, initializing houses page...');
    loadHouses();
    setupEventListeners();
});

function setupEventListeners() {
    console.log('Setting up event listeners...');
    
    // Search functionality
    const searchInput = document.getElementById('search-input');
    if (searchInput) {
        searchInput.addEventListener('input', filterHouses);
    }
    
    // Filter functionality
    const typeFilter = document.getElementById('type-filter');
    const priceFilter = document.getElementById('price-filter');
    const floorFilter = document.getElementById('floor-filter');
    
    if (typeFilter) typeFilter.addEventListener('change', filterHouses);
    if (priceFilter) priceFilter.addEventListener('change', filterHouses);
    if (floorFilter) floorFilter.addEventListener('change', filterHouses);
    
    // Reset filters
    const resetBtn = document.getElementById('reset-filters');
    if (resetBtn) {
        resetBtn.addEventListener('click', function() {
            document.getElementById('search-input').value = '';
            document.getElementById('type-filter').value = '';
            document.getElementById('price-filter').value = '';
            document.getElementById('floor-filter').value = '';
            loadHouses();
        });
    }
    
    // Modal close functionality
    const closeModalBtn = document.querySelector('.close-modal');
    const cancelBookingBtn = document.getElementById('cancel-booking');
    
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (cancelBookingBtn) cancelBookingBtn.addEventListener('click', closeModal);
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        const modal = document.getElementById('booking-modal');
        if (event.target === modal) {
            closeModal();
        }
    });
}

async function loadHouses() {
    console.log('Loading houses...');
    
    const loadingIndicator = document.getElementById('loading-indicator');
    const housesGrid = document.getElementById('houses-grid');
    const noResults = document.getElementById('no-results');
    
    if (loadingIndicator) loadingIndicator.style.display = 'flex';
    if (housesGrid) housesGrid.innerHTML = '';
    if (noResults) noResults.style.display = 'none';
    
    try {
        console.log('Fetching houses from PHP...');
        const response = await fetch('php/get_available_houses.php');
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const houses = await response.json();
        console.log('Houses loaded:', houses);
        
        if (loadingIndicator) loadingIndicator.style.display = 'none';
        
        if (!houses || houses.length === 0) {
            console.log('No houses found');
            if (noResults) noResults.style.display = 'block';
            return;
        }
        
        if (housesGrid) {
            houses.forEach(house => {
                const houseCard = createHouseCard(house);
                housesGrid.appendChild(houseCard);
            });
        }
        
    } catch (error) {
        console.error('Error loading houses:', error);
        if (loadingIndicator) loadingIndicator.style.display = 'none';
        if (housesGrid) {
            housesGrid.innerHTML = `
                <div class="error-message" style="grid-column: 1 / -1; text-align: center; padding: 40px;">
                    <i class="fas fa-exclamation-triangle" style="font-size: 50px; color: #ff6b4a; margin-bottom: 20px;"></i>
                    <h3>Error Loading Houses</h3>
                    <p>Unable to load houses at the moment. Please try again later.</p>
                    <button onclick="loadHouses()" class="book-btn" style="margin-top: 20px;">
                        <i class="fas fa-redo"></i> Try Again
                    </button>
                    <p style="margin-top: 10px; font-size: 12px; color: #666;">Error: ${error.message}</p>
                </div>
            `;
        }
    }
}

function createHouseCard(house) {
    const card = document.createElement('div');
    card.className = 'house-card';
    
    // Ensure house data exists
    const houseNumber = house.house_number || 'Unknown';
    const title = house.title || 'No Title';
    const bedrooms = house.bedrooms || 'Unknown';
    const rent = house.rent || 0;
    const floor = house.floor || 'Unknown';
    const description = house.description || 'No description available.';
    const imageUrl = house.image_url || 'default-house.jpg';
    const isAvailable = house.is_available !== undefined ? house.is_available : true;
    
    // Determine icon based on house type
    const icon = getHouseTypeIcon(bedrooms);
    
    card.innerHTML = `
        <div class="house-image-container">
            <img src="uploads/${imageUrl}" alt="${title}" class="house-img" onerror="this.onerror=null; this.src='uploads/default-house.jpg'">
            <div class="house-type-badge">${bedrooms}</div>
        </div>
        <div class="house-info">
            <div class="house-header">
                <h3>${houseNumber}</h3>
                <span class="house-price">$${rent}/month</span>
            </div>
            <p class="house-title">${title}</p>
            <div class="house-details">
                <div class="house-detail">
                    <i class="fa-solid ${icon}"></i>
                    <span>${bedrooms}</span>
                </div>
                <div class="house-detail">
                    <i class="fa-solid fa-layer-group"></i>
                    <span>${floor} Floor</span>
                </div>
            </div>
            <p class="house-description">${description}</p>
            <div class="house-status">
                <span class="status-badge ${isAvailable ? 'available' : 'occupied'}">
                    ${isAvailable ? 'Available' : 'Occupied'}
                </span>
            </div>
            <button class="book-btn ${!isAvailable ? 'disabled' : ''}" 
                onclick="handleBookButton('${houseNumber}', ${isAvailable})">
                ${isAvailable ? 'Book Now' : 'Already Booked'}
            </button>
        </div>
    `;
    return card;
}

function getHouseTypeIcon(bedroomType) {
    const icons = {
        'Single Room': 'fa-bed',
        'Bedsitter': 'fa-couch',
        'Studio': 'fa-paint-roller',
        '1 Bedroom': 'fa-door-closed',
        '2 Bedrooms': 'fa-door-closed',
        '3 Bedrooms': 'fa-door-closed',
        '3+ Bedrooms': 'fa-door-closed'
    };
    return icons[bedroomType] || 'fa-home';
}

function handleBookButton(houseNumber, isAvailable) {
    console.log('Book button clicked for house:', houseNumber, 'Available:', isAvailable);
    
    if (!isAvailable) {
        alert('This house is already booked.');
        return;
    }
    
    // Check if user is logged in
    checkLoginStatus()
        .then(isLoggedIn => {
            if (isLoggedIn) {
                showBookingModal(houseNumber);
            } else {
                if (confirm('You need to login or create an account first. Would you like to login?')) {
                    window.location.href = 'login.html';
                }
            }
        })
        .catch(error => {
            console.error('Error checking login status:', error);
            if (confirm('You need to login or create an account first. Would you like to login?')) {
                window.location.href = 'login.html';
            }
        });
}

async function checkLoginStatus() {
    try {
        const response = await fetch('php/get_tenant_data.php');
        return response.ok;
    } catch (error) {
        return false;
    }
}

function showBookingModal(houseNumber) {
    console.log('Showing booking modal for house:', houseNumber);
    
    const modal = document.getElementById('booking-modal');
    const modalDetails = document.getElementById('modal-house-details');
    
    if (!modal || !modalDetails) {
        console.error('Modal elements not found');
        return;
    }
    
    // Find house details from the grid
    const houseCards = document.querySelectorAll('.house-card');
    let houseData = null;
    
    houseCards.forEach(card => {
        const houseNumberElement = card.querySelector('.house-header h3');
        if (houseNumberElement && houseNumberElement.textContent === houseNumber) {
            const houseTitle = card.querySelector('.house-title').textContent;
            const houseType = card.querySelector('.house-detail:first-child span').textContent;
            const houseFloor = card.querySelector('.house-detail:nth-child(2) span').textContent;
            const houseRent = card.querySelector('.house-price').textContent;
            const houseDescription = card.querySelector('.house-description').textContent;
            
            houseData = {
                number: houseNumber,
                title: houseTitle,
                type: houseType,
                floor: houseFloor,
                rent: houseRent,
                description: houseDescription
            };
        }
    });
    
    if (houseData) {
        modalDetails.innerHTML = `
            <div class="modal-house-info">
                <h4>${houseData.number} - ${houseData.title}</h4>
                <div class="modal-details">
                    <p><strong>Type:</strong> ${houseData.type}</p>
                    <p><strong>Floor:</strong> ${houseData.floor}</p>
                    <p><strong>Rent:</strong> ${houseData.rent}</p>
                    <p><strong>Description:</strong> ${houseData.description}</p>
                </div>
                <div class="booking-notice">
                    <i class="fa-solid fa-info-circle"></i>
                    <p>Your booking request will be sent to the admin for approval. You'll be notified once it's processed.</p>
                </div>
            </div>
        `;
        modal.style.display = 'block';
        
        document.getElementById('confirm-booking').onclick = function() {
            submitBookingRequest(houseNumber);
        };
    } else {
        console.error('House data not found for:', houseNumber);
    }
}

function closeModal() {
    const modal = document.getElementById('booking-modal');
    if (modal) {
        modal.style.display = 'none';
    }
}

async function submitBookingRequest(houseNumber) {
    console.log('Submitting booking request for house:', houseNumber);
    
    const confirmBtn = document.getElementById('confirm-booking');
    if (!confirmBtn) return;
    
    const originalText = confirmBtn.textContent;
    
    confirmBtn.textContent = 'Booking...';
    confirmBtn.disabled = true;
    
    try {
        const response = await fetch('php/submit_booking.php', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                house_number: houseNumber
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            alert('Booking request submitted successfully! Waiting for admin approval.');
            closeModal();
            loadHouses(); // Reload to update availability if needed
        } else {
            alert('Error: ' + result.message);
        }
    } catch (error) {
        console.error('Error:', error);
        alert('Error submitting booking request. Please try again.');
    } finally {
        confirmBtn.textContent = originalText;
        confirmBtn.disabled = false;
    }
}

function filterHouses() {
    console.log('Filtering houses...');
    
    const searchTerm = document.getElementById('search-input')?.value.toLowerCase() || '';
    const typeFilter = document.getElementById('type-filter')?.value || '';
    const priceFilter = document.getElementById('price-filter')?.value || '';
    const floorFilter = document.getElementById('floor-filter')?.value || '';
    
    const houseCards = document.querySelectorAll('.house-card');
    let visibleCount = 0;
    
    houseCards.forEach(card => {
        const houseNumberElement = card.querySelector('.house-header h3');
        const houseTitleElement = card.querySelector('.house-title');
        const houseTypeElement = card.querySelector('.house-detail:first-child span');
        const houseFloorElement = card.querySelector('.house-detail:nth-child(2) span');
        const housePriceElement = card.querySelector('.house-price');
        
        if (!houseNumberElement || !houseTitleElement || !houseTypeElement || !houseFloorElement || !housePriceElement) {
            card.style.display = 'none';
            return;
        }
        
        const houseNumber = houseNumberElement.textContent.toLowerCase();
        const title = houseTitleElement.textContent.toLowerCase();
        const type = houseTypeElement.textContent.toLowerCase();
        const floor = houseFloorElement.textContent.toLowerCase();
        const rentText = housePriceElement.textContent;
        const rent = parseFloat(rentText.replace(/[^\d.]/g, '')) || 0;
        
        let matchesSearch = houseNumber.includes(searchTerm) || 
                           title.includes(searchTerm) || 
                           type.includes(searchTerm);
        
        
        let matchesType = !typeFilter || type.includes(typeFilter.toLowerCase());
        
        
        let matchesFloor = !floorFilter || floor.includes(floorFilter.toLowerCase());
        
        
        let matchesPrice = true;
        if (priceFilter) {
            const [min, max] = priceFilter.split('-').map(val => {
                const num = parseFloat(val.replace(/[^\d.]/g, ''));
                return isNaN(num) ? (val.endsWith('+') ? Infinity : 0) : num;
            });
            matchesPrice = rent >= min && (max ? rent <= max : true);
        }
        
        if (matchesSearch && matchesType && matchesFloor && matchesPrice) {
            card.style.display = 'block';
            visibleCount++;
        } else {
            card.style.display = 'none';
        }
    });
    
    
    const noResults = document.getElementById('no-results');
    if (noResults) {
        noResults.style.display = visibleCount === 0 ? 'block' : 'none';
    }
}


const additionalCSS = `
    .house-image-container {
        position: relative;
        overflow: hidden;
        border-radius: 10px 10px 0 0;
    }
    
    .house-type-badge {
        position: absolute;
        top: 10px;
        left: 10px;
        background: var(--primary-color);
        color: white;
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 600;
    }
    
    .house-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-bottom: 8px;
    }
    
    .house-header h3 {
        margin: 0;
        color: var(--primary-color);
        font-size: 18px;
    }
    
    .house-price {
        font-weight: 700;
        color: var(--secondary-color);
        font-size: 16px;
    }
    
    .house-title {
        font-weight: 600;
        color: var(--text-dark);
        margin-bottom: 12px;
        font-size: 16px;
    }
    
    .house-details {
        display: flex;
        gap: 15px;
        margin-bottom: 12px;
    }
    
    .house-detail {
        display: flex;
        align-items: center;
        gap: 5px;
        color: var(--text-light);
        font-size: 14px;
    }
    
    .house-detail i {
        color: var(--primary-color);
    }
    
    .house-description {
        color: var(--text-medium);
        font-size: 14px;
        line-height: 1.4;
        margin-bottom: 12px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
    }
    
    .house-status {
        margin-bottom: 15px;
    }
    
    .status-badge {
        padding: 4px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 600;
    }
    
    .status-badge.available {
        background: #e6fff6;
        color: var(--secondary-color);
        border: 1px solid var(--secondary-color);
    }
    
    .status-badge.occupied {
        background: #ffe6e6;
        color: #ff4444;
        border: 1px solid #ff4444;
    }
    
    .modal-house-info h4 {
        color: var(--primary-color);
        margin-bottom: 15px;
    }
    
    .modal-details {
        background: var(--background-light);
        padding: 15px;
        border-radius: 8px;
        margin-bottom: 15px;
    }
    
    .modal-details p {
        margin: 8px 0;
    }
    
    .booking-notice {
        background: #fff3cd;
        border: 1px solid #ffeaa7;
        border-radius: 8px;
        padding: 12px;
        display: flex;
        align-items: flex-start;
        gap: 10px;
    }
    
    .booking-notice i {
        color: #856404;
        margin-top: 2px;
    }
    
    .booking-notice p {
        margin: 0;
        color: #856404;
        font-size: 14px;
    }
    
    .error-message {
        text-align: center;
        padding: 40px;
    }
`;

const style = document.createElement('style');
style.textContent = additionalCSS;
document.head.appendChild(style);

console.log('Houses.js loaded successfully');