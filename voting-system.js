console.log('🚀 voting-system.js dimuat!');
// ============================================
// FIREBASE CONFIGURATION
// ============================================
const firebaseConfig = {
    apiKey: "AIzaSyAHamBrmgrUH0OrezAf7j7UWzKyqbP7HWI",
    authDomain: "ossip-voting.firebaseapp.com",
    projectId: "ossip-voting",
    storageBucket: "ossip-voting.firebasestorage.app",
    messagingSenderId: "65254067181",
    appId: "1:65254067181:web:0bc929fbda9a38859e35e4",
    measurementId: "G-5R3CKDHJT4"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const votesCollection = db.collection('votes');
const countersCollection = db.collection('counters');

// ============================================
// CANDIDATE DATA
// ============================================
const kandidatIkhwan = [
    {
        id: 1,
        name: "MUHAMAD FADLAN ARFANI",
        kelas: "XI-C",
        umur: "17 Tahun",
        visi: "Mewujudkan OSSIP yang aktif, berakhlak, disiplin, dan progresif",
        misi: [
            "Menjalankan program OSSIP yang bermanfaat dan konsisten",
            "Menghidupkan kegiatan pesantren yang edukatif dan kreatif",
            "Menjadi penghubung aspirasi santri dengan pengurus pesantren",
            "Menumbuhkan akhlak dan jiwa kepemimpinan"
        ],
        avatar: "assets/kandidat1.jpg",
        banner: "assets/banner1.png"
    },
    {
        id: 2,
        name: "PRAMUDITA AULADI",
        kelas: "XI-C",
        umur: "16 Tahun",
        visi: "OSSIP berakhlak qur'ani, disiplin mandiri beriman dan berjiwa kepemimpinan",
        misi: [
            "Membiasakan santri berakhlak Qur'ani dan istiqomah",
            "Membantu pondok menegakan kedisiplinan dan tata tertib",
            "Melatih kemandirian dan jiwa kepemimpinan",
            "Meningkatkan solidaritas dan ukhuwah antar santri"
        ],
        avatar: "assets/kandidat2.jpg",
        banner: "assets/banner2.png"
    },
    {
        id: 3,
        name: "DHARMA ALIF SAPUTRA",
        kelas: "XI-D",
        umur: "16 Tahun",
        visi: "OSSIP yang inovatif, berintegritas, dan menjadi inspirasi bagi seluruh santri",
        misi: [
            "Program kerja OSSIP yang inovatif dan berkelanjutan",
            "Menjadi jembatan aspirasi santri, guru, dan pesantren",
            "Mendukung pengembangan minat, bakat, dan prestasi santri",
            "Membangun komunikasi efektif pengurus OSSIP dengan santri"
        ],
        avatar: "assets/kandidat3.png",
        banner: "assets/banner3.png"
    }
];

const kandidatAkhwat = [
    {
        id: 4,
        name: "AMRELINA",
        kelas: "XI-C",
        umur: "17 Tahun",
        visi: "OSSIP yang aktif, disiplin, bertanggung jawab membentuk santri berakhlak baik dan berprestasi",
        misi: [
            "Meningkatkan keamanan dan ketawakwaan santri",
            "Menumbuhkan rasa kebersamaan dan kepedulian sosial",
            "Membentuk karakter santri yang disiplin dan bertanggung jawab",
            "Memperkuat ukhuwah islamiyah antar santri akhwat"
        ],
        avatar: "assets/kandidat4.jpg",
        banner: "assets/banner4.png"
    },
    {
        id: 5,
        name: "KHOLIDAH IZZATI",
        kelas: "XI-C",
        umur: "16 Tahun",
        visi: "Lingkungan SMA Insan Pratama yang harmonis, kreatif, dan penuh semangat kebersamaan",
        misi: [
            "Meningkatkan kualitas organisasi melalui program kreatif",
            "Mendorong partisipasi aktif santri dalam kegiatan OSSIP",
            "Membina budaya kebersamaan dan kepedulian antar santri",
            "Menjadi penghubung antara santri dan dewan guru"
        ],
        avatar: "assets/kandidat5.jpg",
        banner: "assets/banner5.png"
    },
    {
        id: 6,
        name: "NAVA AISILA HASNA",
        kelas: "XI-D",
        umur: "16 Tahun",
        visi: "OSSIP sebagai wadah penggerak santri yang religius, aktif, disiplin, dan berakhlak mulia",
        misi: [
            "Meningkatkan nilai religius santri melalui penguatan program keagamaan",
            "Mengembangkan keaktifan dan kreativitas santri",
            "Menumbuhkan kedisiplinan dan tanggung jawab santri",
            "Memfasilitasi pengembangan bakat dan minat santri akhwat"
        ],
        avatar: "assets/kandidat6.jpg",
        banner: "assets/banner6.png"
    }
];

// ============================================
// VOTING SYSTEM CLASS - DIPERBAIKI
// ============================================
class VotingSystem {
    constructor() {
        this.selectedIkhwan = null;
        this.selectedAkhwat = null;
        this.currentStep = 'stepIkhwan';
        this.voteId = null;
        this.voteSubmitted = false;
        
        this.init();
    }
    
    init() {
        console.log('Initializing Voting System...');
        this.bindEvents();
        this.renderCandidates();
        this.initFirebase();
        this.initRuleCards();
        this.setupCustomCSS();
    }
    
    setupCustomCSS() {
        // Add custom CSS
        const style = document.createElement('style');
        style.textContent = `
            .candidate-name-fallback {
                display: -webkit-box;
                -webkit-line-clamp: 2;
                -webkit-box-orient: vertical;
                overflow: hidden;
                text-overflow: ellipsis;
                line-height: 1.4;
                max-height: 3.5rem;
            }
            
            @supports not (-webkit-line-clamp: 2) {
                .candidate-name-fallback {
                    max-height: 3.5rem;
                    overflow: hidden;
                    position: relative;
                }
                
                .candidate-name-fallback::after {
                    content: '...';
                    position: absolute;
                    bottom: 0;
                    right: 0;
                    background: white;
                    padding-left: 0.5rem;
                }
            }
            
            .z-9999 {
                z-index: 9999;
            }
            
            .animate-shine {
                animation: shine 3s infinite;
            }
        `;
        document.head.appendChild(style);
    }
    
    initFirebase() {
        // Check Firebase connection
        db.enableNetwork().then(() => {
            console.log("✅ Firebase connected successfully");
            this.updateVotingStatus();
        }).catch((error) => {
            console.error("❌ Firebase connection error:", error);
            this.showError("Koneksi database terganggu. Silakan coba lagi nanti.");
        });
    }
    
    updateVotingStatus() {
        // Update total votes count in footer
        countersCollection.doc('total').get().then((doc) => {
            if (doc.exists) {
                const totalVotes = doc.data().count || 0;
                const statusElement = document.querySelector('.footer-section:last-child h5');
                if (statusElement) {
                    statusElement.textContent = `${totalVotes} Suara Terkumpul`;
                }
            }
        }).catch((error) => {
            console.error("Error getting vote count:", error);
        });
    }
    
    initRuleCards() {
        // Add click event to rule cards
        document.querySelectorAll('.rule-card').forEach((card, index) => {
            card.addEventListener('click', () => {
                this.startVoting();
            });
            
            // Set animation delay
            card.style.animationDelay = `${index * 0.2}s`;
        });
    }
    
    bindEvents() {
        console.log('Binding events...');
        
        // Main voting buttons
        const startVotingBtn = document.getElementById('startVotingBtn');
        const votingBtn = document.getElementById('votingBtn');
        const footerStartVotingBtn = document.getElementById('footerStartVotingBtn');
        const footerVotingBtn = document.getElementById('footerVotingBtn');
        
        if (startVotingBtn) {
            startVotingBtn.addEventListener('click', () => this.startVoting());
            console.log('Start Voting button bound');
        }
        
        if (votingBtn) {
            votingBtn.addEventListener('click', () => this.startVoting());
            console.log('Header Voting button bound');
        }
        
        if (footerStartVotingBtn) {
            footerStartVotingBtn.addEventListener('click', () => this.startVoting());
            console.log('Footer Start Voting button bound');
        }
        
        if (footerVotingBtn) {
            footerVotingBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.startVoting();
            });
            console.log('Footer Voting link bound');
        }
        
        // Navigation buttons
        document.getElementById('nextToAkhwatBtn').addEventListener('click', () => this.nextStep('stepAkhwat'));
        document.getElementById('backToIkhwanBtn').addEventListener('click', () => this.backStep('stepIkhwan'));
        document.getElementById('confirmVoteBtn').addEventListener('click', () => this.nextStep('stepConfirmation'));
        document.getElementById('editVoteBtn').addEventListener('click', () => this.editVote());
        document.getElementById('finalConfirmBtn').addEventListener('click', () => this.submitVote());
        
        // Thank you section buttons
        document.getElementById('backToHomeBtn').addEventListener('click', () => this.resetVoting());
        document.getElementById('viewResultsBtn').addEventListener('click', () => this.viewResults());
        
        console.log('All events bound successfully');
    }
    
    startVoting() {
        console.log('Starting voting process...');
        
        // Reset if previously submitted
        if (this.voteSubmitted) {
            this.resetVoting();
        }
        
        // Show voting process section
        const votingProcess = document.getElementById('votingProcess');
        const thankYouSection = document.getElementById('thankYouSection');
        
        if (votingProcess) {
            votingProcess.classList.remove('hidden');
            thankYouSection.classList.add('hidden');
            
            // Show first step
            this.showStep('stepIkhwan');
            
            // Scroll to voting section
            window.scrollTo({
                top: votingProcess.offsetTop - 100,
                behavior: 'smooth'
            });
            
            // Add visual feedback
            votingProcess.classList.add('animate-fade-in');
            
            console.log('Voting process started');
        } else {
            console.error('Voting process element not found');
        }
    }
    
    showStep(stepId) {
        console.log(`Showing step: ${stepId}`);
        
        // Hide all steps
        document.querySelectorAll('.voting-step').forEach(step => {
            step.classList.add('hidden');
        });
        
        // Show requested step
        const stepElement = document.getElementById(stepId);
        if (stepElement) {
            stepElement.classList.remove('hidden');
            this.currentStep = stepId;
            
            // Add animation
            stepElement.classList.add('animate-fade-in');
            
            // Update step indicator
            this.updateStepIndicator(stepId);
            
            console.log(`Step ${stepId} displayed`);
        }
    }
    
    updateStepIndicator(stepId) {
        const steps = document.querySelectorAll('.step-indicator');
        
        // Reset all
        steps.forEach((step, index) => {
            const circle = step.querySelector('.step-circle');
            if (circle) {
                circle.classList.remove('active');
                circle.classList.remove('bg-gradient-to-br', 'from-blue-500', 'to-blue-600');
                circle.classList.add('bg-gray-300', 'text-gray-700');
            }
        });
        
        // Activate based on current step
        if (stepId === 'stepIkhwan') {
            this.activateStep(0);
        } 
        else if (stepId === 'stepAkhwat') {
            this.activateStep(0);
            this.activateStep(1);
        } 
        else if (stepId === 'stepConfirmation') {
            this.activateStep(0);
            this.activateStep(1);
            this.activateStep(2);
        }
    }
    
    activateStep(stepIndex) {
        const steps = document.querySelectorAll('.step-indicator');
        if (steps[stepIndex]) {
            const circle = steps[stepIndex].querySelector('.step-circle');
            if (circle) {
                circle.classList.remove('bg-gray-300', 'text-gray-700');
                circle.classList.add('active', 'bg-gradient-to-br', 'from-blue-500', 'to-blue-600', 'text-white');
            }
        }
    }
    
    nextStep(nextStepId) {
        console.log(`Next step requested: ${nextStepId}`);
        
        // Validation
        if (nextStepId === 'stepAkhwat' && !this.selectedIkhwan) {
            this.showError("Silakan pilih kandidat ikhwan terlebih dahulu");
            return;
        }
        
        if (nextStepId === 'stepConfirmation' && (!this.selectedIkhwan || !this.selectedAkhwat)) {
            this.showError("Silakan pilih kedua kandidat sebelum melanjutkan");
            return;
        }
        
        this.showStep(nextStepId);
        
        // Smooth scroll to top
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        
        console.log(`Navigated to step: ${nextStepId}`);
    }
    
    backStep(prevStepId) {
        console.log(`Back to step: ${prevStepId}`);
        this.showStep(prevStepId);
        
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    }
    
    renderCandidates() {
        console.log('Rendering candidates...');
        
        const ikhwanContainer = document.getElementById('ikhwanSelection');
        const akhwatContainer = document.getElementById('akhwatSelection');
        
        if (!ikhwanContainer || !akhwatContainer) {
            console.error('Candidate containers not found');
            return;
        }
        
        // Clear containers
        ikhwanContainer.innerHTML = '';
        akhwatContainer.innerHTML = '';
        
        // Render ikhwan candidates
        kandidatIkhwan.forEach(kandidat => {
            const card = this.createCandidateCard(kandidat, 'ikhwan');
            ikhwanContainer.appendChild(card);
        });
        
        // Render akhwat candidates
        kandidatAkhwat.forEach(kandidat => {
            const card = this.createCandidateCard(kandidat, 'akhwat');
            akhwatContainer.appendChild(card);
        });
        
        console.log('Candidates rendered successfully');
    }
    
    createCandidateCard(kandidat, type) {
        const card = document.createElement('div');
        const isSelected = (type === 'ikhwan' && this.selectedIkhwan === kandidat.id) || 
                          (type === 'akhwat' && this.selectedAkhwat === kandidat.id);
        
        const colors = type === 'ikhwan' ? {
            bg: 'from-blue-500 to-blue-700',
            text: 'text-blue-600',
            border: 'border-blue-500',
            selected: 'border-blue-600 shadow-blue-200'
        } : {
            bg: 'from-pink-500 to-pink-700',
            text: 'text-pink-600',
            border: 'border-pink-500',
            selected: 'border-pink-600 shadow-pink-200'
        };
        
        card.className = `candidate-card bg-white rounded-2xl shadow-lg overflow-hidden transition-all duration-300 hover:-translate-y-2 hover:shadow-xl border-2 ${isSelected ? colors.selected + ' ' + colors.border : 'border-transparent'}`;
        card.dataset.id = kandidat.id;
        card.dataset.type = type;
        card.dataset.selected = isSelected;
        
        card.innerHTML = `
            <div class="relative h-40 overflow-hidden rounded-t-2xl bg-gradient-to-r ${colors.bg}">
                <div class="absolute inset-0 bg-black/20"></div>
                <div class="absolute top-4 right-4">
                    <span class="bg-white/20 backdrop-blur-sm text-white px-3 py-1 rounded-full text-sm font-semibold">
                        Kandidat ${kandidat.id}
                    </span>
                </div>
                <div class="absolute bottom-4 left-4">
                    <span class="bg-white/10 backdrop-blur-sm text-white px-2 py-1 rounded text-xs font-medium">
                        ${type === 'ikhwan' ? 'Ikhwan' : 'Akhwat'}
                    </span>
                </div>
            </div>
            
            <div class="candidate-avatar-container flex justify-center -mt-16 mb-6">
                <div class="candidate-avatar rounded-full border-4 border-white overflow-hidden cursor-pointer bg-white">
                    <img src="${kandidat.avatar}" alt="${kandidat.name}" 
                         class="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                         onerror="this.onerror=null; this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(kandidat.name)}&background=3b82f6&color=fff&size=128';">
                </div>
            </div>
            
            <div class="px-6 pb-8">
                <h3 class="candidate-name candidate-name-fallback" title="${kandidat.name}">
                    ${kandidat.name}
                </h3>
                <div class="flex flex-col gap-2 mb-6">
                    <div class="flex items-center justify-center gap-2 text-gray-600">
                        <i class="fas fa-user-graduate ${colors.text}"></i>
                        <span class="font-medium">${kandidat.kelas}</span>
                    </div>
                    <div class="flex items-center justify-center gap-2 text-gray-600">
                        <i class="fas fa-birthday-cake ${colors.text}"></i>
                        <span class="font-medium">${kandidat.umur}</span>
                    </div>
                </div>
                
                <button class="select-btn w-full bg-gradient-to-r ${colors.bg} hover:opacity-90 text-white font-semibold py-3 rounded-xl transition-all duration-300 transform hover:scale-[1.02] shadow-md">
                    ${isSelected ? 
                        '<i class="fas fa-check mr-2"></i>Terpilih' : 
                        '<i class="fas fa-user-plus mr-2"></i>Pilih Kandidat Ini'}
                </button>
            </div>
        `;
        
        // Add event listeners
        const selectBtn = card.querySelector('.select-btn');
        const avatar = card.querySelector('.candidate-avatar');
        const cardElement = card;
        
        const selectHandler = (e) => {
            e.stopPropagation();
            this.selectCandidate(kandidat.id, type);
        };
        
        selectBtn.addEventListener('click', selectHandler);
        avatar.addEventListener('click', selectHandler);
        cardElement.addEventListener('click', (e) => {
            if (!e.target.closest('.select-btn') && !e.target.closest('.candidate-avatar img')) {
                selectHandler(e);
            }
        });
        
        return card;
    }
    
    selectCandidate(id, type) {
        console.log(`Selected ${type} candidate: ${id}`);
        
        if (type === 'ikhwan') {
            this.selectedIkhwan = id;
        } else {
            this.selectedAkhwat = id;
        }
        
        // Update UI
        this.updateSelectionUI(type);
        this.updateConfirmationSummary();
        this.updateNavigationButtons();
        
        // Play selection sound (optional)
        this.playSelectionSound();
    }
    
    updateSelectionUI(type) {
        const containerId = type === 'ikhwan' ? 'ikhwanSelection' : 'akhwatSelection';
        const cards = document.querySelectorAll(`#${containerId} .candidate-card`);
        const selectedId = type === 'ikhwan' ? this.selectedIkhwan : this.selectedAkhwat;
        
        cards.forEach(card => {
            const cardId = parseInt(card.dataset.id);
            const isSelected = cardId === selectedId;
            
            card.dataset.selected = isSelected;
            
            const selectBtn = card.querySelector('.select-btn');
            if (!selectBtn) return;
            
            const colorClass = type === 'ikhwan' ? 'blue' : 'pink';
            
            if (isSelected) {
                card.classList.add(`border-${colorClass}-500`);
                card.classList.remove('border-transparent');
                selectBtn.innerHTML = '<i class="fas fa-check mr-2"></i>Terpilih';
                selectBtn.classList.remove('bg-gradient-to-r', type === 'ikhwan' ? 'from-blue-500' : 'from-pink-500', type === 'ikhwan' ? 'to-blue-700' : 'to-pink-700');
                selectBtn.classList.add('bg-gradient-to-r', 'from-green-500', 'to-green-600');
                
                // Add selection animation
                card.classList.add('selected');
            } else {
                card.classList.remove(`border-${colorClass}-500`);
                card.classList.add('border-transparent');
                selectBtn.innerHTML = '<i class="fas fa-user-plus mr-2"></i>Pilih Kandidat Ini';
                selectBtn.classList.remove('bg-gradient-to-r', 'from-green-500', 'to-green-600');
                selectBtn.classList.add('bg-gradient-to-r', 
                    type === 'ikhwan' ? 'from-blue-500 to-blue-700' : 'from-pink-500 to-pink-700');
                
                // Remove selection animation
                card.classList.remove('selected');
            }
        });
    }
    
    updateConfirmationSummary() {
        const ikhwan = kandidatIkhwan.find(k => k.id == this.selectedIkhwan);
        const akhwat = kandidatAkhwat.find(k => k.id == this.selectedAkhwat);
        
        const ikhwanSummary = document.getElementById('selectedIkhwanSummary');
        const akhwatSummary = document.getElementById('selectedAkhwatSummary');
        
        if (ikhwanSummary) {
            if (ikhwan) {
                ikhwanSummary.innerHTML = `
                    <div class="flex flex-col items-center">
                        <div class="w-24 h-24 rounded-full overflow-hidden border-4 border-blue-200 mb-4 shadow-lg">
                            <img src="${ikhwan.avatar}" alt="${ikhwan.name}" class="w-full h-full object-cover"
                                 onerror="this.onerror=null; this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(ikhwan.name)}&background=3b82f6&color=fff&size=128';">
                        </div>
                        <div class="text-xl font-bold text-blue-700 mb-2">${ikhwan.name}</div>
                        <p class="text-gray-600 mb-1">${ikhwan.kelas}</p>
                        <p class="text-gray-500 text-sm">${ikhwan.umur}</p>
                        <div class="mt-4">
                            <span class="inline-block px-3 py-1 bg-blue-100 text-blue-700 rounded-full text-sm font-medium">
                                Kandidat Ikhwan
                            </span>
                        </div>
                    </div>
                `;
            } else {
                ikhwanSummary.innerHTML = `
                    <div class="text-gray-400 italic mb-6">
                        <i class="fas fa-user-clock text-2xl mb-3"></i>
                        <p class="text-lg">Belum memilih kandidat ikhwan</p>
                    </div>
                `;
            }
        }
        
        if (akhwatSummary) {
            if (akhwat) {
                akhwatSummary.innerHTML = `
                    <div class="flex flex-col items-center">
                        <div class="w-24 h-24 rounded-full overflow-hidden border-4 border-pink-200 mb-4 shadow-lg">
                            <img src="${akhwat.avatar}" alt="${akhwat.name}" class="w-full h-full object-cover"
                                 onerror="this.onerror=null; this.src='https://ui-avatars.com/api/?name=${encodeURIComponent(akhwat.name)}&background=ec4899&color=fff&size=128';">
                        </div>
                        <div class="text-xl font-bold text-pink-700 mb-2">${akhwat.name}</div>
                        <p class="text-gray-600 mb-1">${akhwat.kelas}</p>
                        <p class="text-gray-500 text-sm">${akhwat.umur}</p>
                        <div class="mt-4">
                            <span class="inline-block px-3 py-1 bg-pink-100 text-pink-700 rounded-full text-sm font-medium">
                                Kandidat Akhwat
                            </span>
                        </div>
                    </div>
                `;
            } else {
                akhwatSummary.innerHTML = `
                    <div class="text-gray-400 italic mb-6">
                        <i class="fas fa-user-clock text-2xl mb-3"></i>
                        <p class="text-lg">Belum memilih kandidat akhwat</p>
                    </div>
                `;
            }
        }
    }
    
    updateNavigationButtons() {
        // Update next button for ikhwan step
        const nextToAkhwatBtn = document.getElementById('nextToAkhwatBtn');
        if (nextToAkhwatBtn) {
            if (this.selectedIkhwan) {
                nextToAkhwatBtn.disabled = false;
                nextToAkhwatBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            } else {
                nextToAkhwatBtn.disabled = true;
                nextToAkhwatBtn.classList.add('opacity-50', 'cursor-not-allowed');
            }
        }
        
        // Update confirm button for akhwat step
        const confirmVoteBtn = document.getElementById('confirmVoteBtn');
        if (confirmVoteBtn) {
            if (this.selectedIkhwan && this.selectedAkhwat) {
                confirmVoteBtn.disabled = false;
                confirmVoteBtn.classList.remove('opacity-50', 'cursor-not-allowed');
            } else {
                confirmVoteBtn.disabled = true;
                confirmVoteBtn.classList.add('opacity-50', 'cursor-not-allowed');
            }
        }
    }
    
    async submitVote() {
        console.log('Submitting vote...');
        
        // Validation
        if (!this.selectedIkhwan || !this.selectedAkhwat) {
            this.showError("Silakan pilih kedua kandidat sebelum mengirim suara");
            return;
        }
        
        // Show loading
        this.showLoading(true);
        
        try {
            // Generate vote ID
            this.voteId = 'VOTE-' + Date.now() + '-' + Math.random().toString(36).substr(2, 8).toUpperCase();
            
            // Prepare vote data
            const voteData = {
                ikhwan: this.selectedIkhwan,
                akhwat: this.selectedAkhwat,
                timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                voterId: this.voteId,
                encrypted: true,
                voteHash: this.generateVoteHash(),
                ip: await this.getClientIP()
            };
            
            // Save to Firestore
            await votesCollection.add(voteData);
            
            // Update counters
            await this.updateCounters();
            
            // Hide loading
            this.showLoading(false);
            
            // Mark as submitted
            this.voteSubmitted = true;
            
            // Show thank you section
            this.showThankYou();
            
            // Create confetti
            this.createConfetti();
            
            // Update footer status
            this.updateVotingStatus();
            
            console.log('Vote submitted successfully:', this.voteId);
            
        } catch (error) {
            console.error('❌ Error submitting vote:', error);
            this.showLoading(false);
            this.showError('Terjadi kesalahan saat menyimpan suara. Silakan coba lagi.');
        }
    }
    
    async getClientIP() {
        try {
            const response = await fetch('https://api.ipify.org?format=json');
            const data = await response.json();
            return data.ip;
        } catch (error) {
            return 'unknown';
        }
    }
    
    async updateCounters() {
        try {
            // Update ikhwan counter
            if (this.selectedIkhwan) {
                const ikhwanCounterRef = countersCollection.doc(`kandidat${this.selectedIkhwan}`);
                await db.runTransaction(async (transaction) => {
                    const doc = await transaction.get(ikhwanCounterRef);
                    if (doc.exists) {
                        transaction.update(ikhwanCounterRef, {
                            count: firebase.firestore.FieldValue.increment(1),
                            lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
                        });
                    } else {
                        transaction.set(ikhwanCounterRef, {
                            count: 1,
                            candidateId: this.selectedIkhwan,
                            candidateName: kandidatIkhwan.find(k => k.id == this.selectedIkhwan)?.name,
                            lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
                        });
                    }
                });
            }
            
            // Update akhwat counter
            if (this.selectedAkhwat) {
                const akhwatCounterRef = countersCollection.doc(`kandidat${this.selectedAkhwat}`);
                await db.runTransaction(async (transaction) => {
                    const doc = await transaction.get(akhwatCounterRef);
                    if (doc.exists) {
                        transaction.update(akhwatCounterRef, {
                            count: firebase.firestore.FieldValue.increment(1),
                            lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
                        });
                    } else {
                        transaction.set(akhwatCounterRef, {
                            count: 1,
                            candidateId: this.selectedAkhwat,
                            candidateName: kandidatAkhwat.find(k => k.id == this.selectedAkhwat)?.name,
                            lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
                        });
                    }
                });
            }
            
            // Update total votes counter
            const totalCounterRef = countersCollection.doc('total');
            await db.runTransaction(async (transaction) => {
                const doc = await transaction.get(totalCounterRef);
                if (doc.exists) {
                    transaction.update(totalCounterRef, {
                        count: firebase.firestore.FieldValue.increment(1),
                        lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
                    });
                } else {
                    transaction.set(totalCounterRef, {
                        count: 1,
                        lastUpdated: firebase.firestore.FieldValue.serverTimestamp()
                    });
                }
            });
            
            console.log('Counters updated successfully');
            
        } catch (error) {
            console.error('Error updating counters:', error);
        }
    }
    
    generateVoteHash() {
        const data = `${this.selectedIkhwan}-${this.selectedAkhwat}-${Date.now()}-${Math.random()}`;
        let hash = 0;
        for (let i = 0; i < data.length; i++) {
            hash = ((hash << 5) - hash) + data.charCodeAt(i);
            hash = hash & hash;
        }
        return Math.abs(hash).toString(16).toUpperCase();
    }
    
    showThankYou() {
        console.log('Showing thank you section');
        
        // Hide voting process
        const votingProcess = document.getElementById('votingProcess');
        const thankYouSection = document.getElementById('thankYouSection');
        
        if (votingProcess) votingProcess.classList.add('hidden');
        if (thankYouSection) {
            thankYouSection.classList.remove('hidden');
            thankYouSection.classList.add('animate-fade-in');
            
            // Update vote details
            const voteTime = document.getElementById('voteTime');
            const voteId = document.getElementById('voteId');
            
            if (voteTime) {
                voteTime.textContent = new Date().toLocaleString('id-ID', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit'
                });
            }
            
            if (voteId) {
                voteId.textContent = this.voteId;
            }
            
            // Scroll to top
            window.scrollTo({
                top: 0,
                behavior: 'smooth'
            });
        }
    }
    
    editVote() {
        console.log('Editing vote...');
        this.showStep('stepIkhwan');
    }
    
    resetVoting() {
        console.log('Resetting voting...');
        
        // Reset selections
        this.selectedIkhwan = null;
        this.selectedAkhwat = null;
        this.voteSubmitted = false;
        
        // Hide sections
        const votingProcess = document.getElementById('votingProcess');
        const thankYouSection = document.getElementById('thankYouSection');
        
        if (votingProcess) votingProcess.classList.add('hidden');
        if (thankYouSection) thankYouSection.classList.add('hidden');
        
        // Reset UI
        this.renderCandidates();
        this.updateConfirmationSummary();
        this.updateNavigationButtons();
        
        // Scroll to top
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        
        console.log('Voting reset completed');
    }
    
    viewResults() {
        alert('📊 Hasil pemilihan akan diumumkan setelah periode voting selesai. Terima kasih!');
    }
    
    createConfetti() {
        const container = document.getElementById('confettiContainer');
        if (!container) return;
        
        const colors = ['#3b82f6', '#1d4ed8', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444', '#ec4899', '#8b5cf6'];
        
        for (let i = 0; i < 150; i++) {
            const confetti = document.createElement('div');
            confetti.className = 'confetti';
            confetti.style.left = Math.random() * 100 + 'vw';
            confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
            confetti.style.width = Math.random() * 12 + 8 + 'px';
            confetti.style.height = Math.random() * 12 + 8 + 'px';
            confetti.style.borderRadius = Math.random() > 0.5 ? '50%' : '2px';
            confetti.style.animationDuration = Math.random() * 3 + 2 + 's';
            confetti.style.animationDelay = Math.random() * 2 + 's';
            container.appendChild(confetti);
            
            // Remove after animation
            setTimeout(() => {
                if (confetti.parentNode) {
                    confetti.remove();
                }
            }, 7000);
        }
    }
    
    showLoading(show) {
        const overlay = document.getElementById('loadingOverlay');
        if (overlay) {
            if (show) {
                overlay.classList.add('active');
            } else {
                overlay.classList.remove('active');
            }
        }
    }
    
    showError(message) {
        // Remove existing error toasts
        document.querySelectorAll('.error-toast').forEach(toast => toast.remove());
        
        // Create error toast
        const toast = document.createElement('div');
        toast.className = 'error-toast fixed top-6 right-6 bg-red-500 text-white px-6 py-4 rounded-xl shadow-2xl z-9999 animate-fade-in';
        toast.innerHTML = `
            <div class="flex items-center">
                <i class="fas fa-exclamation-circle text-xl mr-3"></i>
                <div>
                    <strong class="font-bold">Perhatian</strong>
                    <p class="text-sm">${message}</p>
                </div>
            </div>
        `;
        
        document.body.appendChild(toast);
        
        // Remove after 5 seconds
        setTimeout(() => {
            toast.classList.add('opacity-0', 'transition-opacity', 'duration-300');
            setTimeout(() => {
                if (toast.parentNode) {
                    toast.remove();
                }
            }, 300);
        }, 5000);
    }
    
    playSelectionSound() {
        // Optional: Play a subtle sound when selecting
        try {
            const audioContext = new (window.AudioContext || window.webkitAudioContext)();
            const oscillator = audioContext.createOscillator();
            const gainNode = audioContext.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(audioContext.destination);
            
            oscillator.frequency.value = 800;
            oscillator.type = 'sine';
            
            gainNode.gain.setValueAtTime(0.1, audioContext.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.1);
            
            oscillator.start(audioContext.currentTime);
            oscillator.stop(audioContext.currentTime + 0.1);
        } catch (error) {
            // Audio not supported or user blocked it
            console.log('Audio not available');
        }
    }
}

// ============================================
// INITIALIZATION - DIPERBAIKI
// ============================================

// Initialize when DOM is fully loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 OSSIP Voting System Initializing...');
    
    try {
        // Initialize voting system
        const votingSystem = new VotingSystem();
        console.log('✅ Voting System Initialized Successfully');
        
        // Make voting system globally accessible
        window.votingSystem = votingSystem;
        
        // Add click event to all voting buttons
        document.querySelectorAll('[data-start-voting]').forEach(button => {
            button.addEventListener('click', () => votingSystem.startVoting());
        });
        
        // Add enter key support for start voting
        document.addEventListener('keypress', (e) => {
            if (e.key === 'Enter' && !votingSystem.voteSubmitted) {
                const focusedElement = document.activeElement;
                if (!focusedElement || focusedElement.tagName === 'BODY') {
                    votingSystem.startVoting();
                }
            }
        });
        
    } catch (error) {
        console.error('❌ Failed to initialize Voting System:', error);
        
        // Show error to user
        const errorDiv = document.createElement('div');
        errorDiv.className = 'fixed top-0 left-0 w-full bg-red-600 text-white p-4 text-center z-9999';
        errorDiv.innerHTML = `
            <p class="font-bold">Sistem voting gagal dimuat!</p>
            <p class="text-sm mt-1">Silakan refresh halaman atau hubungi panitia.</p>
            <button onclick="location.reload()" class="mt-3 bg-white text-red-600 px-4 py-2 rounded-lg font-bold hover:bg-gray-100 transition-colors">
                <i class="fas fa-sync-alt mr-2"></i>Refresh Halaman
            </button>
        `;
        document.body.appendChild(errorDiv);
    }
    
    console.log('🎉 OSSIP Voting System Ready!');
});