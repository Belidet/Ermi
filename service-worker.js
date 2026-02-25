// ===== Ermi App - 55-Day New Testament Reading Tracker =====

// Bible data structure with all New Testament books
const bibleData = {
    books: [
        { name: "Matthew", chapters: 28, testament: "NT" },
        { name: "Mark", chapters: 16, testament: "NT" },
        { name: "Luke", chapters: 24, testament: "NT" },
        { name: "John", chapters: 21, testament: "NT" },
        { name: "Acts", chapters: 28, testament: "NT" },
        { name: "Romans", chapters: 16, testament: "NT" },
        { name: "1 Corinthians", chapters: 16, testament: "NT" },
        { name: "2 Corinthians", chapters: 13, testament: "NT" },
        { name: "Galatians", chapters: 6, testament: "NT" },
        { name: "Ephesians", chapters: 6, testament: "NT" },
        { name: "Philippians", chapters: 4, testament: "NT" },
        { name: "Colossians", chapters: 4, testament: "NT" },
        { name: "1 Thessalonians", chapters: 5, testament: "NT" },
        { name: "2 Thessalonians", chapters: 3, testament: "NT" },
        { name: "1 Timothy", chapters: 6, testament: "NT" },
        { name: "2 Timothy", chapters: 4, testament: "NT" },
        { name: "Titus", chapters: 3, testament: "NT" },
        { name: "Philemon", chapters: 1, testament: "NT" },
        { name: "Hebrews", chapters: 13, testament: "NT" },
        { name: "James", chapters: 5, testament: "NT" },
        { name: "1 Peter", chapters: 5, testament: "NT" },
        { name: "2 Peter", chapters: 3, testament: "NT" },
        { name: "1 John", chapters: 5, testament: "NT" },
        { name: "2 John", chapters: 1, testament: "NT" },
        { name: "3 John", chapters: 1, testament: "NT" },
        { name: "Jude", chapters: 1, testament: "NT" },
        { name: "Revelation", chapters: 22, testament: "NT" }
    ]
};

// Calculate total chapters in New Testament
const totalNTChapters = bibleData.books.reduce((sum, book) => sum + book.chapters, 0);
console.log(`Total New Testament chapters: ${totalNTChapters}`); // Should be 260

// Generate 55-day reading plan with equal distribution of chapters
function generateReadingPlan() {
    const totalDays = 55;
    const plan = [];
    let currentBook = 0;
    let currentChapter = 1;
    
    // Calculate exact chapters per day (260 / 55 = 4.72727...)
    // We'll distribute the chapters as evenly as possible
    const chaptersPerDayBase = Math.floor(totalNTChapters / totalDays); // 4 chapters per day base
    const remainingChapters = totalNTChapters % totalDays; // 260 % 55 = 40 extra chapters to distribute
    
    // Create an array of how many chapters to read each day
    const dailyChapterCounts = [];
    for (let i = 0; i < totalDays; i++) {
        // Distribute the remaining chapters across the first 'remainingChapters' days
        if (i < remainingChapters) {
            dailyChapterCounts.push(chaptersPerDayBase + 1); // 5 chapters for first 40 days
        } else {
            dailyChapterCounts.push(chaptersPerDayBase); // 4 chapters for last 15 days
        }
    }
    
    // Start from today
    const startDate = new Date();
    startDate.setHours(0, 0, 0, 0);
    
    for (let day = 1; day <= totalDays; day++) {
        let reading = {
            day: day,
            date: new Date(startDate),
            dateString: "",
            passages: [],
            completed: false,
            isToday: false,
            chapterCount: dailyChapterCounts[day - 1]
        };
        
        let chaptersToAdd = dailyChapterCounts[day - 1];
        let chaptersAdded = 0;
        
        while (chaptersAdded < chaptersToAdd && currentBook < bibleData.books.length) {
            const book = bibleData.books[currentBook];
            const remainingInBook = book.chapters - currentChapter + 1;
            const chaptersNeeded = chaptersToAdd - chaptersAdded;
            
            if (remainingInBook <= chaptersNeeded) {
                // Take the rest of this book
                reading.passages.push({
                    book: book.name,
                    startChapter: currentChapter,
                    endChapter: book.chapters
                });
                chaptersAdded += remainingInBook;
                currentBook++;
                currentChapter = 1;
            } else {
                // Take part of this book
                reading.passages.push({
                    book: book.name,
                    startChapter: currentChapter,
                    endChapter: currentChapter + chaptersNeeded - 1
                });
                currentChapter += chaptersNeeded;
                chaptersAdded += chaptersNeeded;
            }
        }
        
        // Format date string
        const dateOptions = { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' };
        reading.dateString = reading.date.toLocaleDateString('en-US', dateOptions);
        
        // Increment date for next day
        startDate.setDate(startDate.getDate() + 1);
        
        plan.push(reading);
    }
    
    return plan;
}

// Initialize reading plan
let readingPlan = generateReadingPlan();

// Storage key for localStorage
const STORAGE_KEY = 'ermi-reading-progress-v2';

// Update which days are today based on current date
function updateDayStatuses() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    readingPlan.forEach(day => {
        const dayDate = new Date(day.date);
        dayDate.setHours(0, 0, 0, 0);
        day.isToday = dayDate.getTime() === today.getTime();
    });
}

// Load saved progress from localStorage
function loadProgress() {
    try {
        const savedProgress = localStorage.getItem(STORAGE_KEY);
        
        if (savedProgress) {
            const completedDays = JSON.parse(savedProgress);
            
            // Reset all completion first
            readingPlan.forEach(day => {
                day.completed = false;
            });
            
            // Apply saved completion status - each day tracked independently by day number
            if (Array.isArray(completedDays)) {
                completedDays.forEach(dayNum => {
                    const day = readingPlan.find(d => d.day === dayNum);
                    if (day) {
                        day.completed = true;
                    }
                });
            }
        }
        
        // Update day statuses (today)
        updateDayStatuses();
        
        // Update UI after loading
        renderReadingList();
        updateProgressBar();
        renderTodayHighlight();
        renderCalendar();
    } catch (error) {
        console.error('Error loading progress:', error);
    }
}

// Save progress to localStorage
function saveProgress() {
    try {
        // Save only the day numbers that are completed
        const completedDays = readingPlan
            .filter(day => day.completed)
            .map(day => day.day);
        
        localStorage.setItem(STORAGE_KEY, JSON.stringify(completedDays));
        
        // Verify save was successful
        const saved = localStorage.getItem(STORAGE_KEY);
        if (!saved) {
            console.error('Failed to save progress');
        }
    } catch (error) {
        console.error('Error saving progress:', error);
    }
}

// Toggle day completion - ONLY affects the specific day clicked
function toggleDay(dayNum) {
    const day = readingPlan.find(d => d.day === dayNum);
    if (day) {
        // Toggle only this specific day
        day.completed = !day.completed;
        
        // Save to localStorage immediately
        saveProgress();
        
        // Update UI
        renderReadingList();
        updateProgressBar();
        renderTodayHighlight();
        renderCalendar();
    }
}

// Update progress bar
function updateProgressBar() {
    const completedCount = readingPlan.filter(day => day.completed).length;
    const totalDays = readingPlan.length;
    const percentage = (completedCount / totalDays) * 100;
    
    document.getElementById('completed-count').textContent = completedCount;
    const progressFill = document.getElementById('progress-fill');
    if (progressFill) {
        progressFill.style.width = `${percentage}%`;
    }
}

// Format passage text
function formatPassage(passages) {
    if (passages.length === 1) {
        const p = passages[0];
        if (p.startChapter === p.endChapter) {
            return `${p.book} ${p.startChapter}`;
        } else {
            return `${p.book} ${p.startChapter}-${p.endChapter}`;
        }
    } else {
        return passages.map(p => {
            if (p.startChapter === p.endChapter) {
                return `${p.book} ${p.startChapter}`;
            } else {
                return `${p.book} ${p.startChapter}-${p.endChapter}`;
            }
        }).join('; ');
    }
}

// Render today's highlight
function renderTodayHighlight() {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const todayReading = readingPlan.find(day => {
        const dayDate = new Date(day.date);
        dayDate.setHours(0, 0, 0, 0);
        return dayDate.getTime() === today.getTime();
    });
    
    const highlightEl = document.getElementById('today-highlight');
    if (!highlightEl) return;
    
    if (todayReading) {
        const passageText = formatPassage(todayReading.passages);
        const isCompleted = todayReading.completed;
        
        highlightEl.innerHTML = `
            <div class="today-header">
                <span class="today-label">Today's Reading (Day ${todayReading.day})</span>
                <span class="today-date">${todayReading.dateString}</span>
            </div>
            <div class="today-content">
                <div class="today-passage">${passageText}</div>
                <button class="btn-mark-read ${isCompleted ? 'completed' : ''}" data-day="${todayReading.day}">
                    ${isCompleted ? '✓ Completed' : 'Mark as Read'}
                </button>
            </div>
        `;
        
        // Add event listener to the button
        const markReadBtn = highlightEl.querySelector('.btn-mark-read');
        if (markReadBtn && !isCompleted) {
            markReadBtn.addEventListener('click', () => {
                toggleDay(todayReading.day);
            });
        }
    }
}

// Render reading list
function renderReadingList() {
    const container = document.getElementById('reading-list');
    if (!container) return;
    
    container.innerHTML = '';
    
    readingPlan.forEach(day => {
        const passageText = formatPassage(day.passages);
        
        // Determine status classes
        let statusClass = '';
        if (day.completed) statusClass = 'completed';
        else if (day.isToday) statusClass = 'today';
        
        const dayCard = document.createElement('div');
        dayCard.className = `day-card ${statusClass}`;
        
        dayCard.innerHTML = `
            <div class="day-number">Day ${day.day}</div>
            <div class="day-date">${day.dateString}</div>
            <div class="day-content">
                <div class="day-passage">${passageText} (${day.chapterCount} chapters)</div>
                <div class="day-description">New Testament Reading</div>
            </div>
            <div class="saint-icon" title="${day.completed ? 'Completed' : 'Pending'}"></div>
            <label class="checkbox-container">
                <input type="checkbox" ${day.completed ? 'checked' : ''} data-day="${day.day}">
                <span class="checkmark"></span>
            </label>
        `;
        
        container.appendChild(dayCard);
    });
    
    // Add event listeners to all checkboxes - each independently tracks its own day
    document.querySelectorAll('.checkbox-container input').forEach(checkbox => {
        checkbox.addEventListener('change', (e) => {
            // Stop event from bubbling
            e.stopPropagation();
            
            const dayNum = parseInt(e.target.dataset.day);
            
            // Toggle the specific day
            toggleDay(dayNum);
            
            // Ensure checkbox state matches the actual state after toggle
            const day = readingPlan.find(d => d.day === dayNum);
            if (day) {
                e.target.checked = day.completed;
            }
        });
    });
}

// Calendar functionality
let currentDate = new Date();

function renderCalendar() {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    
    // Update month/year display
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 
                        'July', 'August', 'September', 'October', 'November', 'December'];
    const monthYearDisplay = document.getElementById('month-year-display');
    if (monthYearDisplay) {
        monthYearDisplay.textContent = `${monthNames[month]} ${year}`;
    }
    
    // Get first day of month (0 = Sunday)
    const firstDay = new Date(year, month, 1).getDay();
    
    // Get last day of month
    const lastDay = new Date(year, month + 1, 0).getDate();
    
    const calendarDays = document.getElementById('calendar-days');
    if (!calendarDays) return;
    
    calendarDays.innerHTML = '';
    
    // Add empty cells for days before month starts
    for (let i = 0; i < firstDay; i++) {
        const emptyDay = document.createElement('div');
        emptyDay.className = 'calendar-day empty';
        calendarDays.appendChild(emptyDay);
    }
    
    // Add days of month
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    for (let day = 1; day <= lastDay; day++) {
        const dayElement = document.createElement('div');
        dayElement.className = 'calendar-day';
        dayElement.textContent = day;
        
        const cellDate = new Date(year, month, day);
        cellDate.setHours(0, 0, 0, 0);
        
        // Check if this date has a reading
        const readingDay = readingPlan.find(r => {
            const rDate = new Date(r.date);
            rDate.setHours(0, 0, 0, 0);
            return rDate.getTime() === cellDate.getTime();
        });
        
        if (readingDay) {
            dayElement.classList.add('has-reading');
            if (readingDay.completed) {
                dayElement.classList.add('completed-reading');
            }
            
            // Add day number as attribute for debugging
            dayElement.setAttribute('data-reading-day', readingDay.day);
        }
        
        // Highlight today
        if (year === today.getFullYear() && month === today.getMonth() && day === today.getDate()) {
            dayElement.classList.add('today');
        }
        
        calendarDays.appendChild(dayElement);
    }
}

// Calendar navigation
function setupCalendar() {
    renderCalendar();
    
    const prevBtn = document.getElementById('prev-month');
    const nextBtn = document.getElementById('next-month');
    
    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() - 1);
            renderCalendar();
        });
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            currentDate.setMonth(currentDate.getMonth() + 1);
            renderCalendar();
        });
    }
}

// Notification handling
async function setupNotifications() {
    if ('Notification' in window && 'serviceWorker' in navigator) {
        const banner = document.getElementById('notification-banner');
        if (!banner) return;
        
        if (Notification.permission === 'granted') {
            banner.classList.add('hidden');
            scheduleDailyNotification();
        } else if (Notification.permission !== 'denied') {
            banner.classList.remove('hidden');
            
            const enableBtn = document.getElementById('enable-notifications');
            if (enableBtn) {
                enableBtn.addEventListener('click', async () => {
                    const permission = await Notification.requestPermission();
                    if (permission === 'granted') {
                        banner.classList.add('hidden');
                        scheduleDailyNotification();
                    }
                });
            }
        }
    }
}

// Schedule daily notification
function scheduleDailyNotification() {
    if ('serviceWorker' in navigator && 'PushManager' in window) {
        navigator.serviceWorker.register('service-worker.js')
            .then(registration => {
                console.log('Service Worker registered');
                
                // Schedule notification for 8:00 AM
                const now = new Date();
                const notificationTime = new Date();
                notificationTime.setHours(8, 0, 0, 0);
                
                if (now > notificationTime) {
                    notificationTime.setDate(notificationTime.getDate() + 1);
                }
                
                const timeUntilNotification = notificationTime - now;
                
                setTimeout(() => {
                    // Get today's reading
                    const today = new Date();
                    today.setHours(0, 0, 0, 0);
                    const todayReading = readingPlan.find(day => {
                        const dayDate = new Date(day.date);
                        dayDate.setHours(0, 0, 0, 0);
                        return dayDate.getTime() === today.getTime();
                    });
                    
                    if (todayReading) {
                        const readingText = formatPassage(todayReading.passages);
                        const isCompleted = todayReading.completed;
                        
                        registration.showNotification('Ermi - Daily Reading Reminder', {
                            body: isCompleted ? 
                                'You\'ve completed today\'s reading! Great job!' : 
                                `Today's reading (Day ${todayReading.day}): ${readingText}`,
                            icon: 'icons/icon-192x192.png',
                            badge: 'icons/icon-72x72.png',
                            vibrate: [200, 100, 200],
                            tag: 'daily-reading',
                            renotify: true,
                            actions: [
                                {
                                    action: 'open',
                                    title: 'Open App'
                                },
                                {
                                    action: 'mark-read',
                                    title: 'Mark as Read'
                                }
                            ]
                        });
                    }
                    
                    // Schedule next day's notification
                    setInterval(() => {
                        const nextToday = new Date();
                        nextToday.setHours(0, 0, 0, 0);
                        const nextTodayReading = readingPlan.find(day => {
                            const dayDate = new Date(day.date);
                            dayDate.setHours(0, 0, 0, 0);
                            return dayDate.getTime() === nextToday.getTime();
                        });
                        
                        if (nextTodayReading) {
                            const nextReadingText = formatPassage(nextTodayReading.passages);
                            const nextIsCompleted = nextTodayReading.completed;
                            
                            registration.showNotification('Ermi - Daily Reading Reminder', {
                                body: nextIsCompleted ?
                                    'You\'ve completed today\'s reading! Great job!' :
                                    `Today's reading (Day ${nextTodayReading.day}): ${nextReadingText}`,
                                icon: 'icons/icon-192x192.png',
                                badge: 'icons/icon-72x72.png',
                                vibrate: [200, 100, 200],
                                tag: 'daily-reading',
                                renotify: true
                            });
                        }
                    }, 24 * 60 * 60 * 1000);
                }, timeUntilNotification);
            })
            .catch(error => {
                console.error('Service Worker registration failed:', error);
            });
    }
}

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    // Set total days in progress stats
    document.getElementById('total-days').textContent = '55';
    
    // Load progress from localStorage
    loadProgress();
    
    // Render initial reading list
    renderReadingList();
    
    // Update progress bar
    updateProgressBar();
    
    // Render today's highlight
    renderTodayHighlight();
    
    // Setup calendar
    setupCalendar();
    
    // Setup notifications
    setupNotifications();
    
    // Register service worker for PWA
    if ('serviceWorker' in navigator) {
        window.addEventListener('load', () => {
            navigator.serviceWorker.register('service-worker.js')
                .then(registration => {
                    console.log('PWA Service Worker registered:', registration);
                })
                .catch(error => {
                    console.error('PWA Service Worker registration failed:', error);
                });
        });
    }
    
    // Log the reading plan for verification
    console.log('55-Day Reading Plan Generated:');
    readingPlan.forEach(day => {
        console.log(`Day ${day.day}: ${day.dateString} - ${day.chapterCount} chapters`);
    });
});

// Export for testing (if needed)
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { readingPlan, bibleData };
}