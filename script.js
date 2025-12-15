   /* ==========================
           Demo data and helpers
           ========================== */
        const EVENTS = [
            { id: 1, title: 'Sunset Cinema — Avengers: Dawn', cat: 'movie', loc: 'Mumbai', date: '2025-09-15', thumb: 'https://picsum.photos/seed/av1/600/400', price: 250 },
            { id: 2, title: 'Laugh Riot — Neha Sharma Live', cat: 'comedy', loc: 'Pune', date: '2025-09-18', thumb: 'https://picsum.photos/seed/com1/600/400', price: 399 },
            { id: 3, title: 'Acoustic Evenings — The River Band', cat: 'live', loc: 'Mumbai', date: '2025-09-20', thumb: 'https://picsum.photos/seed/live1/600/400', price: 499 },
            { id: 4, title: 'Night Watch — Retro Movies', cat: 'movie', loc: 'Delhi', date: '2025-10-01', thumb: 'https://picsum.photos/seed/av2/600/400', price: 199 },
            { id: 5, title: 'Comic Chaos — Standup Special', cat: 'comedy', loc: 'Mumbai', date: '2025-09-25', thumb: 'https://picsum.photos/seed/com2/600/400', price: 299 }
        ];

        // client state
        let stateEvents = [...EVENTS];
        const eventsGrid = document.getElementById('eventsGrid');
        const quickList = document.getElementById('quickList');

        function formatPrice(n) { return '₹' + Number(n).toLocaleString('en-IN'); }

        function showToast(message) {
            const toast = document.getElementById('toast');
            const toastMessage = document.getElementById('toastMessage');
            toastMessage.textContent = message;
            toast.classList.add('show');

            setTimeout(() => {
                toast.classList.remove('show');
            }, 3000);
        }

        function renderEvents(list) {
            eventsGrid.innerHTML = '';
            quickList.innerHTML = '';

            if (list.length === 0) {
                eventsGrid.innerHTML = `
                    <div style="grid-column: 1 / -1; text-align: center; padding: 40px;">
                        <i class="fas fa-search" style="font-size: 48px; color: var(--muted); margin-bottom: 16px;"></i>
                        <h3>No events found</h3>
                        <p class="muted">Try adjusting your search filters</p>
                    </div>
                `;
                return;
            }

            list.forEach(ev => {
                const card = document.createElement('div'); card.className = 'sp-card';
                card.innerHTML = `
          <div class="thumb"><img loading="lazy" src="${ev.thumb}" alt="${ev.title}"/></div>
          <h3>${ev.title}</h3>
          <div class="meta"><span class="muted">${ev.loc} • ${ev.date}</span><span class="pill">${ev.cat.toUpperCase()}</span></div>
          <div class="sp-actions"><div class="muted" style="margin-top:8px">${formatPrice(ev.price)}</div><div style="margin-left:auto"><button class="sp-cta" data-id="${ev.id}"><i class="fas fa-ticket-alt"></i> Book</button></div></div>
        `;
                eventsGrid.appendChild(card);

                const q = document.createElement('div'); q.style.marginTop = '12px'; q.innerHTML = `<div style="display:flex;gap:12px;align-items:center;padding:12px;background:rgba(255,255,255,0.02);border-radius:12px;"><img src="${ev.thumb}" style="width:60px;height:50px;border-radius:8px;object-fit:cover" loading="lazy"/><div style="flex:1"><div style="font-weight:600">${ev.title}</div><div class="muted" style="font-size:13px">${ev.loc} • ${ev.date}</div></div><button class="sp-cta" style="margin-left:auto;padding:8px 12px;" data-id="${ev.id}">Book</button></div>`;
                quickList.appendChild(q);
            });

            // attach buttons
            document.querySelectorAll('[data-id]').forEach(btn => btn.addEventListener('click', e => {
                const id = Number(e.currentTarget.dataset.id);
                openEvent(id);
            }));
        }

        // initial render
        renderEvents(stateEvents);

        // FILTER
        document.getElementById('searchBtn').addEventListener('click', () => {
            const cat = document.getElementById('filterCategory').value;
            const loc = document.getElementById('filterLocation').value.trim().toLowerCase();
            const date = document.getElementById('filterDate').value;
            let out = stateEvents.filter(ev => (cat === 'all' || ev.cat === cat) && (loc ? ev.loc.toLowerCase().includes(loc) : true) && (date ? ev.date === date : true));
            renderEvents(out);
            showToast(`Found ${out.length} events matching your criteria`);
        });

        // Mobile menu toggle
        document.getElementById('mobileMenuBtn').addEventListener('click', () => {
            document.querySelector('nav.sp-links').classList.toggle('active');
        });

        // Nav scroll effect
        window.addEventListener('scroll', () => {
            const nav = document.querySelector('.sp-nav');
            if (window.scrollY > 50) {
                nav.classList.add('scrolled');
            } else {
                nav.classList.remove('scrolled');
            }
        });

        // ---------- MODAL / SEATMAP LOGIC ----------
        const eventModal = document.getElementById('eventModal');
        const modalTitle = document.getElementById('modalTitle');
        const modalMeta = document.getElementById('modalMeta');
        const seatmapEl = document.getElementById('seatmap');
        const ticketTypeEl = document.getElementById('ticketType');
        const summarySeats = document.getElementById('summarySeats');
        const summaryPrice = document.getElementById('summaryPrice');
        const confirmBtn = document.getElementById('confirmBtn');
        const downloadInvoice = document.getElementById('downloadInvoice');

        // simulate seat availability per event (random taken seats)
        const seatState = {}; // {eventId: Set(takenSeatIds)}
        function ensureSeats(eventId) {
            if (!seatState[eventId]) {
                const taken = new Set();
                for (let i = 0; i < Math.floor(Math.random() * 18) + 8; i++) { taken.add('s' + (Math.floor(Math.random() * 120) + 1)); }
                seatState[eventId] = taken;
            }
        }

        let currentEvent = null;
        let selectedSeats = new Set();

        function openEvent(id) {
            currentEvent = stateEvents.find(e => e.id === id);
            ensureSeats(id);
            modalTitle.textContent = currentEvent.title;
            modalMeta.textContent = currentEvent.date + ' • ' + currentEvent.loc + ' • ' + currentEvent.cat.toUpperCase();
            buildSeatMap(id);
            selectedSeats.clear(); updateSummary();
            eventModal.classList.add('open'); eventModal.setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        }

        function buildSeatMap(eventId) {
            seatmapEl.innerHTML = '';
            const taken = seatState[eventId];
            // simple grid 10 rows x 12 cols
            for (let row = 1; row <= 10; row++) {
                for (let col = 1; col <= 12; col++) {
                    const id = 's' + (((row - 1) * 12) + col);
                    const seat = document.createElement('div'); seat.className = 'sp-seat'; seat.tabIndex = 0; seat.dataset.id = id; seat.textContent = String.fromCharCode(64 + row) + col; // e.g., A1
                    if (taken.has(id)) { seat.classList.add('taken'); }
                    seat.addEventListener('click', () => toggleSeat(seat));
                    seat.addEventListener('keydown', (ev) => { if (ev.key === 'Enter') toggleSeat(seat); });
                    seatmapEl.appendChild(seat);
                }
            }
        }

        function toggleSeat(seatEl) {
            if (seatEl.classList.contains('taken')) return;
            const id = seatEl.dataset.id;
            if (selectedSeats.has(id)) { selectedSeats.delete(id); seatEl.classList.remove('selected'); }
            else { selectedSeats.add(id); seatEl.classList.add('selected'); }
            updateSummary();
        }

        function updateSummary() {
            const seats = Array.from(selectedSeats);
            summarySeats.textContent = seats.length + ' seats selected' + (seats.length ? ' — ' + seats.join(', ') : '');
            const basePrice = Number(ticketTypeEl.selectedOptions[0].dataset.price || currentEvent.price || 0);
            let total = seats.length * basePrice;
            const promo = document.getElementById('promo').value.trim().toUpperCase();
            if (promo === 'PROMO10') total = Math.round(total * 0.9);
            const gst = Math.round(total * 0.18);
            summaryPrice.textContent = `Total: ₹${total} (incl. GST: ₹${gst})`;
            downloadInvoice.disabled = seats.length === 0;
        }

        // Update summary when ticket type changes
        ticketTypeEl.addEventListener('change', updateSummary);
        document.getElementById('promo').addEventListener('input', updateSummary);

        // close handlers
        document.getElementById('closeModal').addEventListener('click', () => { closeEventModal(); });

        function closeEventModal() {
            eventModal.classList.remove('open');
            eventModal.setAttribute('aria-hidden', 'true');
            document.body.style.overflow = 'auto';
        }

        // Confirm & pay (demo)
        confirmBtn.addEventListener('click', () => {
            const seats = Array.from(selectedSeats);
            if (seats.length === 0) {
                showToast('Please select at least one seat');
                return;
            }
            // mark seats taken in state
            seats.forEach(s => seatState[currentEvent.id].add(s));
            // simulate booking reference
            const ref = 'SL-' + Math.random().toString(36).slice(2, 9).toUpperCase();
            // create QR (simple canvas with ref text) and show invoice link
            showConfirmation(ref, seats);
            renderEvents(stateEvents);
            closeEventModal();
            showToast('Booking confirmed! Your tickets have been emailed to you.');
        });

        function showConfirmation(ref, seats) {
            const w = 240; const h = 240; const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; const ctx = canvas.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.fillStyle = '#000'; ctx.font = '18px sans-serif'; ctx.fillText('SpotLite', 20, 40); ctx.font = '14px sans-serif'; ctx.fillText('Ref: ' + ref, 20, 70); ctx.fillText('Seats: ' + seats.join(','), 20, 100);
            const url = canvas.toDataURL();
            // show simple modal alert
            const img = new Image(); img.src = url; img.style.maxWidth = '160px';
            const msg = document.createElement('div'); msg.innerHTML = `<div style="display:flex;gap:12px;align-items:center"><div><div style="font-weight:700">Booking confirmed</div><div class="muted">Ref: ${ref}</div><div style="margin-top:8px">Seats: ${seats.join(', ')}</div></div></div>`;
            const dlg = document.createElement('div'); dlg.className = 'sp-modal open'; dlg.style.zIndex = 200; dlg.innerHTML = '<div class="sp-modal-panel">' + msg.innerHTML + '<div style="margin-top:12px"></div></div>';
            document.body.appendChild(dlg);
            // append image
            dlg.querySelector('.sp-modal-panel').appendChild(img);
            setTimeout(() => { document.body.removeChild(dlg); }, 6000);
        }

        // download invoice (demo) -> simple text file
        downloadInvoice.addEventListener('click', () => {
            const seats = Array.from(selectedSeats);
            const txt = `Invoice\nSpotLite (demo)\nEvent: ${currentEvent.title}\nSeats: ${seats.join(', ')}\nTotal: ${summaryPrice.textContent}`;
            const blob = new Blob([txt], { type: 'text/plain' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a'); a.href = url; a.download = 'invoice.txt'; a.click(); URL.revokeObjectURL(url);
            showToast('Invoice downloaded successfully');
        });

        // AUTH modal
        document.getElementById('openLogin').addEventListener('click', () => {
            document.getElementById('authModal').classList.add('open');
            document.getElementById('authModal').setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        });
        document.getElementById('closeAuth').addEventListener('click', () => {
            document.getElementById('authModal').classList.remove('open');
            document.getElementById('authModal').setAttribute('aria-hidden', 'true');
            document.body.style.overflow = 'auto';
        });
        document.getElementById('sendOtp').addEventListener('click', () => {
            document.getElementById('otpBlock').style.display = 'block';
            showToast('Demo OTP sent: 1234');
        });
        document.getElementById('verifyOtp').addEventListener('click', () => {
            if (document.getElementById('otpInput').value === '1234') {
                showToast('Successfully signed in!');
                document.getElementById('authModal').classList.remove('open');
                document.body.style.overflow = 'auto';
            } else {
                showToast('Invalid OTP. Demo OTP is 1234');
            }
        });

        // organizer demo
        document.getElementById('openOrganizer').addEventListener('click', () => {
            document.getElementById('organizerModal').classList.add('open');
            document.getElementById('organizerModal').setAttribute('aria-hidden', 'false');
            document.body.style.overflow = 'hidden';
        });
        document.getElementById('closeOrganizer').addEventListener('click', () => {
            document.getElementById('organizerModal').classList.remove('open');
            document.getElementById('organizerModal').setAttribute('aria-hidden', 'true');
            document.body.style.overflow = 'auto';
        });
        document.getElementById('createEvent').addEventListener('click', () => {
            const title = document.getElementById('orgTitle').value || 'New Event';
            const cat = document.getElementById('orgCategory').value.toLowerCase();
            const date = document.getElementById('orgDate').value || '2025-12-01';
            const venue = document.getElementById('orgVenue').value || 'Online';
            const price = Number(document.getElementById('orgPrice').value) || 299;
            const thumb = document.getElementById('orgThumb').value || ('https://picsum.photos/seed/' + Math.random() + '/600/400');
            const id = Math.floor(Math.random() * 10000) + 100;
            stateEvents.unshift({ id, title, cat, loc: venue, date, thumb, price });
            renderEvents(stateEvents);
            showToast('Event added successfully!');
            document.getElementById('organizerModal').classList.remove('open');
            document.body.style.overflow = 'auto';
        });

        // open long page demo
        document.getElementById('openLong').addEventListener('click', () => {
            document.getElementById('events').scrollIntoView({ behavior: 'smooth' });
        });

        // keyboard Esc close all modals
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                document.querySelectorAll('.sp-modal.open').forEach(m => {
                    m.classList.remove('open');
                    m.setAttribute('aria-hidden', 'true');
                });
                document.body.style.overflow = 'auto';
            }
        });

        // Initialize animations
        document.addEventListener('DOMContentLoaded', function () {
            // Add animation class to elements
            const animatedElements = document.querySelectorAll('.animate-in');
            animatedElements.forEach(el => {
                el.style.opacity = '0';
            });

            // Trigger animations
            setTimeout(() => {
                animatedElements.forEach(el => {
                    el.style.opacity = '1';
                });
            }, 100);
        });
