// =========================================================================
// BETTER BEANS CO. — WEEK 14 SOFTWARE SECURITY ARCHITECTURE
// Implements: CIA Triad, Non-Repudiation, AAAA (Auth, Authz, Audit, Action)
// Includes: Customer Account System (Create/Sign In/Switch) & AI Barista Chat
// =========================================================================

// IMMUTABLE MASTER CATALOG (Prevents Client-Side Price Tampering)
const MASTER_PRICE_TABLE = Object.freeze({
    b1: 580,
    b2: 550,
    b3: 480,
    d1: 180,
    d2: 170,
    d3: 190,
    d4: 120,
    d5: 90
});

// SHA-256 Helper using Browser Web Crypto API
async function sha256Hex(text) {
    const data = new TextEncoder().encode(text);
    const hashBuffer = await crypto.subtle.digest('SHA-256', data);
    return Array.from(new Uint8Array(hashBuffer))
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');
}

// XSS Sanitization Helper
function sanitizeText(input) {
    return String(input || '')
        .replace(/[<>&"'`]/g, '')
        .trim()
        .slice(0, 150);
}

function betterBeansApp() {
    return {
        cartOpen: false,
        authModalOpen: false,
        authTargetRole: 'customer',
        customerAuthMode: 'signin', // 'signin' | 'register'
        accountMenuOpen: false,
        authError: '',
        currentUser: null,
        userRole: 'customer',
        adminView: 'analytics',

        // Saved Customer Accounts (for Sign In / Create Account / Switch Account)
        savedAccounts: JSON.parse(localStorage.getItem('betterBeansSavedAccounts')) || [
            {
                name: 'Kishel Rodriguez',
                email: 'kishel@example.com',
                address: 'Ecoland, Davao City',
                passHash: '' // Demo default account
            }
        ],

        // Anti-Bot Behavioral Verification ("I am not a robot" Loading Spinner + Honeypot)
        honeypotInput: '',
        botCheckStatus: 'idle', // 'idle' | 'verifying' | 'verified'
        botVerifyToken: '',
        failedAdminAttempts: 0,
        adminLockoutUntil: 0,

        // AI-Supported Barista Chat Assistant State
        chatOpen: false,
        chatInput: '',
        chatMessages: [
            {
                id: 1,
                sender: 'ai',
                text: 'Maayong adlaw! Welcome to Better Beans Co. ☕ I can help you pick single-origin beans, recommend iced drinks, or check our Ecoland hours & Davao delivery. How can I assist you?'
            }
        ],

        // Security Audit Trail (Auditing & Non-Repudiation)
        securityLogs: JSON.parse(localStorage.getItem('betterBeansAuditLogs')) || [],

        cart: JSON.parse(localStorage.getItem('betterBeansCart')) || [],
        showAddModal: false,
        receiptModalOpen: false,
        activeReceipt: null,

        loginInput: {
            fullName: '',
            username: '',
            address: '',
            password: '',
            pin: ''
        },

        newProduct: {
            type: 'beans',
            name: '',
            origin: '',
            price: 0,
            description: ''
        },

        products: JSON.parse(localStorage.getItem('betterBeansProducts')) || {
            beans: [
                { 
                    id: 'b1', 
                    name: 'Mt. Apo Santa Cruz', 
                    origin: 'Santa Cruz, Davao del Sur', 
                    price: 580, 
                    description: 'High-altitude natural process with bright wild berry notes and clean sugarcane sweetness.', 
                    notes: ['Wild Berry', 'Sugarcane', 'Vibrant'], 
                    inStock: true,
                    img: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&w=600&q=80'
                },
                { 
                    id: 'b2', 
                    name: 'Bukidnon Kitanglad', 
                    origin: 'Mt. Kitanglad, Bukidnon', 
                    price: 550, 
                    description: 'Washed process roast offering smooth milk chocolate aromas and toasted macadamia nut complexity.', 
                    notes: ['Chocolate', 'Macadamia', 'Balanced'], 
                    inStock: true,
                    img: 'https://images.unsplash.com/photo-1587734195503-904fca47e0e9?auto=format&fit=crop&w=600&q=80'
                },
                { 
                    id: 'b3', 
                    name: 'Lake Sebu Fine Robusta', 
                    origin: 'Lake Sebu, South Cotabato', 
                    price: 480, 
                    description: 'Bold, low-acidity single origin featuring intense dark caramel and toasted malt character.', 
                    notes: ['Caramel', 'Toasted Malt', 'Bold'], 
                    inStock: true,
                    img: 'https://images.unsplash.com/photo-1611854779393-1b2da9d400fe?auto=format&fit=crop&w=600&q=80'
                }
            ],
            drinks: [
                { 
                    id: 'd1', 
                    name: 'Sea Salt Cold Brew', 
                    category: 'Signature Beverage', 
                    price: 180, 
                    description: '18-hour cold steeped Mt. Apo beans topped with house-made salted cream.', 
                    inStock: true,
                    img: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?auto=format&fit=crop&w=600&q=80'
                },
                { 
                    id: 'd2', 
                    name: 'Spanish Latte', 
                    category: 'Espresso Bar', 
                    price: 170, 
                    description: 'Double shot espresso balanced with condensed milk and steamed fresh dairy.', 
                    inStock: true,
                    img: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?auto=format&fit=crop&w=600&q=80'
                },
                { 
                    id: 'd3', 
                    name: 'Davao Cacao Mocha', 
                    category: 'Specialty', 
                    price: 190, 
                    description: 'Artisanal single-origin cacao melted into espresso with micro-foamed milk.', 
                    inStock: true,
                    img: 'https://images.unsplash.com/photo-1572442388796-11668a67e53d?auto=format&fit=crop&w=600&q=80'
                },
                { 
                    id: 'd4', 
                    name: 'Iced Caramel Macchiato', 
                    category: 'Specialty', 
                    price: 120, 
                    description: 'Espresso plus milk with caramel and vanilla', 
                    inStock: true,
                    img: 'ICED CARAMEL MACCHIATTO.jpg'
                },
                { 
                    id: 'd5', 
                    name: 'Iced Americano', 
                    category: 'Specialty', 
                    price: 90, 
                    description: 'Espresso added with water', 
                    inStock: true,
                    img: 'ICED_AMERICANO.jpg'
                }
            ]
        },

        orders: JSON.parse(localStorage.getItem('betterBeansOrders')) || [
            { id: 'ORD-101', customer: 'Kishel Rodriguez', summary: '1x Mt. Apo Santa Cruz, 2x Sea Salt Cold Brew', total: 940, status: 'Pending' },
            { id: 'ORD-102', customer: 'Christopher Limosnero', summary: '1x Bukidnon Kitanglad', total: 550, status: 'Preparing' },
            { id: 'ORD-103', customer: 'Kim HongJoong', summary: '2x Spanish Latte', total: 340, status: 'Completed' },
            { id: 'ORD-104', customer: 'Park Seonghwa', summary: '2x Spanish Latte', total: 340, status: 'Completed' },
            { id: 'ORD-105', customer: 'Jung Yunho', summary: 'Cacao Mocha', total: 190, status: 'Completed' },
            { id: 'ORD-106', customer: 'Kang Yeosang', summary: 'Seasalt Cold Brew', total: 180, status: 'Completed' },
            { id: 'ORD-107', customer: 'Song Mingi', summary: 'Seasalt Cold Brew', total: 180, status: 'Completed' },
            { id: 'ORD-108', customer: 'Choi San', summary: 'Iced Americano', total: 90, status: 'Completed' },
            { id: 'ORD-109', customer: 'Jung Wooyoung', summary: 'Cacao Mocha', total: 190, status: 'Completed' },
            { id: 'ORD-110', customer: 'Choi Jongho', summary: 'Iced Caramel Macchiatto', total: 120, status: 'Completed' }
        ],

        customers: JSON.parse(localStorage.getItem('betterBeansCustomersList')) || [
            { name: 'Kishel Rodriguez', email: 'kishel@example.com', address: 'Ecoland, Davao City', tier: 'VIP Customer', orderCount: 14 },
            { name: 'Christopher Limosnero', email: 'Christopher@example.com', address: 'Matina, Davao City', tier: 'Regular Customer', orderCount: 5 },
            { name: 'Jung Yunho', email: 'Yunho@example.com', address: 'Maa, Davao City', tier: 'Regular Customer', orderCount: 9 }
        ],

        initSecurity() {
            this.resetBotCheck();
            this.restoreSession();

            // Secret Keyboard Shortcut for Staff Gateway: Ctrl + Shift + A
            window.addEventListener('keydown', (e) => {
                if (e.ctrlKey && e.shiftKey && e.key.toLowerCase() === 'a') {
                    e.preventDefault();
                    this.openAuthModal('admin');
                }
            });

            if (this.securityLogs.length === 0) {
                this.recordAudit('System Initialized (CSP, RBAC & BotGuard Active)', 'System', 'VERIFIED');
            }
        },

        resetBotCheck() {
            this.botCheckStatus = 'idle';
            this.botVerifyToken = '';
            this.honeypotInput = '';
        },

        // Behavioral "I am not a robot" Spinner Check
        triggerHumanVerification() {
            if (this.botCheckStatus !== 'idle') return;

            if (this.honeypotInput !== '') {
                this.recordAudit('Automated Bot Blocked (Honeypot Filled)', 'Bot / Script', 'BLOCKED');
                this.authError = 'Automated bot activity blocked.';
                return;
            }

            this.botCheckStatus = 'verifying';
            setTimeout(async () => {
                this.botVerifyToken = await sha256Hex(`HUMAN_VERIFIED:${Date.now()}:${navigator.userAgent}`);
                this.botCheckStatus = 'verified';
            }, 900);
        },

        recordAudit(event, actor, status = 'VERIFIED') {
            this.securityLogs.unshift({
                id: 'LOG-' + Date.now() + '-' + Math.floor(Math.random() * 999),
                time: new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
                event: sanitizeText(event),
                actor: sanitizeText(actor),
                status
            });
            if (this.securityLogs.length > 50) this.securityLogs.pop();
            localStorage.setItem('betterBeansAuditLogs', JSON.stringify(this.securityLogs));
        },

        isAdminSessionValid() {
            try {
                const raw = sessionStorage.getItem('bb_admin_token');
                if (!raw) return false;
                const parsed = JSON.parse(raw);
                return parsed.role === 'admin' && Date.now() < parsed.expiresAt && Boolean(parsed.sig);
            } catch {
                return false;
            }
        },

        restoreSession() {
            if (this.isAdminSessionValid()) {
                const parsed = JSON.parse(sessionStorage.getItem('bb_admin_token'));
                this.currentUser = { name: 'Admin Staff', email: parsed.username };
                this.userRole = 'admin';
                return;
            }
            const custRaw = sessionStorage.getItem('bb_customer_token');
            if (custRaw) {
                try {
                    const parsed = JSON.parse(custRaw);
                    this.currentUser = {
                        name: parsed.name,
                        email: parsed.email || parsed.name,
                        address: parsed.address || 'Davao City'
                    };
                    this.userRole = 'customer';
                } catch {}
            }
        },

        get cartCount() {
            return this.cart.reduce((sum, item) => sum + item.qty, 0);
        },

        get cartTotal() {
            return this.cart.reduce((sum, item) => {
                // Enforce immutable catalog price if product is a core item
                const verifiedPrice = MASTER_PRICE_TABLE[item.id] ?? Number(item.price);
                return sum + (verifiedPrice * item.qty);
            }, 0);
        },

        get totalRevenue() {
            return this.orders.reduce((sum, order) => sum + Number(order.total), 0);
        },

        saveToStorage() {
            localStorage.setItem('betterBeansProducts', JSON.stringify(this.products));
            localStorage.setItem('betterBeansOrders', JSON.stringify(this.orders));
            localStorage.setItem('betterBeansCart', JSON.stringify(this.cart));
            localStorage.setItem('betterBeansSavedAccounts', JSON.stringify(this.savedAccounts));
            localStorage.setItem('betterBeansCustomersList', JSON.stringify(this.customers));
        },

        openAuthModal(role, mode = 'signin') {
            this.authTargetRole = role;
            this.customerAuthMode = mode;
            this.authError = '';
            this.loginInput = { fullName: '', username: '', address: '', password: '', pin: '' };
            this.resetBotCheck();
            this.authModalOpen = true;
        },

        // SEPARATE LOGIN 1: CUSTOMER SIGN IN & CREATE ACCOUNT (SHA-256 Password Hashing + Saved Accounts)
        async confirmCustomerLogin() {
            this.authError = '';

            // 1. Honeypot check
            if (this.honeypotInput !== '') {
                this.recordAudit('Automated Bot Blocked at Customer Portal', 'Bot / Script', 'BLOCKED');
                this.authError = 'Automated bot activity detected and blocked.';
                return;
            }

            // 2. "I am not a robot" verification check
            if (this.botCheckStatus !== 'verified' || !this.botVerifyToken) {
                this.recordAudit('Unverified BotGuard Login Attempt', 'Guest Client', 'BLOCKED');
                this.authError = 'Please tick "I am not a robot" and wait for verification.';
                return;
            }

            const rawIdentifier = sanitizeText(this.loginInput.username);
            const passHash = await sha256Hex(`${this.loginInput.password}:BB_CUST_SALT`);

            if (this.customerAuthMode === 'register') {
                const fullName = sanitizeText(this.loginInput.fullName) || rawIdentifier;
                const address = sanitizeText(this.loginInput.address) || 'Ecoland, Davao City';

                if (!fullName || !rawIdentifier) {
                    this.authError = 'Please fill in your full name and email.';
                    return;
                }

                const newAccount = {
                    name: fullName,
                    email: rawIdentifier,
                    address: address,
                    passHash: passHash
                };

                // Save or update account in savedAccounts for easy switching
                const existingIdx = this.savedAccounts.findIndex(a => a.email.toLowerCase() === rawIdentifier.toLowerCase());
                if (existingIdx >= 0) {
                    this.savedAccounts[existingIdx] = newAccount;
                } else {
                    this.savedAccounts.push(newAccount);
                }

                // Also register in Admin's Customer Accounts directory
                if (!this.customers.some(c => c.email.toLowerCase() === rawIdentifier.toLowerCase())) {
                    this.customers.unshift({
                        name: fullName,
                        email: rawIdentifier,
                        address: address,
                        tier: 'New Member',
                        orderCount: 0
                    });
                }

                await this.activateCustomerSession(newAccount);
                this.recordAudit('New Customer Account Created (SHA-256 Protected)', fullName, 'VERIFIED');
            } else {
                // Sign In Mode: Check savedAccounts first, or authenticate guest session
                const matched = this.savedAccounts.find(
                    a => a.email.toLowerCase() === rawIdentifier.toLowerCase() || a.name.toLowerCase() === rawIdentifier.toLowerCase()
                );

                if (matched) {
                    if (matched.passHash && matched.passHash !== passHash) {
                        this.recordAudit('Failed Customer Password Attempt', rawIdentifier, 'BLOCKED');
                        this.authError = 'Incorrect password for this saved account.';
                        this.resetBotCheck();
                        return;
                    }
                    await this.activateCustomerSession(matched);
                    this.recordAudit('Customer Signed In (Saved Profile)', matched.name, 'VERIFIED');
                } else {
                    const guestProfile = {
                        name: rawIdentifier || 'Kishel Rodriguez',
                        email: rawIdentifier || 'guest@betterbeansco.ph',
                        address: 'Davao City',
                        passHash: passHash
                    };
                    this.savedAccounts.push(guestProfile);
                    await this.activateCustomerSession(guestProfile);
                    this.recordAudit('Customer Authenticated (Standard Guest Role)', guestProfile.name, 'VERIFIED');
                }
            }

            this.saveToStorage();
        },

        async activateCustomerSession(account) {
            const tokenSig = await sha256Hex(`${account.email}:${Date.now()}:CUSTOMER_ROLE`);
            sessionStorage.setItem('bb_customer_token', JSON.stringify({
                role: 'customer',
                name: account.name,
                email: account.email,
                address: account.address,
                sig: tokenSig
            }));

            this.currentUser = {
                name: account.name,
                email: account.email,
                address: account.address
            };
            this.userRole = 'customer';
            this.authModalOpen = false;
            this.accountMenuOpen = false;
        },

        async switchAccount(account) {
            await this.activateCustomerSession(account);
            this.recordAudit(`Switched Active Customer Account to ${account.name}`, account.name, 'VERIFIED');
        },

        // SEPARATE LOGIN 2: RESTRICTED ADMIN AUTHENTICATION (SHA-256 + 2FA PIN + Smart Cooldown)
        // Demo Staff Credentials:
        // Username: barista_admin | Passphrase: QuietBrew@2026! | 6-Digit PIN: 482910
        async confirmAdminLogin() {
            this.authError = '';

            // 1. Smart Rate-Limiting Cooldown (Avoids permanent DoS lockout backfire)
            if (Date.now() < this.adminLockoutUntil) {
                const secs = Math.ceil((this.adminLockoutUntil - Date.now()) / 1000);
                this.authError = `Security cooldown active (${secs}s remaining) due to failed attempts.`;
                return;
            }

            // 2. Honeypot check
            if (this.honeypotInput !== '') {
                this.recordAudit('Automated Bot Blocked at Admin Gateway', 'Bot / Script', 'BLOCKED');
                this.authError = 'Automated bot activity blocked.';
                return;
            }

            // 3. "I am not a robot" verification check
            if (this.botCheckStatus !== 'verified' || !this.botVerifyToken) {
                this.recordAudit('Unverified BotGuard Check at Admin Gateway', 'Unverified Client', 'BLOCKED');
                this.authError = 'Please tick "I am not a robot" and wait for verification.';
                return;
            }

            // 4. Cryptographic SHA-256 Credential + 6-Digit 2FA PIN Verification
            const user = this.loginInput.username.trim();
            const passHash = await sha256Hex(`${this.loginInput.password}:BB_SALT_2026`);
            const pinHash = await sha256Hex(`${this.loginInput.pin.trim()}:BB_PIN_SALT`);

            const expectedPassHash = await sha256Hex('QuietBrew@2026!:BB_SALT_2026');
            const expectedPinHash = await sha256Hex('482910:BB_PIN_SALT');

            if (user !== 'barista_admin' || passHash !== expectedPassHash || pinHash !== expectedPinHash) {
                this.failedAdminAttempts += 1;
                this.recordAudit(`Failed Admin Login Attempt (#${this.failedAdminAttempts})`, user || 'Unknown', 'BLOCKED');
                this.resetBotCheck();

                if (this.failedAdminAttempts >= 3) {
                    this.adminLockoutUntil = Date.now() + 30000; // 30s temporary cooldown
                    this.failedAdminAttempts = 0;
                    this.authError = '3 failed attempts. 30-second security cooldown activated.';
                } else {
                    this.authError = 'Invalid staff credentials or 2FA PIN. Incident logged.';
                }
                return;
            }

            // 5. Issue time-bound Admin Session Token (30 minutes)
            this.failedAdminAttempts = 0;
            const sessionSig = await sha256Hex(`${user}:${Date.now()}:ADMIN_VERIFIED`);
            sessionStorage.setItem('bb_admin_token', JSON.stringify({
                role: 'admin',
                username: user,
                sig: sessionSig,
                expiresAt: Date.now() + 30 * 60 * 1000
            }));

            this.currentUser = { name: 'Admin Staff', email: 'admin@betterbeansco.ph' };
            this.userRole = 'admin';
            this.adminView = 'analytics';
            this.authModalOpen = false;
            this.recordAudit('Admin Authenticated via SHA-256 + 2FA PIN', user, 'VERIFIED');
        },

        logout() {
            const actor = this.currentUser?.name || 'User';
            this.recordAudit('Session Terminated & Locked', actor, 'VERIFIED');
            this.currentUser = null;
            this.userRole = 'customer';
            this.accountMenuOpen = false;
            sessionStorage.removeItem('bb_admin_token');
            sessionStorage.removeItem('bb_customer_token');
        },

        setAdminTab(tabName) {
            // Strict Authorization Guard against Privilege Escalation
            if (this.userRole !== 'admin' || !this.isAdminSessionValid()) {
                this.recordAudit('Elevation of Privilege Blocked (Invalid Admin Session)', 'Unauthorized User', 'BLOCKED');
                this.logout();
                alert('Access Denied: Valid Admin authentication required.');
                return;
            }
            this.adminView = tabName;
        },

        addToCart(item) {
            if (!item.inStock) return;
            const verifiedPrice = MASTER_PRICE_TABLE[item.id] ?? Number(item.price);
            let existing = this.cart.find(i => i.id === item.id);
            if (existing) {
                if (existing.qty < 20) existing.qty++;
            } else {
                this.cart.push({ ...item, price: verifiedPrice, qty: 1 });
            }
            this.cartOpen = true;
            this.saveToStorage();
        },

        updateCartQty(id, change) {
            let item = this.cart.find(i => i.id === id);
            if (item) {
                item.qty += change;
                if (item.qty <= 0) {
                    this.removeFromCart(id);
                    return;
                }
            }
            this.saveToStorage();
        },

        removeFromCart(id) {
            this.cart = this.cart.filter(i => i.id !== id);
            this.saveToStorage();
        },

        // DIRECT CHECKOUT (No CAPTCHA / Human Verification on Orders)
        async checkout() {
            if (this.cart.length === 0) return;

            const orderId = 'ORD-' + Math.floor(100 + Math.random() * 900);
            const customerName = this.currentUser ? sanitizeText(this.currentUser.name) : 'Guest Customer (Ecoland)';

            // Re-verify item prices from master table to prevent tampering
            const orderItems = this.cart.map(i => ({
                ...i,
                price: MASTER_PRICE_TABLE[i.id] ?? Number(i.price)
            }));

            const totalAmount = orderItems.reduce((sum, i) => sum + (i.price * i.qty), 0);
            const dateStr = new Date().toLocaleDateString('en-PH', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
            const summaryStr = orderItems.map(i => `${i.qty}x ${i.name}`).join(', ');

            // Non-Repudiation SHA-256 Digital Signature
            const signature = await sha256Hex(`${orderId}|${customerName}|${summaryStr}|${totalAmount}|${dateStr}`);

            this.orders.unshift({
                id: orderId,
                customer: customerName,
                summary: summaryStr,
                total: totalAmount,
                status: 'Pending'
            });

            // Increment orderCount if customer is in directory
            if (this.currentUser) {
                const custRecord = this.customers.find(c => c.email.toLowerCase() === (this.currentUser.email || '').toLowerCase());
                if (custRecord) custRecord.orderCount = (custRecord.orderCount || 0) + 1;
            }

            this.activeReceipt = {
                id: orderId,
                date: dateStr,
                customer: customerName,
                items: orderItems,
                subtotal: totalAmount,
                vat: totalAmount * 0.12,
                grandTotal: totalAmount,
                signature
            };

            this.recordAudit(`Signed Order ${orderId} (Hash: ${signature.slice(0, 10)}...)`, customerName, 'VERIFIED');
            this.cart = [];
            this.cartOpen = false;
            this.receiptModalOpen = true;
            this.saveToStorage();
        },

        // AI-SUPPORTED BARISTA CHAT ASSISTANT
        sendQuickChat(question) {
            this.chatInput = question;
            this.sendChatMessage();
        },

        sendChatMessage() {
            const cleanMsg = sanitizeText(this.chatInput);
            if (!cleanMsg) return;

            this.chatMessages.push({
                id: Date.now(),
                sender: 'user',
                text: cleanMsg
            });
            this.chatInput = '';

            const q = cleanMsg.toLowerCase();
            let reply = '';

            if (q.includes('bean') || q.includes('single') || q.includes('origin') || q.includes('roast')) {
                reply = 'For bright fruity notes, try our Mt. Apo Santa Cruz (₱580, wild berry & sugarcane). If you prefer smooth chocolate and nutty flavors, Bukidnon Kitanglad (₱550) is our bestseller. Want a bold, low-acid cup? Go for Lake Sebu Fine Robusta (₱480)!';
            } else if (q.includes('iced') || q.includes('drink') || q.includes('cold') || q.includes('menu') || q.includes('coffee')) {
                reply = 'Our top customer favorites at the Barista Bar are the Sea Salt Cold Brew (₱180, 18-hour steeped Mt. Apo beans), Spanish Latte (₱170), and Davao Cacao Mocha (₱190). For something lighter, we also have Iced Americano (₱90) and Iced Caramel Macchiato (₱120).';
            } else if (q.includes('hour') || q.includes('open') || q.includes('location') || q.includes('where') || q.includes('address')) {
                reply = 'We are located at 32 Kabacan St., Ecoland, Davao City (8000). Our cafe is open Monday to Sunday from 10:30 AM to 07:30 PM.';
            } else if (q.includes('deliver') || q.includes('free') || q.includes('shipping')) {
                reply = 'We offer Free Delivery across Davao City for orders over ₱500! You can also sign in or create an account in the top-right corner to save your Davao delivery address.';
            } else if (q.includes('account') || q.includes('sign') || q.includes('switch')) {
                reply = 'Click "Sign In" in the top-right header to sign into an existing account or switch to "Create Account" to save your profile. Once signed in, click your name pill anytime to switch accounts!';
            } else {
                reply = 'I’d love to help with that! You can ask me for single-origin bean recommendations, iced beverage pairings, Davao free delivery details, or our Ecoland cafe hours (10:30 AM – 07:30 PM).';
            }

            setTimeout(() => {
                this.chatMessages.push({
                    id: Date.now() + 1,
                    sender: 'ai',
                    text: reply
                });
                const feed = document.getElementById('aiChatFeed');
                if (feed) feed.scrollTop = feed.scrollHeight;
            }, 350);
        },

        updateOrderStatus(orderId, newStatus) {
            if (!this.isAdminSessionValid()) return;
            let order = this.orders.find(o => o.id === orderId);
            if (order) {
                order.status = newStatus;
                this.recordAudit(`Order ${orderId} updated to ${newStatus}`, 'barista_admin', 'VERIFIED');
                this.saveToStorage();
            }
        },

        toggleStock(id) {
            if (!this.isAdminSessionValid()) return;
            let item = [...this.products.beans, ...this.products.drinks].find(i => i.id === id);
            if (item) {
                item.inStock = !item.inStock;
                this.recordAudit(`Stock toggled for ${item.name} (${item.inStock ? 'In Stock' : 'Out'})`, 'barista_admin', 'VERIFIED');
                this.saveToStorage();
            }
        },

        deleteProduct(id) {
            if (!this.isAdminSessionValid()) return;
            this.products.beans = this.products.beans.filter(i => i.id !== id);
            this.products.drinks = this.products.drinks.filter(i => i.id !== id);
            this.recordAudit(`Deleted product ID ${id}`, 'barista_admin', 'VERIFIED');
            this.saveToStorage();
        },

        addNewProduct() {
            if (!this.isAdminSessionValid()) return;
            const newId = 'p-' + Date.now();
            const productObj = {
                id: newId,
                name: sanitizeText(this.newProduct.name),
                origin: sanitizeText(this.newProduct.origin),
                category: sanitizeText(this.newProduct.origin),
                price: Math.max(1, Number(this.newProduct.price)),
                description: sanitizeText(this.newProduct.description),
                notes: ['Fresh Harvest'],
                inStock: true,
                img: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?auto=format&fit=crop&w=600&q=80'
            };

            if (this.newProduct.type === 'beans') {
                this.products.beans.push(productObj);
            } else {
                this.products.drinks.push(productObj);
            }

            this.recordAudit(`Added new product: ${productObj.name}`, 'barista_admin', 'VERIFIED');
            this.showAddModal = false;
            this.newProduct = { type: 'beans', name: '', origin: '', price: 0, description: '' };
            this.saveToStorage();
        }
    };
}