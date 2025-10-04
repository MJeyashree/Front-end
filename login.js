// --- script.js (Interactive Steps) ---

document.addEventListener('DOMContentLoaded', () => {
    
    // Global State for Booking Flow
    let passengerCount = 1;
    let selectedTrainInfo = null;
    
    // Mock Train Data
    const getMockTrainData = () => [
        { id: 12015, name: 'Shatabdi Exp', departure: "06:00", arrival: "14:00", duration: "8h", classes: [{code: '1A', fare: 2500}, {code: '3A', fare: 1500}] },
        { id: 12101, name: 'Rajdhani Spl', departure: "18:30", arrival: "09:00", duration: "14h 30m", classes: [{code: '2A', fare: 3500}, {code: 'SL', fare: 900}] }
    ];

    // --- UTILITY: PAGE & STEP CONTROLLERS ---
    
    // Global page navigation (for #register, #login, #display)
    const loadPage = () => {
        const hash = window.location.hash || '#search';
        
        // Hide all top-level containers first
        document.querySelectorAll('main > div').forEach(el => {
            el.style.display = 'none';
        });
        
        const targetElement = document.querySelector(hash);
        
        if (targetElement) {
            targetElement.style.display = 'block'; // Display the target top-level container
            
            if (hash === '#display') displayTicketDetails();
            
            // Start or reset the interactive flow if on the search page
            if (hash === '#search') showStep(1);
        }
    };
    window.addEventListener('hashchange', loadPage);
    loadPage(); // Initial call to load the correct page/step

    // Step-by-step controller for the search/booking flow
    const showStep = (stepNumber) => {
        const allSteps = document.querySelectorAll('#search .flow-step');
        allSteps.forEach(step => step.style.display = 'none');
        
        // Display the specific step section
        document.getElementById(`step-search`).style.display = stepNumber === 1 ? 'block' : 'none';
        document.getElementById(`step-results`).style.display = stepNumber === 2 ? 'block' : 'none';
        document.getElementById(`step-book`).style.display = stepNumber === 3 ? 'block' : 'none';
        document.getElementById(`step-payment`).style.display = stepNumber === 4 ? 'block' : 'none';
        
        // Update Step Indicators
        document.querySelectorAll('.flow-header span').forEach((indicator, index) => {
            if (index + 1 === stepNumber) {
                indicator.classList.remove('step-indicator');
                indicator.classList.add('active-step-indicator');
            } else {
                indicator.classList.remove('active-step-indicator');
                indicator.classList.add('step-indicator');
            }
        });

        // Specific step setups
        if (stepNumber === 3) setupBookingPage();
        if (stepNumber === 4) setupPaymentPage();
    };

    // Handle 'Back' buttons
    document.querySelectorAll('.back-btn').forEach(button => {
        button.addEventListener('click', (e) => {
            const targetStep = parseInt(e.target.getAttribute('data-step'));
            showStep(targetStep);
        });
    });

    // --- VALIDATION HELPER FUNCTIONS ---
    const markInvalid = (element, message) => {
        element.style.borderColor = 'var(--danger-color)';
        let feedback = element.nextElementSibling;
        if (!feedback || !feedback.classList.contains('validation-feedback')) {
            feedback = document.createElement('p');
            feedback.className = 'validation-feedback';
            element.parentNode.insertBefore(feedback, element.nextSibling);
        }
        feedback.textContent = message;
        return false;
    };

    const markValid = (element) => {
        element.style.borderColor = '#ccc';
        const feedback = element.nextElementSibling;
        if (feedback && feedback.classList.contains('validation-feedback')) {
            feedback.remove();
        }
        return true;
    };

    const validateRequired = (input, name) => {
        if (!input) return false;
        return input.value.trim() ? markValid(input) : markInvalid(input, `${name} is required.`);
    };


    // --- 1. REGISTER/LOGIN VALIDATION (Simplified) ---
    document.getElementById('register-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Registration successful! (Simulated)');
        window.location.hash = '#login';
    });

    document.getElementById('login-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        alert('Login successful! (Simulated)');
        window.location.hash = '#search';
    });

    
    // --- 2. STEP 1: SEARCH VALIDATION & NAVIGATION ---
    document.getElementById('search-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;
        
        const fromStation = document.getElementById('search-from');
        const toStation = document.getElementById('search-to');
        const dateInput = document.getElementById('search-date');
        
        // Simple 3-4 letter station code validation (e.g., NDLS)
        const stationRegex = /^[A-Z\s]{3,4}$/i;

        if (!validateRequired(fromStation, 'Departure Station') || !stationRegex.test(fromStation.value.toUpperCase())) isValid = markInvalid(fromStation, 'Enter 3-4 letter station code (e.g., NDLS).');
        else markValid(fromStation);

        if (!validateRequired(toStation, 'Arrival Station') || !stationRegex.test(toStation.value.toUpperCase())) isValid = markInvalid(toStation, 'Enter 3-4 letter station code (e.g., LTT).');
        else markValid(toStation);

        if (!validateRequired(dateInput, 'Date')) isValid = false;
        else if (new Date(dateInput.value) < new Date(new Date().setHours(0, 0, 0, 0))) isValid = markInvalid(dateInput, 'Date cannot be in the past.');
        else markValid(dateInput);

        if (isValid) {
            displayTrainResults(getMockTrainData());
            showStep(2); // Move to Step 2: Results
        }
    });

    // --- STEP 2: RESULTS DISPLAY & SELECTION ---
    const displayTrainResults = (trains) => {
        const list = document.getElementById('train-list');
        list.innerHTML = '';
        if (trains.length === 0) {
            document.getElementById('no-results').style.display = 'block';
            return;
        }
        document.getElementById('no-results').style.display = 'none';

        trains.forEach(train => {
            const card = document.createElement('div');
            card.className = 'train-card';
            
            card.innerHTML = `
                <div class="train-info">
                    <h3>${train.id} - ${train.name}</h3>
                    <p>Dep: ${train.departure} | Arr: ${train.arrival} | Dur: ${train.duration}</p>
                </div>
                <div class="train-classes">
                    ${train.classes.map(c => 
                        // Attach the selection and step navigation to the click event
                        `<span class="class-option" data-train-id="${train.id}" data-train-name="${train.name}" data-class-code="${c.code}" data-fare="${c.fare}">
                            ${c.code} (₹${c.fare})
                        </span>`
                    ).join('')}
                </div>
            `;
            list.appendChild(card);
        });
        
        // Add event listeners for class selection
        document.querySelectorAll('.class-option').forEach(option => {
            option.addEventListener('click', handleClassSelection);
        });
    };

    const handleClassSelection = (e) => {
        // 1. Mark selected class
        document.querySelectorAll('.class-option').forEach(opt => opt.classList.remove('selected'));
        e.target.classList.add('selected');
        
        // 2. Store selected train info
        selectedTrainInfo = {
            id: e.target.getAttribute('data-train-id'),
            name: e.target.getAttribute('data-train-name'),
            class: e.target.getAttribute('data-class-code'),
            fare: parseFloat(e.target.getAttribute('data-fare'))
        };
        
        // 3. Navigate to next step (Step 3: Booking)
        showStep(3); 
    };

    // --- STEP 3: BOOKING SETUP & VALIDATION ---
    const createPassengerInput = (index) => `
        <div class="passenger-block" id="p-block-${index}">
            <h4>Passenger ${index}</h4>
            <div class="input-group"><label for="p${index}-name">Name:</label><input type="text" id="p${index}-name" required minlength="2"></div>
            <div class="input-group"><label for="p${index}-age">Age:</label><input type="number" id="p${index}-age" required min="1" max="120"></div>
            <div class="input-group">
                <label for="p${index}-gender">Gender:</label>
                <select id="p${index}-gender" required><option value="">Select</option><option value="M">Male</option><option value="F">Female</option></select>
            </div>
            <div class="input-group">
                <label for="p${index}-berth">Berth Pref.:</label>
                <select id="p${index}-berth"><option value="NO">No Preference</option><option value="L">Lower</option><option value="U">Upper</option></select>
            </div>
        </div>
    `;

    const setupBookingPage = () => {
        // Update display with selected train
        document.getElementById('train-details').textContent = `${selectedTrainInfo.id} - ${selectedTrainInfo.name} (${selectedTrainInfo.class})`;
        
        // Reset and initialize passenger fields
        document.getElementById('passenger-inputs').innerHTML = createPassengerInput(1);
        passengerCount = 1;

        updateFareSummary();
    };
    
    document.getElementById('add-passenger')?.addEventListener('click', () => {
        if (passengerCount < 6) {
            passengerCount++;
            document.getElementById('passenger-inputs').insertAdjacentHTML('beforeend', createPassengerInput(passengerCount));
            updateFareSummary();
        } else {
            alert('Maximum 6 passengers allowed.');
        }
    });

    const updateFareSummary = () => {
        const farePerPerson = selectedTrainInfo ? selectedTrainInfo.fare : 0; 
        const baseFare = passengerCount * farePerPerson;
        const tax = passengerCount * 50; 
        const total = baseFare + tax;
        
        document.getElementById('base-fare').textContent = baseFare.toFixed(2);
        document.getElementById('tax-fee').textContent = tax.toFixed(2);
        document.getElementById('total-fare').textContent = total.toFixed(2);
    };

    document.getElementById('booking-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;

        // Contact & Address Validation 
        const mobile = document.getElementById('book-mobile');
        const address = document.getElementById('book-address');
        const mobileRegex = /^\d{10}$/;

        if (!validateRequired(mobile, 'Mobile') || !mobileRegex.test(mobile.value)) isValid = markInvalid(mobile, 'Mobile must be 10 digits.'); else markValid(mobile);
        if (!validateRequired(address, 'Address') || address.value.length < 10) isValid = markInvalid(address, 'Address required (min 10 chars).'); else markValid(address);
        
        // Passenger Details Validation
        for (let i = 1; i <= passengerCount; i++) {
            const nameInput = document.getElementById(`p${i}-name`);
            const ageInput = document.getElementById(`p${i}-age`);
            const genderInput = document.getElementById(`p${i}-gender`);
            
            // Check validation status; if any fails, set isValid to false
            if (!validateRequired(nameInput, `P${i} Name`)) isValid = false;
            if (!validateRequired(ageInput, `P${i} Age`) || ageInput.value < 1 || ageInput.value > 120) isValid = false;
            if (!validateRequired(genderInput, `P${i} Gender`)) isValid = false;
        }

        if (isValid) {
            showStep(4); // Move to Step 4: Payment
        }
    });


    // --- STEP 4: PAYMENT SETUP & VALIDATION ---
    const setupPaymentPage = () => {
        // Update total amount on the payment page
        const total = document.getElementById('total-fare').textContent;
        document.getElementById('total-fare-payment').textContent = total;
    };

    document.getElementById('payment-form')?.addEventListener('submit', (e) => {
        e.preventDefault();
        let isValid = true;
        
        // Payment Validation Logic 
        const method = document.querySelector('input[name="payment-method"]:checked');
        const upi = document.getElementById('payment-upi');
        // Card fields are present but validation is omitted for simplicity in this demo

        if (!method) { alert('Please select a payment method.'); isValid = false; }

        if (method && method.value === 'upi') {
            const upiRegex = /^[a-zA-Z0-9.\-]+@[a-zA-Z0-9.\-]+$/;
            if (!validateRequired(upi, 'UPI ID') || !upiRegex.test(upi.value)) isValid = markInvalid(upi, 'Enter a valid UPI ID.'); else markValid(upi);
        }
        
        // Simplified payment success
        if (isValid) {
            alert('Payment successful! (Simulated)');
            window.location.hash = '#display'; // Navigate to the final global page
        }
    });

    // --- TICKET DISPLAY ---
    const displayTicketDetails = () => {
        const pnr = "8409123456";
        const total = document.getElementById('total-fare-payment')?.textContent || "1650.00";
        
        document.getElementById('disp-pnr').textContent = pnr;
        document.getElementById('disp-train').textContent = selectedTrainInfo ? selectedTrainInfo.name : "Shatabdi Express";
        document.getElementById('disp-passengers').textContent = passengerCount;
        document.getElementById('disp-amount').textContent = total;
        document.getElementById('disp-date').textContent = document.getElementById('search-date')?.value || new Date().toLocaleDateString();
    };
});