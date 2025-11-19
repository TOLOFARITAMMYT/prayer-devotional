 // Bible verses data
        const bibleVerses = [
            {
                text: "For I know the plans I have for you, declares the Lord, plans for welfare and not for evil, to give you a future and a hope.",
                reference: "Jeremiah 29:11"
            },
            {
                text: "Trust in the Lord with all your heart, and do not lean on your own understanding. In all your ways acknowledge him, and he will make straight your paths.",
                reference: "Proverbs 3:5-6"
            },
            {
                text: "I can do all things through him who strengthens me.",
                reference: "Philippians 4:13"
            },
            {
                text: "Be still, and know that I am God. I will be exalted among the nations, I will be exalted in the earth!",
                reference: "Psalm 46:10"
            },
            {
                text: "The Lord is my shepherd; I shall not want. He makes me lie down in green pastures. He leads me beside still waters.",
                reference: "Psalm 23:1-2"
            },
            {
                text: "But they who wait for the Lord shall renew their strength; they shall mount up with wings like eagles; they shall run and not be weary; they shall walk and not faint.",
                reference: "Isaiah 40:31"
            },
            {
                text: "Do not be anxious about anything, but in everything by prayer and supplication with thanksgiving let your requests be made known to God.",
                reference: "Philippians 4:6"
            },
            {
                text: "And we know that for those who love God all things work together for good, for those who are called according to his purpose.",
                reference: "Romans 8:28"
            }
        ];

        // DOM Elements
        const verseTextElement = document.getElementById('verse-text');
        const verseReferenceElement = document.getElementById('verse-reference');
        const newVerseBtn = document.getElementById('new-verse-btn');
        const reminderTimeInput = document.getElementById('reminder-time');
        const reminderLabelInput = document.getElementById('reminder-label');
        const addReminderBtn = document.getElementById('add-reminder-btn');
        const reminderList = document.getElementById('reminder-list');
        const timerDisplay = document.getElementById('timer-display');
        const startTimerBtn = document.getElementById('start-timer-btn');
        const pauseTimerBtn = document.getElementById('pause-timer-btn');
        const resetTimerBtn = document.getElementById('reset-timer-btn');
        const presetButtons = document.querySelectorAll('.preset-btn');
        const notification = document.getElementById('notification');
        const notificationText = document.getElementById('notification-text');

        // App State
        let reminders = JSON.parse(localStorage.getItem('reminders')) || [];
        let timerInterval = null;
        let timerRunning = false;
        let timerPaused = false;
        let remainingTime = 15 * 60; // 15 minutes in seconds

        // Initialize the app
        function init() {
            displayRandomVerse();
            renderReminders();
            updateTimerDisplay();
            
            // Check for reminders that should trigger
            checkReminders();
            setInterval(checkReminders, 60000); // Check every minute
        }

        // Display a random Bible verse
        function displayRandomVerse() {
            const randomIndex = Math.floor(Math.random() * bibleVerses.length);
            const verse = bibleVerses[randomIndex];
            verseTextElement.textContent = verse.text;
            verseReferenceElement.textContent = verse.reference;
        }

        // Render reminders list
        function renderReminders() {
            reminderList.innerHTML = '';
            
            if (reminders.length === 0) {
                reminderList.innerHTML = '<p>No reminders set. Add one above.</p>';
                return;
            }
            
            reminders.forEach((reminder, index) => {
                const listItem = document.createElement('li');
                listItem.className = 'reminder-item';
                
                const time = new Date(reminder.time);
                const timeString = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                
                listItem.innerHTML = `
                    <div>
                        <div class="reminder-time">${timeString}</div>
                        <div>${reminder.label || 'Prayer Time'}</div>
                    </div>
                    <div class="reminder-actions">
                        <button class="btn btn-danger" onclick="deleteReminder(${index})">
                            <i class="fas fa-trash"></i> Delete
                        </button>
                    </div>
                `;
                
                reminderList.appendChild(listItem);
            });
        }

        // Add a new reminder
        function addReminder() {
            const timeValue = reminderTimeInput.value;
            const labelValue = reminderLabelInput.value.trim();
            
            if (!timeValue) {
                showNotification('Please select a time for your reminder', 'danger');
                return;
            }
            
            // Create a Date object for today with the selected time
            const now = new Date();
            const [hours, minutes] = timeValue.split(':');
            const reminderTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours, minutes);
            
            // If the time has already passed today, set it for tomorrow
            if (reminderTime < now) {
                reminderTime.setDate(reminderTime.getDate() + 1);
            }
            
            reminders.push({
                time: reminderTime.getTime(),
                label: labelValue
            });
            
            // Save to localStorage
            localStorage.setItem('reminders', JSON.stringify(reminders));
            
            // Clear inputs and re-render
            reminderTimeInput.value = '';
            reminderLabelInput.value = '';
            renderReminders();
            
            showNotification('Reminder added successfully!');
        }

        // Delete a reminder
        function deleteReminder(index) {
            reminders.splice(index, 1);
            localStorage.setItem('reminders', JSON.stringify(reminders));
            renderReminders();
            showNotification('Reminder deleted');
        }

        // Check for due reminders
        function checkReminders() {
            const now = new Date().getTime();
            
            reminders.forEach(reminder => {
                // If reminder time is within the current minute
                if (reminder.time <= now && reminder.time > now - 60000) {
                    const label = reminder.label || 'Prayer Time';
                    showNotification(`Time for ${label}!`, 'accent');
                    
                    // Play a sound if possible
                    playNotificationSound();
                }
            });
        }

        // Play notification sound
        function playNotificationSound() {
            // In a real app, you would play an actual sound file
            // For this demo, we'll just log to console
            console.log("Playing notification sound");
        }

        // Timer functions
        function startTimer() {
            if (timerRunning && !timerPaused) return;
            
            if (timerPaused) {
                timerPaused = false;
            } else {
                timerRunning = true;
            }
            
            timerInterval = setInterval(() => {
                if (remainingTime > 0) {
                    remainingTime--;
                    updateTimerDisplay();
                } else {
                    clearInterval(timerInterval);
                    timerRunning = false;
                    showNotification('Devotion time completed!', 'success');
                    playNotificationSound();
                }
            }, 1000);
            
            startTimerBtn.disabled = true;
            pauseTimerBtn.disabled = false;
        }

        function pauseTimer() {
            if (timerRunning && !timerPaused) {
                clearInterval(timerInterval);
                timerPaused = true;
                pauseTimerBtn.innerHTML = '<i class="fas fa-play"></i> Resume';
            } else if (timerPaused) {
                startTimer();
            }
        }

        function resetTimer() {
            clearInterval(timerInterval);
            timerRunning = false;
            timerPaused = false;
            remainingTime = 15 * 60;
            updateTimerDisplay();
            startTimerBtn.disabled = false;
            pauseTimerBtn.disabled = false;
            pauseTimerBtn.innerHTML = '<i class="fas fa-pause"></i> Pause';
        }

        function setTimer(minutes) {
            resetTimer();
            remainingTime = minutes * 60;
            updateTimerDisplay();
        }

        function updateTimerDisplay() {
            const minutes = Math.floor(remainingTime / 60);
            const seconds = remainingTime % 60;
            timerDisplay.textContent = `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
        }

        // Show notification
        function showNotification(message, type = 'success') {
            notificationText.textContent = message;
            notification.style.display = 'block';
            notification.style.backgroundColor = type === 'success' ? 'var(--success)' : 
                                               type === 'danger' ? 'var(--danger)' : 'var(--accent)';
            
            setTimeout(() => {
                notification.style.display = 'none';
            }, 3000);
        }

        // Event Listeners
        newVerseBtn.addEventListener('click', displayRandomVerse);
        addReminderBtn.addEventListener('click', addReminder);
        startTimerBtn.addEventListener('click', startTimer);
        pauseTimerBtn.addEventListener('click', pauseTimer);
        resetTimerBtn.addEventListener('click', resetTimer);
        
        presetButtons.forEach(button => {
            button.addEventListener('click', () => {
                const minutes = parseInt(button.getAttribute('data-minutes'));
                setTimer(minutes);
            });
        });

        // Initialize the app
        init();