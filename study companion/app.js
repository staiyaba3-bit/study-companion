console.log('[Script] app.js loaded');

console.log('[Script] app.js loaded');

if (document.readyState === 'loading') {
    document.addEventListener("DOMContentLoaded", initApp);
} else {
    initApp();
}

function initApp() {
    console.log("App initialized");
    
    // SPA Initializations
    if (typeof loadWizardData === 'function') loadWizardData();
    const subjectsList = document.getElementById('subjects-list');
    if (subjectsList && typeof loadSubjects === 'function') loadSubjects();
    if (typeof attachChipListeners === 'function') attachChipListeners();
    
    if (typeof persistLatestResult === 'function') persistLatestResult();
    if (typeof updateStreak === 'function') updateStreak();
    if (typeof buildSubjectProgress === 'function') buildSubjectProgress();
    if (typeof buildWeakTopics === 'function') buildWeakTopics();
    if (typeof loadDashboardSchedule === 'function') loadDashboardSchedule();
    if (typeof checkReminders === 'function') checkReminders();

    // Initial load control
    if (localStorage.getItem("setupComplete") === "true") {
        goToStep(4);
    } else {
        goToStep(1);
    }
}

function initGlobalClicks() {
    document.addEventListener("click", (e) => {
        if (e.target.closest("#start-btn")) {
            e.preventDefault();
            goToStep(2);
        }

        if (e.target.closest("#next-step-2")) {
            e.preventDefault();
            // Check if validateStep2 exists and validates, or just move on
            if (typeof validateStep2 !== 'function' || validateStep2()) {
                if (currentSubStep < 3) {
                    currentSubStep++;
                    updateSubStep();
                } else {
                    if (typeof saveWizardData === 'function') saveWizardData();
                    goToStep(3);
                }
            } else {
                alert("Please fill all required fields before proceeding.");
            }
        }

        if (e.target.closest("#finish-setup")) {
            e.preventDefault();
            if (typeof saveSubjects === 'function') saveSubjects();
            localStorage.setItem("setupComplete", "true");
            goToStep(4);
        }
        
        if (e.target.closest("#step2-back")) {
            e.preventDefault();
            goSubStepBack();
        }
        
        if (e.target.closest("#step3-back")) {
            e.preventDefault();
            goBack();
        }

        if (e.target.closest("#tab-step-2")) {
            goToStep(2);
        }
        if (e.target.closest("#tab-step-3")) {
            goToStep(3);
        }
        if (e.target.closest("#edit-plan-dashboard")) {
            goToStep(2);
        }

        // Dynamic Dashboard: Start Session
        if (e.target.closest('.btn-start')) {
            const card = e.target.closest('.session-card');
            if (card) {
                const subjectRaw = card.querySelector('.session-subject').innerText.trim();
                const time = card.querySelector('.session-time').innerText.trim();
                const currentSession = {
                    subject: subjectRaw,
                    unit: 'Unit 1',
                    topic: subjectRaw,
                    time: time,
                    startedAt: Date.now()
                };
                localStorage.setItem('activeSession', JSON.stringify(currentSession));
                localStorage.setItem('currentSession', JSON.stringify(currentSession));
                window.location.href = 'study-session.html';
            }
        }

        // Dynamic Subjects: Add Subject
        if (e.target.closest('#add-subject-btn')) {
            e.preventDefault();
            const sList = document.getElementById('subjects-list');
            if (sList && typeof createSubjectCard === 'function') {
                const newCard = createSubjectCard();
                sList.appendChild(newCard);
                if (typeof attachChipListeners === 'function') attachChipListeners(newCard);
                const contentArea = document.querySelector('.subjects-content');
                if (contentArea) {
                    setTimeout(() => {
                        contentArea.scrollTo({ top: contentArea.scrollHeight, behavior: 'smooth' });
                    }, 50);
                }
            }
        }
        
        // Reminder Popup Buttons
        if (e.target.closest('#start-test-popup')) {
            window.location.href = 'test.html';
        }
        if (e.target.closest('#close-reminder')) {
            const container = document.getElementById('global-notification-container');
            if (container) container.innerHTML = '';
        }
        if (e.target.closest('#snooze-reminder')) {
            const snoozeTime = Date.now() + (5 * 60 * 1000);
            localStorage.setItem('scheduledTestReminder', snoozeTime);
            const container = document.getElementById('global-notification-container');
            if (container) container.innerHTML = '';
        }
    });
}

if (document.readyState === 'loading') {
    document.addEventListener("DOMContentLoaded", initGlobalClicks);
} else {
    initGlobalClicks();
}

// --- SPA STEP CONTROLLER ---
let currentStep = 1;
let currentSubStep = 1;

function goToStep(step) {
    console.log("Switching to step:", step);
    currentStep = step;
    document.querySelectorAll(".screen").forEach(screen => {
        screen.classList.add("hidden");
    });
    
    const target = document.getElementById(`step-${step}`);
    if (target) {
        target.classList.remove("hidden");
    } else {
        console.error("Step not found:", step);
    }
    
    if (step === 2) {
        currentSubStep = 1;
        updateSubStep();
    }
    
    if (step === 4) {
        if (typeof loadWizardData === 'function') loadWizardData();
        if (typeof initDashClock === 'function') initDashClock();
        if (typeof buildSubjectProgress === 'function') buildSubjectProgress();
        if (typeof loadDashboardSchedule === 'function') loadDashboardSchedule();
        if (typeof updateStreak === 'function') updateStreak();
    }
}

function updateSubStep() {
    document.querySelectorAll('.wizard-step').forEach(s => s.style.display = 'none');
    const activeSub = document.getElementById(`sub-step-${currentSubStep}`);
    if (activeSub) activeSub.style.display = 'block';
    
    const progressText = document.getElementById('progress-text');
    if (progressText) progressText.innerText = `Step ${currentSubStep} of 3`;
    
    const nextBtnText = document.getElementById('next-btn-text');
    if (nextBtnText) nextBtnText.innerText = currentSubStep === 3 ? 'Finish Setup' : 'Next';
}

function goSubStepBack() {
    if (currentSubStep > 1) {
        currentSubStep--;
        updateSubStep();
    } else {
        goBack();
    }
}

function goBack() {
    if (currentStep > 1) {
        goToStep(currentStep - 1);
    }
}

window.goBack = goBack;
window.goToStep = goToStep;
window.goSubStepBack = goSubStepBack;

// Step 2 Validation
const validateStep2 = () => {
    let isValid = true;
    const activeSub = document.getElementById(`sub-step-${currentSubStep}`);
    if (!activeSub) return true;

    activeSub.querySelectorAll('.text-input, .time-box').forEach(input => {
        if (!input.value.trim()) {
            isValid = false;
            input.classList.add('error');
        } else {
            input.classList.remove('error');
        }
    });

    return isValid;
};

document.addEventListener('input', (e) => {
    if (e.target.classList.contains('text-input') || e.target.classList.contains('time-box')) {
        if (e.target.value.trim()) {
            e.target.classList.remove('error');
        }
    }
});

// Wizard Data Persistence
const saveWizardData = () => {
    const data = {
        name: document.querySelector('#sub-step-1 .text-input:nth-of-type(1)')?.value || '',
        course: document.querySelector('#sub-step-1 .text-input:nth-of-type(2)')?.value || '',
        collegeStart: document.querySelector('#sub-step-2 .time-box:nth-of-type(1)')?.value || '',
        collegeEnd: document.querySelector('#sub-step-2 .time-box:nth-of-type(2)')?.value || '',
        sleepTime: document.querySelector('#sub-step-2 .input-card.main-card .row:nth-of-type(2) .time-box:nth-of-type(1)')?.value || '',
        wakeTime: document.querySelector('#sub-step-2 .input-card.main-card .row:nth-of-type(2) .time-box:nth-of-type(2)')?.value || '',
        capacity: document.querySelector('#sub-step-3 .input-card:nth-of-type(1) .chip.active')?.innerText || '',
        focusTime: document.querySelector('#sub-step-3 .input-card:nth-of-type(2) .chip.active')?.innerText || ''
    };
    localStorage.setItem('studySetup', JSON.stringify(data));
};

const loadWizardData = () => {
    const saved = localStorage.getItem('studySetup');
    if (saved) {
        const data = JSON.parse(saved);
        const nameInput = document.querySelector('#sub-step-1 .input-group:nth-of-type(1) .text-input');
        const courseInput = document.querySelector('#sub-step-1 .input-group:nth-of-type(2) .text-input');
        if (nameInput) nameInput.value = data.name || '';
        if (courseInput) courseInput.value = data.course || '';

        const collegeInputs = document.querySelectorAll('#sub-step-2 .time-box');
        if (collegeInputs.length >= 4) {
            collegeInputs[0].value = data.collegeStart || '09:00 AM';
            collegeInputs[1].value = data.collegeEnd || '05:00 PM';
            collegeInputs[2].value = data.sleepTime || '11:00 PM';
            collegeInputs[3].value = data.wakeTime || '07:00 AM';
        }

        if (data.capacity) {
            document.querySelectorAll('#sub-step-3 .input-card:nth-of-type(1) .chip').forEach(chip => {
                if (chip.innerText === data.capacity) chip.classList.add('active');
                else chip.classList.remove('active');
            });
        }
        if (data.focusTime) {
            document.querySelectorAll('#sub-step-3 .input-card:nth-of-type(2) .chip').forEach(chip => {
                if (chip.innerText === data.focusTime) chip.classList.add('active');
                else chip.classList.remove('active');
            });
        }
        
        // Update dashboard greeting
        const dashboardGreeting = document.querySelector('.dashboard-header h2');
        if (dashboardGreeting && data.name) {
            dashboardGreeting.innerText = `Good Evening, ${data.name.split(' ')[0]} 👋`;
        }
    }
};





const createSubjectCard = (name = '', time = '1 hr', difficulty = 'Medium') => {
    const newCard = document.createElement('div');
    newCard.className = 'input-card subject-card';
    newCard.innerHTML = `
        <div class="input-group">
            <label>Subject Name</label>
            <input type="text" placeholder="e.g. DSA, Coding, Theory" class="text-input" value="${name}">
        </div>
        <div class="chip-section">
            <label>Time per day</label>
            <div class="chip-group">
                <button class="chip ${time === '30 min' ? 'active' : ''}" type="button">30 min</button>
                <button class="chip ${time === '1 hr' ? 'active' : ''}" type="button">1 hr</button>
                <button class="chip ${time === '1.5 hr' ? 'active' : ''}" type="button">1.5 hr</button>
                <button class="chip ${time === '2 hr' ? 'active' : ''}" type="button">2 hr</button>
            </div>
        </div>
        <div class="chip-section">
            <label>Difficulty</label>
            <div class="chip-group">
                <button class="chip ${difficulty === 'Easy' ? 'active' : ''}" type="button">Easy</button>
                <button class="chip ${difficulty === 'Medium' ? 'active' : ''}" type="button">Medium</button>
                <button class="chip ${difficulty === 'Hard' ? 'active' : ''}" type="button">Hard</button>
            </div>
        </div>
    `;
    return newCard;
};

const saveSubjects = () => {
    try {
        const subjects = [];
        const cards = document.querySelectorAll('.subject-card');
        if (cards.length === 0) return;

        cards.forEach(card => {
            const nameInput = card.querySelector('.text-input');
            const timeChip = card.querySelector('.chip-section:nth-of-type(1) .chip.active');
            const diffChip = card.querySelector('.chip-section:nth-of-type(2) .chip.active');
            
            if (nameInput) {
                const name = nameInput.value;
                const time = timeChip ? timeChip.innerText : '1 hr';
                const difficulty = diffChip ? diffChip.innerText : 'Medium';
                if (name) subjects.push({ name, time, difficulty });
            }
        });
        localStorage.setItem('studySubjects', JSON.stringify(subjects));
    } catch (err) {
        console.error('Error saving subjects:', err);
    }
};

const loadSubjects = () => {
    try {
        const saved = localStorage.getItem('studySubjects');
        const subjectsList = document.getElementById('subjects-list');
        if (saved && subjectsList) {
            subjectsList.innerHTML = '';
            const subjects = JSON.parse(saved);
            if (Array.isArray(subjects)) {
                subjects.forEach(s => {
                    const card = createSubjectCard(s.name, s.time, s.difficulty);
                    subjectsList.appendChild(card);
                    attachChipListeners(card);
                });
            }
        }
    } catch (err) {
        console.error('Error loading subjects:', err);
    }
};

function attachChipListeners(container = document) {
    container.querySelectorAll('.chip').forEach(chip => {
        chip.onclick = function() {
            const group = this.parentElement;
            group.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
            this.classList.add('active');
            
            if (document.querySelector('.wizard-content')) {
                if (typeof validateCurrentStep === 'function') validateCurrentStep();
                if (typeof saveWizardData === 'function') saveWizardData();
            }
            
            saveSubjects(); // Auto-save on change
        };
    });
}







// Dashboard Session Start
const initDashboardButtons = () => {
    document.querySelectorAll('.btn-start').forEach(btn => {
        btn.onclick = (e) => {
            const card = e.target.closest('.session-card');
            const subjectRaw = card.querySelector('.session-subject').innerText.trim();
            const time = card.querySelector('.session-time').innerText.trim();

            // Build a rich currentSession — subject is the full name,
            // unit defaults to Unit 1, topic mirrors the subject name until
            // the user selects a more specific topic.
            const currentSession = {
                subject: subjectRaw,
                unit: 'Unit 1',
                topic: subjectRaw,   // topic === subject name until overridden
                time: time,
                startedAt: Date.now()
            };

            console.log('[Session] Starting session:', currentSession);

            // ── Central Reset: purge ALL stale test/session data ──────────────
            localStorage.removeItem('scheduledTestReminder');
            localStorage.removeItem('testResults');
            localStorage.removeItem('lastExamAnswers');
            localStorage.removeItem('currentTestQuestions');
            // Keep legacy key in sync for backward compat
            localStorage.setItem('activeSession', JSON.stringify(currentSession));
            // Primary authoritative key
            localStorage.setItem('currentSession', JSON.stringify(currentSession));

            window.location.href = 'study-session.html';
        };
    });
};

if (document.querySelector('.dashboard-content')) {
    initDashboardButtons();
}


// Study Session Logic
let timerInterval;
let timeLeft;
let totalTime;
let isPaused = false;

const updateTimerDisplay = () => {
    const hours = Math.floor(timeLeft / 3600);
    const minutes = Math.floor((timeLeft % 3600) / 60);
    const seconds = timeLeft % 60;
    
    const display = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    const countdownEl = document.getElementById('countdown');
    if (countdownEl) countdownEl.innerText = display;

    // Update Progress Ring
    const circle = document.querySelector('.progress-ring__circle');
    if (circle) {
        const radius = 90;
        const circumference = 2 * Math.PI * radius;
        const offset = circumference - (timeLeft / totalTime) * circumference;
        circle.style.strokeDashoffset = offset;
    }



};

const startTimer = (seconds) => {
    totalTime = seconds;
    timeLeft = seconds;
    updateTimerDisplay();

    timerInterval = setInterval(() => {
        if (!isPaused) {
            timeLeft--;
            updateTimerDisplay();
            if (timeLeft <= 0) {
                clearInterval(timerInterval);
                showCompletionModal();
            }
        }
    }, 1000);
};

const showCompletionModal = () => {
    const modal = document.getElementById('completion-modal');
    if (modal) modal.classList.add('active');
};

// Initialize Session Page
if (document.querySelector('.session-mode')) {
    const sessionData = JSON.parse(localStorage.getItem('activeSession')) || { subject: 'Study Session', time: '01:30:00' };
    
    const titleEl = document.querySelector('.session-subject-title');
    if (titleEl) titleEl.innerText = sessionData.subject;

    // Parse time like "6:30 – 8:00 PM" or "01:30:00"
    // For now, let's assume 1.5 hours as default or parse if needed
    startTimer(5400); // 90 minutes

    document.getElementById('pause-btn')?.addEventListener('click', function() {
        isPaused = !isPaused;
        this.querySelector('span').innerText = isPaused ? 'Resume' : 'Pause';
        this.querySelector('svg').innerHTML = isPaused ? '<path d="M8,5.14V19.14L19,12.14L8,5.14Z"/>' : '<path d="M14,19H18V5H14M6,19H10V5H6V19Z"/>';
    });

    document.getElementById('end-session-btn')?.addEventListener('click', showCompletionModal);
    document.getElementById('exit-session')?.addEventListener('click', () => window.location.href = 'dashboard.html');
    
    document.getElementById('test-now-btn')?.addEventListener('click', () => {
        window.location.href = 'test.html';
    });

    const remindBtn = document.getElementById('remind-later-btn');
    const reminderOptions = document.getElementById('reminder-options');
    if (remindBtn && reminderOptions) {
        remindBtn.onclick = () => {
            reminderOptions.classList.toggle('active');
        };

        reminderOptions.querySelectorAll('.time-chip').forEach(chip => {
            chip.onclick = function() {
                const minutes = this.getAttribute('data-time');
                const reminderTime = Date.now() + (parseInt(minutes) * 60 * 1000);
                
                localStorage.setItem('scheduledTestReminder', reminderTime);
                alert(`Reminder set for ${minutes} minutes!`);
                window.location.href = 'dashboard.html';
            };
        });
    }
    
    document.getElementById('skip-btn')?.addEventListener('click', () => {
        window.location.href = 'dashboard.html';
    });
}

// Global Reminder Checker
const checkReminders = () => {
    const scheduledTime = localStorage.getItem('scheduledTestReminder');
    if (scheduledTime && Date.now() >= parseInt(scheduledTime)) {
        localStorage.removeItem('scheduledTestReminder');
        showGlobalReminder();
    }
};

const showGlobalReminder = () => {
    let container = document.getElementById('global-notification-container');
    
    // Dynamically inject container if it doesn't exist on this page
    if (!container) {
        container = document.createElement('div');
        container.id = 'global-notification-container';
        document.body.appendChild(container);
    }

    const sessionData = JSON.parse(localStorage.getItem('activeSession')) || { subject: 'Unit' };
    container.innerHTML = `
        <div class="reminder-popup">
            <div class="close-notif" id="close-reminder">
                <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </div>
            <h4>Time to Recall 🧠</h4>
            <p>Quick test on ${sessionData.subject}</p>
            <button class="btn-primary" id="start-test-popup">
                <span>Start Test</span>
            </button>
            <button class="btn-snooze" id="snooze-reminder">
                Snooze 5 min
            </button>
        </div>
    `;

    document.getElementById('start-test-popup').onclick = () => {
        window.location.href = 'test.html';
    };

    document.getElementById('close-reminder').onclick = () => {
        container.innerHTML = '';
    };

    document.getElementById('snooze-reminder').onclick = () => {
        const snoozeTime = Date.now() + (5 * 60 * 1000);
        localStorage.setItem('scheduledTestReminder', snoozeTime);
        container.innerHTML = '';
        // Subtle feedback instead of harsh alert
        const btnSnooze = document.getElementById('snooze-reminder');
        if (btnSnooze) btnSnooze.innerText = 'Snoozed!';
    };
};

// Check reminders every 3 seconds on ALL pages
setInterval(checkReminders, 3000);
checkReminders(); // Initial check



// ─────────────────────────────────────────────────────────────────────────────
// Test Screen Logic  –  ALL questions generated from currentSession ONLY
// ─────────────────────────────────────────────────────────────────────────────
if (document.querySelector('.exam-mode')) {

    const exitTest = document.getElementById('exit-test');
    if (exitTest) exitTest.onclick = () => window.location.href = 'dashboard.html';

    const submitBtn = document.getElementById('submit-test-btn');
    if (submitBtn) {
        submitBtn.onclick = () => {
            // ── Collect & Score answers ────────────────────────────────────────
            // questions is in scope (set later), we read it via closure after render
            // Use a tiny helper that runs AFTER render so DOM exists
            const doSubmit = () => {
                const sess = JSON.parse(localStorage.getItem('currentSession') || 'null')
                          || JSON.parse(localStorage.getItem('activeSession') || 'null');
                const qs   = JSON.parse(localStorage.getItem('currentTestQuestions') || 'null');

                if (!sess || !qs) {
                    // No session – go to results anyway, it will show the error
                    window.location.href = 'results.html';
                    return;
                }

                // ── MCQ scoring (1 per correct, 0 otherwise) ─────────────────
                let mcqCorrect = 0, mcqWrong = 0, mcqSkipped = 0;
                const mcqDetail = qs.mcqs.map((q, idx) => {
                    const name   = `q${idx + 1}`;
                    const chosen = document.querySelector(`input[name="${name}"]:checked`);
                    const selectedVal = chosen ? parseInt(chosen.value) : null;
                    const correct     = selectedVal === q.ans;
                    const skipped     = selectedVal === null;
                    if (skipped)       mcqSkipped++;
                    else if (correct)  mcqCorrect++;
                    else               mcqWrong++;
                    return { q: q.q, selected: selectedVal, correct: q.ans, scored: skipped ? 0 : (correct ? 1 : 0) };
                });

                // ── Theory scoring (2 pts each: full/half/zero) ──────────────
                // Section B conceptual = 4 Qs, Section C problems = 3 Qs
                const MAX_THEORY  = 2;
                const theoryAreas = [
                    ...document.querySelectorAll('.exam-section:nth-of-type(2) .exam-textarea'),
                    ...document.querySelectorAll('.exam-section:nth-of-type(3) .exam-textarea')
                ];
                let theoryScore = 0, theoryAnswered = 0;
                const theoryDetail = theoryAreas.map((ta, idx) => {
                    const answer = ta.value.trim();
                    const words  = answer ? answer.split(/\s+/).length : 0;
                    let pts = 0;
                    if (words >= 30)      { pts = MAX_THEORY;     theoryAnswered++; }
                    else if (words >= 10) { pts = MAX_THEORY / 2; theoryAnswered++; }
                    else                  { pts = 0; }
                    theoryScore += pts;
                    const qText = idx < qs.conceptual.length
                        ? qs.conceptual[idx]
                        : qs.problems[idx - qs.conceptual.length];
                    return { q: qText, answer, words, pts };
                });

                const totalMcqPts  = mcqCorrect;           // 5 max
                const totalThPts   = theoryScore;           // 14 max (7×2)
                const totalScore   = totalMcqPts + totalThPts;
                const maxScore     = qs.mcqs.length + (theoryAreas.length * MAX_THEORY); // 5+14=19
                const answeredMcqs = qs.mcqs.length - mcqSkipped;

                // ── Debug log ─────────────────────────────────────────────────
                console.log(`[Eval] Subject: ${sess.subject} | Topic: ${sess.topic}`);
                console.log(`[Eval] MCQ answered: ${answeredMcqs}/${qs.mcqs.length} | correct: ${mcqCorrect}`);
                console.log(`[Eval] Theory answered: ${theoryAnswered}/${theoryAreas.length} | pts: ${theoryScore}`);
                console.log(`[Eval] Total: ${totalScore}/${maxScore}`);

                // ── Save results ──────────────────────────────────────────────
                localStorage.setItem('testResults', JSON.stringify({
                    session: sess,
                    mcqCorrect, mcqWrong, mcqSkipped,
                    theoryAnswered, theoryScore,
                    totalScore, maxScore,
                    mcqDetail, theoryDetail,
                    submittedAt: Date.now()
                }));

                window.location.href = 'results.html';
            };

            doSubmit();
        };
    }

    // ── 1. Read currentSession (authoritative) ────────────────────────────────
    const currentSession = JSON.parse(localStorage.getItem('currentSession') || 'null')
                        || JSON.parse(localStorage.getItem('activeSession')  || 'null');

    // ── 2. Validation: block test if session is missing ───────────────────────
    if (!currentSession || !currentSession.subject || !currentSession.topic) {
        console.error('[Test] No active study session found. Blocking test generation.');
        const examContent = document.querySelector('.exam-content');
        if (examContent) {
            examContent.innerHTML = `
                <div class="no-session-error" style="
                    display:flex; flex-direction:column; align-items:center;
                    justify-content:center; height:60vh; gap:16px; text-align:center;
                    padding:24px;">
                    <div style="font-size:3rem;">⚠️</div>
                    <h2 style="color:var(--text-primary, #fff); margin:0;">No Active Study Session Found</h2>
                    <p style="color:var(--text-secondary, rgba(255,255,255,0.6)); margin:0;">
                        Please go back to the dashboard and start a study session first.
                    </p>
                    <button class="btn-primary" onclick="window.location.href='dashboard.html'" style="margin-top:8px;">
                        <span>Go to Dashboard</span>
                    </button>
                </div>`;
        }
        // Kill exam timer – nothing to test
    } else {

        // ── 3. Debug log ──────────────────────────────────────────────────────
        console.log(`[Test] Generating test for: ${currentSession.subject} – ${currentSession.unit}: ${currentSession.topic}`);

        // ── 4. UI Sync: update header to reflect active session ───────────────
        const examTitleEl = document.querySelector('.exam-title');
        if (examTitleEl) {
            examTitleEl.textContent =
                `${currentSession.subject} – ${currentSession.unit}: ${currentSession.topic}`;
        }

        // ── 5. Clear previous stale test data ─────────────────────────────────
        localStorage.removeItem('currentTestQuestions');
        localStorage.removeItem('lastExamAnswers');
        localStorage.removeItem('testResults');

        // ── 6. Generate questions from currentSession ─────────────────────────
        const subject = currentSession.subject;
        const topic   = currentSession.topic;
        const unit    = currentSession.unit;

        const generateQuestions = (subject, topic) => {
            // Normalise for matching
            const key = (subject + ' ' + topic).toLowerCase();

            // Question bank – keyed by subject/topic keywords
            const banks = {
                default: {
                    mcqs: [
                        {
                            q: `Q1. Which of the following best describes the core concept of ${topic}?`,
                            opts: [
                                `A fundamental principle in ${subject}`,
                                `A method used only in advanced ${subject}`,
                                `An unrelated concept from another field`,
                                `A deprecated technique`
                            ], ans: 0
                        },
                        {
                            q: `Q2. What is the primary purpose of studying ${topic}?`,
                            opts: [
                                `To memorise formulas without understanding`,
                                `To understand and apply core principles`,
                                `To pass exams with minimum effort`,
                                `None of the above`
                            ], ans: 1
                        },
                        {
                            q: `Q3. Which statement about ${topic} in ${subject} is CORRECT?`,
                            opts: [
                                `It is always optional in advanced studies`,
                                `It builds the foundation for further topics in ${subject}`,
                                `It has no real-world application`,
                                `It only applies to theoretical problems`
                            ], ans: 1
                        },
                        {
                            q: `Q4. In the context of ${subject}, ${topic} is most closely related to:`,
                            opts: [
                                `Random unconnected concepts`,
                                `Core principles that underpin the subject`,
                                `External disciplines only`,
                                `Historical data with no current relevance`
                            ], ans: 1
                        },
                        {
                            q: `Q5. A student who masters ${topic} in ${subject} would be best equipped to:`,
                            opts: [
                                `Avoid related topics entirely`,
                                `Apply the knowledge to solve real problems`,
                                `Skip all further learning`,
                                `Rely solely on reference materials`
                            ], ans: 1
                        }
                    ],
                    conceptual: [
                        `Q6. Explain the key ideas behind ${topic} in your own words.`,
                        `Q7. How does ${topic} relate to other concepts you have studied in ${subject}?`,
                        `Q8. What are the most common misconceptions students have about ${topic}?`,
                        `Q9. Describe a real-world scenario where knowledge of ${topic} would be essential.`
                    ],
                    problems: [
                        `Q10. Create a step-by-step study approach for mastering ${topic}. Justify each step.`,
                        `Q11. Compare and contrast ${topic} with another concept from ${subject}. Use examples.`,
                        `Q12. If you had to teach ${topic} to a peer, how would you structure your explanation?`
                    ]
                }
            };

            // ── Biology overrides ──────────────────────────────────────────────
            if (key.includes('bio') || key.includes('life cycle') || key.includes('cell') ||
                key.includes('genetics') || key.includes('ecology')) {
                banks.matched = {
                    mcqs: [
                        { q: `Q1. Which stage of the life cycle involves cell division to produce gametes?`,
                          opts: ['Mitosis','Meiosis','Binary fission','Budding'], ans: 1 },
                        { q: `Q2. In ${topic}, which process converts light energy into chemical energy?`,
                          opts: ['Respiration','Fermentation','Photosynthesis','Transpiration'], ans: 2 },
                        { q: `Q3. Which macromolecule carries genetic instructions in living organisms?`,
                          opts: ['Protein','Lipid','Carbohydrate','DNA'], ans: 3 },
                        { q: `Q4. What term describes organisms that produce their own food?`,
                          opts: ['Heterotrophs','Autotrophs','Parasites','Decomposers'], ans: 1 },
                        { q: `Q5. Which organ system is primarily responsible for gas exchange in mammals?`,
                          opts: ['Digestive','Nervous','Respiratory','Circulatory'], ans: 2 }
                    ],
                    conceptual: [
                        `Q6. Explain the stages of the life cycle covered in ${topic}.`,
                        `Q7. How do living organisms maintain homeostasis? Give examples from ${topic}.`,
                        `Q8. Describe the relationship between producers, consumers, and decomposers.`,
                        `Q9. What is the significance of biodiversity in the context of ${topic}?`
                    ],
                    problems: [
                        `Q10. Construct a food web using organisms relevant to ${topic}.`,
                        `Q11. Compare asexual and sexual reproduction — advantages and disadvantages.`,
                        `Q12. Analyse how environmental changes affect the life cycle described in ${topic}.`
                    ]
                };
            }

            // ── Physics overrides ──────────────────────────────────────────────
            if (key.includes('physics') || key.includes('motion') || key.includes('force') ||
                key.includes('wave') || key.includes('optics') || key.includes('thermodynamics')) {
                banks.matched = {
                    mcqs: [
                        { q: `Q1. Newton's second law states that force equals:`,
                          opts: ['mass × velocity','mass × acceleration','mass / acceleration','velocity / time'], ans: 1 },
                        { q: `Q2. In ${topic}, which type of wave does NOT require a medium to travel?`,
                          opts: ['Sound wave','Water wave','Electromagnetic wave','Seismic wave'], ans: 2 },
                        { q: `Q3. What is the SI unit of energy?`,
                          opts: ['Watt','Newton','Joule','Pascal'], ans: 2 },
                        { q: `Q4. Which law of thermodynamics states that energy cannot be created or destroyed?`,
                          opts: ['Zeroth law','First law','Second law','Third law'], ans: 1 },
                        { q: `Q5. The phenomenon where light bends as it passes from one medium to another is called:`,
                          opts: ['Reflection','Diffraction','Refraction','Polarisation'], ans: 2 }
                    ],
                    conceptual: [
                        `Q6. Explain the concept of inertia and its relevance to ${topic}.`,
                        `Q7. How does friction affect motion? Provide examples from ${topic}.`,
                        `Q8. Describe the difference between potential and kinetic energy.`,
                        `Q9. What is the significance of the speed of light in modern physics?`
                    ],
                    problems: [
                        `Q10. A ball is thrown upward with initial velocity 20 m/s. Calculate time to reach max height. (g = 10 m/s²)`,
                        `Q11. Explain how a prism separates white light into a spectrum. Relate to ${topic}.`,
                        `Q12. Derive the relationship between pressure, volume, and temperature for an ideal gas.`
                    ]
                };
            }

            // ── Chemistry overrides ────────────────────────────────────────────
            if (key.includes('chem') || key.includes('periodic') || key.includes('bond') ||
                key.includes('reaction') || key.includes('organic') || key.includes('acid')) {
                banks.matched = {
                    mcqs: [
                        { q: `Q1. Which type of chemical bond involves the sharing of electron pairs?`,
                          opts: ['Ionic bond','Covalent bond','Metallic bond','Hydrogen bond'], ans: 1 },
                        { q: `Q2. In ${topic}, what is the atomic number of Carbon?`,
                          opts: ['4','6','8','12'], ans: 1 },
                        { q: `Q3. Which gas is produced when an acid reacts with a carbonate?`,
                          opts: ['Oxygen','Hydrogen','Carbon dioxide','Nitrogen'], ans: 2 },
                        { q: `Q4. What does pH measure?`,
                          opts: ['Pressure','Temperature','Acidity/Basicity','Concentration of O₂'], ans: 2 },
                        { q: `Q5. Which element has the highest electronegativity?`,
                          opts: ['Oxygen','Chlorine','Nitrogen','Fluorine'], ans: 3 }
                    ],
                    conceptual: [
                        `Q6. Explain the difference between ionic and covalent bonding with examples from ${topic}.`,
                        `Q7. How does the periodic table help predict chemical properties?`,
                        `Q8. Describe Le Chatelier's principle and its application to equilibrium.`,
                        `Q9. What distinguishes an acid from a base? Give examples relevant to ${topic}.`
                    ],
                    problems: [
                        `Q10. Balance the following equation and identify the type of reaction: Fe + O₂ → Fe₂O₃.`,
                        `Q11. Calculate the molar mass of H₂SO₄ and explain its industrial significance.`,
                        `Q12. Describe an experiment to test the pH of common household substances.`
                    ]
                };
            }

            // ── Math / DSA overrides ───────────────────────────────────────────
            if (key.includes('math') || key.includes('calculus') || key.includes('algebra') ||
                key.includes('dsa') || key.includes('array') || key.includes('data structure') ||
                key.includes('algorithm')) {
                banks.matched = {
                    mcqs: [
                        { q: `Q1. In a 2D array arr[m][n], what is the address of arr[i][j] using Row Major Order (base B, size S)?`,
                          opts: ['B + (i*n + j)*S','B + (j*m + i)*S','B + (i+j)*S','B + (i*m + j)*S'], ans: 0 },
                        { q: `Q2. Which operation on a sorted array of size N has O(log N) complexity?`,
                          opts: ['Insertion at beginning','Linear Search','Binary Search','Deleting last element'], ans: 2 },
                        { q: `Q3. What is the time complexity to access the Kth element in an array?`,
                          opts: ['O(1)','O(K)','O(N)','O(log N)'], ans: 0 },
                        { q: `Q4. A Sparse Array is one where:`,
                          opts: ['All elements are zero','Most elements are non-zero','Most elements are zero','Elements are in random memory'], ans: 2 },
                        { q: `Q5. Bubble Sort's worst-case number of swaps for N elements is:`,
                          opts: ['N-1','N*(N-1)/2','N','log N'], ans: 1 }
                    ],
                    conceptual: [
                        `Q6. Explain why array indexing starts from 0 in most programming languages.`,
                        `Q7. What are the limitations of static arrays compared to dynamic arrays?`,
                        `Q8. Describe the Sliding Window technique used with arrays.`,
                        `Q9. How does memory fragmentation affect array allocation?`
                    ],
                    problems: [
                        `Q10. Given an array where every element appears twice except one, find the unique element in O(N) time and O(1) space.`,
                        `Q11. Design an algorithm to rotate an array of size N to the right by K steps. Efficiency matters.`,
                        `Q12. Given stock prices array, find the maximum profit from a single buy-sell transaction.`
                    ]
                };
            }

            return banks.matched || banks.default;
        };

        const questions = generateQuestions(subject, topic);

        // ── 7. Render questions into the DOM ──────────────────────────────────
        const renderTestContent = (questions, subject, topic, unit) => {
            const examContent = document.querySelector('.exam-content');
            if (!examContent) return;

            // Build MCQ HTML
            let mcqHTML = '';
            questions.mcqs.forEach((q, idx) => {
                const radioName = `q${idx + 1}`;
                const optLetters = ['A','B','C','D'];
                const optsHTML = q.opts.map((opt, i) => `
                    <label class="option-item">
                        <input type="radio" name="${radioName}" value="${i}">
                        <span class="radio-mark"></span>
                        <span class="option-label">${optLetters[i]}. ${opt}</span>
                    </label>`).join('');
                mcqHTML += `
                    <div class="question-item">
                        <p class="question-text">${q.q}</p>
                        <div class="option-list">${optsHTML}</div>
                    </div>`;
            });

            // Build Conceptual HTML
            let conceptHTML = '';
            questions.conceptual.forEach(q => {
                conceptHTML += `
                    <div class="question-item">
                        <p class="question-text">${q}</p>
                        <textarea class="exam-textarea" placeholder="Type your answer here..." rows="3"></textarea>
                    </div>`;
            });

            // Build Problem Solving HTML
            let problemHTML = '';
            questions.problems.forEach(q => {
                problemHTML += `
                    <div class="question-item">
                        <p class="question-text">${q}</p>
                        <textarea class="exam-textarea long" placeholder="Explain your approach..." rows="6"></textarea>
                    </div>`;
            });

            examContent.innerHTML = `
                <div class="instruction-card">
                    <div class="card-icon">
                        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    </div>
                    <p>Total Questions: 12 &nbsp;|&nbsp; Section A: MCQs &nbsp;|&nbsp; Section B: Conceptual &nbsp;|&nbsp; Section C: Problem Solving</p>
                </div>

                <section class="exam-section">
                    <h3 class="section-heading">SECTION A: MCQs (5 Questions)</h3>
                    <div class="question-paper-block">${mcqHTML}</div>
                </section>

                <section class="exam-section">
                    <h3 class="section-heading">SECTION B: CONCEPTUAL (4 Questions)</h3>
                    <div class="question-paper-block">${conceptHTML}</div>
                </section>

                <section class="exam-section">
                    <h3 class="section-heading">SECTION C: PROBLEM SOLVING (3 Questions)</h3>
                    <div class="question-paper-block">${problemHTML}</div>
                </section>

                <div class="exam-footer-spacer"></div>`;
        };

        renderTestContent(questions, subject, topic, unit);

        // ── Save questions for scoring on submit ──────────────────────────────
        localStorage.setItem('currentTestQuestions', JSON.stringify(questions));

        // ── 8. Exam Timer Logic (30:00) ────────────────────────────────────────
        let examTimeLeft = 1799;
        const examTimerEl = document.getElementById('exam-timer');
        const examInterval = setInterval(() => {
            const mins = Math.floor(examTimeLeft / 60);
            const secs = examTimeLeft % 60;
            if (examTimerEl) examTimerEl.innerText = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
            examTimeLeft--;
            if (examTimeLeft < 0) {
                clearInterval(examInterval);
                alert('Time Up! Your test is being submitted.');
                if (submitBtn) submitBtn.click();
            }
        }, 1000);
    } // end else (session valid)
}

// ─────────────────────────────────────────────────────────────────────────────
// Dashboard – Full Enhanced Loader
// ─────────────────────────────────────────────────────────────────────────────

// ── Live clock ────────────────────────────────────────────────────────────────
const initDashClock = () => {
    const el = document.getElementById('dash-clock');
    if (!el) return;
    const tick = () => {
        const now = new Date();
        let h = now.getHours(), m = now.getMinutes();
        const ampm = h >= 12 ? 'PM' : 'AM';
        h = h % 12 || 12;
        el.textContent = `${h}:${String(m).padStart(2,'0')} ${ampm}`;
    };
    tick(); setInterval(tick, 30000);
};

// ── Study Streak ──────────────────────────────────────────────────────────────
const updateStreak = () => {
    const today = new Date().toDateString();
    const raw   = JSON.parse(localStorage.getItem('studyStreak') || '{"count":0,"lastDate":""}');
    const last  = raw.lastDate;

    let streak = raw.count;
    if (last === today) {
        // already counted today – no change
    } else {
        const yesterday = new Date(Date.now() - 86400000).toDateString();
        streak = (last === yesterday) ? streak + 1 : 1;
        localStorage.setItem('studyStreak', JSON.stringify({ count: streak, lastDate: today }));
    }

    const el = document.getElementById('streak-count');
    if (el) el.textContent = streak;
};

// ── Subject Progress from testResults history ─────────────────────────────────
const buildSubjectProgress = () => {
    const container = document.getElementById('subject-progress-list');
    if (!container) return;

    // Accumulate all past results keyed by subject
    const history = JSON.parse(localStorage.getItem('testResultsHistory') || '[]');
    // Also include the latest result if not yet in history
    const latest  = JSON.parse(localStorage.getItem('testResults') || 'null');
    if (latest) {
        const alreadyIn = history.some(r => r.submittedAt === latest.submittedAt);
        if (!alreadyIn) history.push(latest);
    }

    if (history.length === 0) {
        container.innerHTML = '<p class="dash-empty-msg">Complete a test to see progress.</p>';
        return;
    }

    // Group by subject → avg %
    const bySubject = {};
    history.forEach(r => {
        if (!r || !r.session) return;
        const subj = r.session.subject || 'Unknown';
        const pct  = r.maxScore > 0 ? Math.round((r.totalScore / r.maxScore) * 100) : 0;
        if (!bySubject[subj]) bySubject[subj] = { total: 0, count: 0 };
        bySubject[subj].total += pct;
        bySubject[subj].count++;
    });

    const entries = Object.entries(bySubject);
    if (entries.length === 0) {
        container.innerHTML = '<p class="dash-empty-msg">Complete a test to see progress.</p>';
        return;
    }

    container.innerHTML = entries.map(([subj, data]) => {
        const avg = Math.round(data.total / data.count);
        const color = avg >= 70 ? '#10B981' : avg >= 50 ? '#F59E0B' : '#EF4444';
        return `
        <div class="subj-progress-row">
            <div class="subj-progress-label">
                <span>${subj}</span>
                <span style="color:${color};font-weight:700;">${avg}%</span>
            </div>
            <div class="subj-progress-track">
                <div class="subj-progress-fill" style="width:${avg}%;background:${color};"></div>
            </div>
        </div>`;
    }).join('');
};

// ── Weak Topics ───────────────────────────────────────────────────────────────
const buildWeakTopics = () => {
    const container = document.getElementById('weak-topics-list');
    if (!container) return;

    const history = JSON.parse(localStorage.getItem('testResultsHistory') || '[]');
    const latest  = JSON.parse(localStorage.getItem('testResults') || 'null');
    if (latest) {
        const alreadyIn = history.some(r => r.submittedAt === latest.submittedAt);
        if (!alreadyIn) history.push(latest);
    }

    // Topics where score < 60%
    const weak = [];
    history.forEach(r => {
        if (!r || !r.session) return;
        const pct = r.maxScore > 0 ? Math.round((r.totalScore / r.maxScore) * 100) : 0;
        if (pct < 60) {
            const label = r.session.topic || r.session.subject || 'Unknown';
            if (!weak.includes(label)) weak.push(label);
        }
    });

    if (weak.length === 0) {
        container.innerHTML = '<p class="dash-empty-msg">No weak topics detected yet. 🎉</p>';
        return;
    }

    container.innerHTML = weak.slice(0, 4).map(t => `
        <div class="weak-topic-chip">
            <span class="weak-icon">📖</span>
            <span>Revise: ${t}</span>
        </div>`).join('');
};

// ── Today's Schedule ──────────────────────────────────────────────────────────
const loadDashboardSchedule = () => {
    const sessionsList  = document.getElementById('sessions-list-dynamic')
                       || document.querySelector('.sessions-list');
    const pendingCountEl = document.getElementById('pending-count');
    const completedCountEl = document.getElementById('completed-count');
    const progressFill  = document.getElementById('dash-progress-fill');
    const progressLabel = document.getElementById('dash-progress-label');

    if (!sessionsList) return;

    try {
        const savedSubjects = JSON.parse(localStorage.getItem('studySubjects')) || [];

        sessionsList.innerHTML = '';

        if (savedSubjects.length === 0) {
            sessionsList.innerHTML = `
                <div class="empty-state" style="text-align:center;padding:24px;opacity:0.5;">
                    <p>No subjects added yet. <a href="setup.html" style="color:var(--accent-purple);">Set up your plan →</a></p>
                </div>`;
            if (pendingCountEl)   pendingCountEl.textContent   = '0';
            if (completedCountEl) completedCountEl.textContent = '0';
            return;
        }

        savedSubjects.forEach(subject => {
            const card = document.createElement('div');
            card.className = 'session-card';
            card.innerHTML = `
                <div class="session-info">
                    <span class="session-time">${subject.time}</span>
                    <span class="session-subject">${subject.name}</span>
                </div>
                <button class="btn-start">Start</button>`;
            sessionsList.appendChild(card);
        });

        const total     = savedSubjects.length;
        const completed = 0; // Future: track per-session completion
        const pct       = total > 0 ? Math.round((completed / total) * 100) : 0;

        if (pendingCountEl)   pendingCountEl.textContent   = total - completed;
        if (completedCountEl) completedCountEl.textContent = completed;
        if (progressFill)  progressFill.style.width  = pct + '%';
        if (progressLabel) progressLabel.textContent  = `${pct}% complete today`;

        initDashboardButtons();

    } catch (err) {
        console.error('Error loading dashboard schedule:', err);
    }
};

// ── Save testResults into history on arrival from test ────────────────────────
const persistLatestResult = () => {
    const latest = JSON.parse(localStorage.getItem('testResults') || 'null');
    if (!latest) return;
    const history = JSON.parse(localStorage.getItem('testResultsHistory') || '[]');
    const alreadyIn = history.some(r => r.submittedAt === latest.submittedAt);
    if (!alreadyIn) {
        history.push(latest);
        // keep last 20 results
        if (history.length > 20) history.shift();
        localStorage.setItem('testResultsHistory', JSON.stringify(history));
    }
};

// ── Initial Load Handler ──────────────────────────────────────────────────────












// ─────────────────────────────────────────────────────────────────────────────
// Results Screen Logic  –  100% dynamic, driven by testResults + currentSession
// ─────────────────────────────────────────────────────────────────────────────
if (document.querySelector('.result-mode')) {

    // Live clock
    const clockEl = document.getElementById('result-clock');
    if (clockEl) {
        const tick = () => {
            const now = new Date();
            let h = now.getHours(), m = now.getMinutes();
            const ampm = h >= 12 ? 'PM' : 'AM';
            h = h % 12 || 12;
            clockEl.textContent = `${h}:${String(m).padStart(2,'0')} ${ampm}`;
        };
        tick(); setInterval(tick, 30000);
    }

    const resultMain     = document.getElementById('result-main');
    const resultSubtitle = document.getElementById('result-subtitle');

    // ── 1. Load data ──────────────────────────────────────────────────────────
    const results = JSON.parse(localStorage.getItem('testResults') || 'null');
    const sess    = JSON.parse(localStorage.getItem('currentSession') || 'null')
                 || JSON.parse(localStorage.getItem('activeSession')  || 'null');

    // ── 2. Debug log ──────────────────────────────────────────────────────────
    console.log('[Results] Session:', sess);
    console.log('[Results] testResults:', results);
    if (results) {
        console.log(`[Results] Subject: ${results.session?.subject} | Topic: ${results.session?.topic}`);
        console.log(`[Results] MCQ answered: ${results.mcqCorrect + results.mcqWrong}/${results.mcqCorrect + results.mcqWrong + results.mcqSkipped}`);
        console.log(`[Results] Score: ${results.totalScore}/${results.maxScore}`);
    }

    // ── 3. Validation ─────────────────────────────────────────────────────────
    if (!results || !sess) {
        if (resultSubtitle) resultSubtitle.textContent = 'No results found';
        if (resultMain) resultMain.innerHTML = `
            <div style="display:flex;flex-direction:column;align-items:center;
                justify-content:center;height:60vh;gap:16px;text-align:center;padding:24px;">
                <div style="font-size:3rem;">⚠️</div>
                <h2 style="color:var(--text-primary,#fff);margin:0;">No Valid Answers Submitted</h2>
                <p style="color:var(--text-secondary,rgba(255,255,255,0.6));margin:0;">
                    Please complete a study session and submit the test first.
                </p>
                <button class="btn-primary" onclick="window.location.href='dashboard.html'" style="margin-top:8px;">
                    <span>Go to Dashboard</span>
                </button>
            </div>`;
    } else {

    // ── 4. Pull values ────────────────────────────────────────────────────────
    const topic       = results.session.topic   || sess.topic   || 'this topic';
    const subject     = results.session.subject || sess.subject || 'this subject';
    const unit        = results.session.unit    || sess.unit    || 'Unit 1';

    const { totalScore, maxScore, mcqCorrect, mcqWrong, mcqSkipped,
            theoryAnswered, theoryScore, mcqDetail = [], theoryDetail = [] } = results;

    const pct          = maxScore > 0 ? Math.round((totalScore / maxScore) * 100) : 0;
    const totalAnswered = mcqCorrect + mcqWrong + (theoryAnswered || 0);

    // ── 5. Performance label ──────────────────────────────────────────────────
    let perfLabel = '', perfClass = '';
    if (totalScore === 0 && totalAnswered === 0) {
        perfLabel = 'No Answers Submitted'; perfClass = 'skipped';
    } else if (pct >= 80) {
        perfLabel = 'Excellent Work! 🎉'; perfClass = 'excellent';
    } else if (pct >= 60) {
        perfLabel = 'Good Performance! 👍'; perfClass = 'good';
    } else if (pct >= 40) {
        perfLabel = 'Keep Practising 📖'; perfClass = 'average';
    } else {
        perfLabel = 'Needs Improvement 💪'; perfClass = 'poor';
    }

    // ── 6. Topic-specific feedback from wrong/skipped answers ────────────────
    const insights = [];

    // Strength: MCQs correct
    if (mcqCorrect > 0) {
        insights.push({ icon: '✅', cls: 'strong',
            title: `Strong MCQ performance in ${topic}`,
            body: `You answered ${mcqCorrect} out of ${mcqCorrect + mcqWrong + mcqSkipped} MCQs correctly in ${subject}.` });
    }

    // Weakness: wrong MCQs
    if (mcqWrong > 0) {
        const wrongQs = mcqDetail.filter(d => d.scored === 0 && d.selected !== null);
        const sample  = wrongQs.slice(0, 2).map(d => d.q.replace(/^Q\d+\.\s*/,'')).join('; ');
        insights.push({ icon: '⚠️', cls: 'improve',
            title: `Revisit key MCQ concepts in ${topic}`,
            body: `${mcqWrong} MCQ(s) were answered incorrectly. Focus area: ${sample || topic}.` });
    }

    // Skipped MCQs
    if (mcqSkipped > 0) {
        insights.push({ icon: '📌', cls: 'revise',
            title: `Unanswered questions in ${topic}`,
            body: `${mcqSkipped} MCQ(s) were left blank. Review all core concepts of ${subject} – ${topic}.` });
    }

    // Theory feedback
    if (theoryAnswered > 0) {
        const avgPts = theoryScore / theoryDetail.length;
        if (avgPts >= 1.5) {
            insights.push({ icon: '✅', cls: 'strong',
                title: `Well-articulated theory answers on ${topic}`,
                body: `Your written answers showed strong understanding of ${subject} concepts.` });
        } else {
            insights.push({ icon: '⚠️', cls: 'improve',
                title: `Expand your theory answers on ${topic}`,
                body: `Some written responses were brief. Aim for at least 3–5 sentences per answer in ${subject}.` });
        }
    }

    // No answers at all
    const emptyTheory = theoryDetail.filter(t => t.words === 0).length;
    if (emptyTheory > 0) {
        insights.push({ icon: '📚', cls: 'revise',
            title: `Missed theory questions on ${topic}`,
            body: `${emptyTheory} theory question(s) were left blank. Re-study these ${subject} concepts before your next test.` });
    }

    // Default if nothing to say
    if (insights.length === 0) {
        insights.push({ icon: '📚', cls: 'revise',
            title: `Review ${topic} in ${subject}`,
            body: `Complete a full study session on ${topic} and retake this test for a meaningful score.` });
    }

    // ── 7. Recommendation ────────────────────────────────────────────────────
    let recText = '';
    if (pct >= 80)       recText = `Outstanding! Keep revising ${topic} to maintain your edge.`;
    else if (pct >= 60)  recText = `Good work! Focus on the weak areas in ${topic} for your next session.`;
    else if (pct >= 40)  recText = `Revisit the missed concepts in ${subject} – ${topic} and retake the test.`;
    else                 recText = `Dedicate extra study time to ${topic} in ${subject} before attempting again.`;

    // ── 8. Build insights HTML ────────────────────────────────────────────────
    const insightsHTML = insights.map(i => `
        <div class="insight-item ${i.cls}">
            <div class="insight-icon">${i.icon}</div>
            <div class="insight-text">
                <strong>${i.title}</strong>
                <p>${i.body}</p>
            </div>
        </div>`).join('');

    // ── 9. Update subtitle ────────────────────────────────────────────────────
    if (resultSubtitle) resultSubtitle.textContent = `${subject} – ${unit}: ${topic}`;

    // ── 10. Render full results ───────────────────────────────────────────────
    resultMain.innerHTML = `
        <!-- SCORE SECTION -->
        <section class="score-card-main">
            <div class="score-circle-outer">
                <div class="score-value">${totalScore} / ${maxScore}</div>
            </div>
            <div class="performance-label ${perfClass}">${perfLabel}</div>
            <div class="mini-progress-bar">
                <div class="progress-fill" style="width:${pct}%;"></div>
            </div>
        </section>

        <!-- BREAKDOWN SECTION -->
        <section class="result-section">
            <h3 class="result-heading">PERFORMANCE BREAKDOWN</h3>
            <div class="stats-grid">
                <div class="stat-item">
                    <span class="stat-num correct">${mcqCorrect}</span>
                    <span class="stat-label">MCQ Correct</span>
                </div>
                <div class="stat-item">
                    <span class="stat-num incorrect">${mcqWrong}</span>
                    <span class="stat-label">MCQ Wrong</span>
                </div>
                <div class="stat-item">
                    <span class="stat-num skipped">${mcqSkipped}</span>
                    <span class="stat-label">MCQ Skipped</span>
                </div>
                <div class="stat-item">
                    <span class="stat-num correct">${theoryAnswered}</span>
                    <span class="stat-label">Theory Answered</span>
                </div>
                <div class="stat-item">
                    <span class="stat-num" style="color:var(--accent-purple,#a855f7)">${theoryScore.toFixed(1)}</span>
                    <span class="stat-label">Theory Score</span>
                </div>
                <div class="stat-item">
                    <span class="stat-num" style="color:var(--accent-blue,#3b82f6)">${pct}%</span>
                    <span class="stat-label">Overall %</span>
                </div>
            </div>
        </section>

        <!-- TOPIC INSIGHTS -->
        <section class="result-section">
            <h3 class="result-heading">TOPIC INSIGHTS – ${topic.toUpperCase()}</h3>
            <div class="insight-list">${insightsHTML}</div>
        </section>

        <!-- RECOMMENDATION -->
        <section class="recommendation-card">
            <div class="rec-icon">💡</div>
            <div class="rec-content">
                <h4>Suggested Action:</h4>
                <p>${recText}</p>
                <button class="btn-revision" id="start-revision">
                    <span>Start Quick Revision</span>
                </button>
            </div>
        </section>

        <div class="action-footer">
            <button class="btn-primary" id="back-dashboard">
                <span>Back to Dashboard</span>
            </button>
            <button class="btn-secondary" id="retake-test">
                <span>Retake Test</span>
            </button>
        </div>`;

    // ── 11. Wire action buttons ───────────────────────────────────────────────
    document.getElementById('back-dashboard')?.addEventListener('click', () => {
        window.location.href = 'dashboard.html';
    });
    document.getElementById('retake-test')?.addEventListener('click', () => {
        // Clear previous answers/results so a fresh test is generated
        localStorage.removeItem('testResults');
        localStorage.removeItem('lastExamAnswers');
        window.location.href = 'test.html';
    });
    document.getElementById('start-revision')?.addEventListener('click', () => {
        window.location.href = 'dashboard.html';
    });
    } // end else (results valid)
}


window.addEventListener('keydown', (e) => {
    if (e.altKey && e.key === 'd') {
        document.body.classList.toggle('debug-mode');
    }
});

// Initial Data Load


// Fix: "Start Quick Revision" on results page → go to revision.html
document.getElementById('start-revision')?.addEventListener('click', () => {
    window.location.href = 'revision.html';
});


// ─────────────────────────────────────────────────────────────────────────────
// QUICK REVISION MODE
// ─────────────────────────────────────────────────────────────────────────────
if (document.querySelector('.revision-mode')) {

    // ── Live clock ────────────────────────────────────────────────────────────
    const revClock = document.getElementById('rev-clock');
    if (revClock) {
        const tick = () => {
            const now = new Date();
            let h = now.getHours(), m = now.getMinutes();
            const ampm = h >= 12 ? 'PM' : 'AM';
            h = h % 12 || 12;
            revClock.textContent = `${h}:${String(m).padStart(2,'0')} ${ampm}`;
        };
        tick(); setInterval(tick, 30000);
    }

    // ── DOM refs ──────────────────────────────────────────────────────────────
    const revSubjectIn  = document.getElementById('rev-subject');
    const revTopicIn    = document.getElementById('rev-topic');
    const revGenBtn     = document.getElementById('rev-generate-btn');
    const revFormWrap   = document.getElementById('rev-form-wrap');
    const revOutput     = document.getElementById('rev-output');
    const revResetBtn   = document.getElementById('rev-reset-btn');
    const revBackBtn    = document.getElementById('rev-back');
    const revChipsWrap  = document.getElementById('rev-quickpick');
    const revChipsEl    = document.getElementById('rev-chips');

    // ── Quick-pick chips from saved subjects ──────────────────────────────────
    const savedSubjs = JSON.parse(localStorage.getItem('studySubjects') || '[]');
    if (savedSubjs.length > 0 && revChipsEl && revChipsWrap) {
        revChipsWrap.style.display = 'block';
        savedSubjs.slice(0, 5).forEach(s => {
            const chip = document.createElement('button');
            chip.className = 'rev-chip';
            chip.textContent = s.name;
            chip.onclick = () => {
                if (revSubjectIn) revSubjectIn.value = s.name;
                if (revTopicIn) revTopicIn.focus();
                validateRevForm();
            };
            revChipsEl.appendChild(chip);
        });
    }

    // ── Validate inputs → enable button ──────────────────────────────────────
    const validateRevForm = () => {
        if (!revSubjectIn || !revTopicIn || !revGenBtn) return;
        const ok = revSubjectIn.value.trim().length > 1 && revTopicIn.value.trim().length > 1;
        revGenBtn.disabled = !ok;
    };
    revSubjectIn?.addEventListener('input', validateRevForm);
    revTopicIn?.addEventListener('input', validateRevForm);
    revTopicIn?.addEventListener('keydown', e => {
        if (e.key === 'Enter' && revGenBtn && !revGenBtn.disabled) revGenBtn.click();
    });

    // ── Navigation ────────────────────────────────────────────────────────────
    revBackBtn?.addEventListener('click', () => window.location.href = 'dashboard.html');
    revResetBtn?.addEventListener('click', () => {
        revOutput.style.display = 'none';
        revFormWrap.style.display = 'block';
        revSubjectIn.value = '';
        revTopicIn.value   = '';
        revGenBtn.disabled = true;
    });

    // ── Content Bank ──────────────────────────────────────────────────────────
    // keyed by lowercase keywords; fallback used when no keyword matches
    const revisionBank = {
        // ── BIOLOGY ──────────────────────────────────────────────────────────
        'life cycle': {
            concepts: [
                'Life cycle = stages from birth → growth → reproduction → death.',
                'Metamorphosis: Complete (egg→larva→pupa→adult) vs Incomplete (egg→nymph→adult).',
                'Photosynthesis powers plant growth stages.',
                'Germination requires water, warmth, and oxygen.',
                'Pollination and fertilisation are key to plant reproduction.',
                'Animals reproduce sexually or asexually across their life cycle.',
                'Environmental factors (season, food) control cycle timing.'
            ],
            questions: [
                'Explain the four stages of complete metamorphosis with examples.',
                'What is the difference between sexual and asexual reproduction?',
                'Describe the life cycle of a flowering plant from seed to seed.',
                'How does the frog life cycle illustrate incomplete metamorphosis?',
                'Why is germination considered the start of a plant\'s life cycle?'
            ],
            summary: 'A life cycle describes the sequence of developmental stages an organism passes through from birth (or germination) to reproduction and death. Animals may undergo complete metamorphosis (butterfly) or incomplete metamorphosis (grasshopper), while plants progress from seed to seedling, mature plant, and back to seed through pollination and fertilisation. Environmental triggers such as temperature, light, and nutrient availability regulate the timing of each stage.'
        },
        'cell': {
            concepts: [
                'Cell = basic structural and functional unit of life.',
                'Prokaryotes: no membrane-bound nucleus (bacteria, archaea).',
                'Eukaryotes: nucleus + organelles (plants, animals, fungi).',
                'Mitochondria = powerhouse; produces ATP via cellular respiration.',
                'Chloroplasts found only in plant cells; site of photosynthesis.',
                'Cell membrane controls entry and exit of substances.',
                'Cell wall provides rigidity in plants, fungi, and bacteria.'
            ],
            questions: [
                'Compare and contrast prokaryotic and eukaryotic cells.',
                'What is the role of the mitochondria in cellular function?',
                'How does osmosis differ from diffusion across a cell membrane?',
                'Why do plant cells have both a cell membrane and a cell wall?',
                'Describe three organelles and their specific functions.'
            ],
            summary: 'The cell is the smallest unit capable of independent life. Prokaryotic cells (bacteria) lack a nucleus, whereas eukaryotic cells (plants, animals) contain a nucleus housing DNA. Key organelles include mitochondria (energy production), ribosomes (protein synthesis), and in plants, chloroplasts (photosynthesis). The selectively permeable membrane regulates transport of molecules in and out of the cell, maintaining homeostasis.'
        },
        'photosynthesis': {
            concepts: [
                'Equation: 6CO₂ + 6H₂O + light → C₆H₁₂O₆ + 6O₂.',
                'Occurs in chloroplasts (green pigment = chlorophyll).',
                'Light-dependent reactions: split water, release O₂, produce ATP/NADPH.',
                'Light-independent (Calvin Cycle): fixes CO₂ into glucose.',
                'Limiting factors: light intensity, CO₂ concentration, temperature.',
                'C3, C4, and CAM plants differ in how they fix carbon.',
                'Photosynthesis is the base of almost all food chains on Earth.'
            ],
            questions: [
                'Write and explain the overall equation for photosynthesis.',
                'Where in the chloroplast does each stage of photosynthesis occur?',
                'How does light intensity affect the rate of photosynthesis?',
                'What is the role of chlorophyll in capturing light energy?',
                'Distinguish between the light-dependent and light-independent reactions.'
            ],
            summary: 'Photosynthesis converts light energy into chemical energy stored as glucose. It occurs in two linked stages inside chloroplasts: the light-dependent reactions (thylakoids) produce ATP and NADPH while releasing oxygen from water; the Calvin Cycle (stroma) uses this energy to fix CO₂ into glucose. Factors such as light intensity, CO₂ concentration, and temperature can limit the overall rate of the process.'
        },
        // ── CHEMISTRY ────────────────────────────────────────────────────────
        'acid': {
            concepts: [
                'Acids donate H⁺ ions; bases accept H⁺ ions (Brønsted–Lowry).',
                'pH scale: 0–6 acidic, 7 neutral, 8–14 alkaline.',
                'Strong acids fully dissociate (HCl, H₂SO₄, HNO₃).',
                'Weak acids partially dissociate (CH₃COOH, H₂CO₃).',
                'Neutralisation: acid + base → salt + water.',
                'Indicators (litmus, phenolphthalein) show pH changes.',
                'Buffer solutions resist pH change on addition of acid/base.'
            ],
            questions: [
                'What is the difference between a strong acid and a weak acid?',
                'Write the neutralisation reaction between HCl and NaOH.',
                'How does the pH scale measure acidity and alkalinity?',
                'Give three everyday examples of acids and bases.',
                'Explain how a buffer solution maintains pH.'
            ],
            summary: 'Acids are proton donors with pH < 7; bases are proton acceptors with pH > 7. Strong acids (HCl, H₂SO₄) fully dissociate in water while weak acids (acetic acid) only partially dissociate. Neutralisation reactions between acids and bases produce a salt and water. The pH scale (0–14) quantifies acidity, and indicators change colour to show pH. Buffers resist sudden pH changes, which is critical in biological systems like blood.'
        },
        'periodic table': {
            concepts: [
                'Elements arranged by increasing atomic number.',
                'Periods = horizontal rows; groups = vertical columns.',
                'Group 1 = alkali metals; Group 17 = halogens; Group 18 = noble gases.',
                'Metallic character increases down and left; electronegativity increases up and right.',
                'Valence electrons determine chemical reactivity.',
                'Transition metals occupy Groups 3–12; variable oxidation states.',
                'Atomic radius decreases across a period, increases down a group.'
            ],
            questions: [
                'Why are elements arranged by atomic number, not mass?',
                'How do properties change across Period 3?',
                'What makes noble gases chemically inert?',
                'Describe the trend in ionisation energy across a period.',
                'Compare the reactivity of Group 1 metals down the group.'
            ],
            summary: 'The periodic table organises all known elements by increasing atomic number into periods (rows) and groups (columns). Elements in the same group share similar chemical properties due to the same number of valence electrons. Trends include decreasing atomic radius and increasing ionisation energy across a period, and increasing atomic radius and decreasing ionisation energy down a group. Metals occupy the left and centre, non-metals the right, with metalloids forming a diagonal boundary.'
        },
        // ── PHYSICS ──────────────────────────────────────────────────────────
        'motion': {
            concepts: [
                'Displacement = change in position (vector); distance = total path (scalar).',
                'Velocity = displacement/time (vector); speed = distance/time (scalar).',
                'Acceleration = change in velocity/time (a = Δv/t).',
                "Newton's 1st Law: object stays at rest/uniform motion unless net force acts.",
                "Newton's 2nd Law: F = ma.",
                "Newton's 3rd Law: every action has an equal and opposite reaction.",
                'Equations of motion: v=u+at, s=ut+½at², v²=u²+2as.'
            ],
            questions: [
                "State and explain Newton's three laws of motion with examples.",
                'A car accelerates from 0 to 60 m/s in 10 s. Find acceleration.',
                'What is the difference between velocity and speed?',
                'Draw and interpret a velocity-time graph for uniform acceleration.',
                'How does friction affect the motion of an object on a surface?'
            ],
            summary: "Motion describes how an object's position changes with time. Key quantities are displacement, velocity, and acceleration — all vectors. Newton's three laws govern how forces cause or change motion: inertia resists change, F=ma links force to acceleration, and every force produces an equal opposite reaction. The kinematic equations (v=u+at, s=ut+½at², v²=u²+2as) allow calculation of any motion variable when three others are known."
        },
        'electricity': {
            concepts: [
                'Current (I) = flow of charge; measured in amperes (A).',
                "Voltage (V) = potential difference; Ohm's Law: V = IR.",
                'Resistance (R) in ohms; increases with length, decreases with area.',
                'Series circuit: same current, voltages add; Resistances add.',
                'Parallel circuit: same voltage, currents add; 1/R_total = Σ1/Rᵢ.',
                'Power: P = IV = I²R = V²/R.',
                'Kirchhoff\'s laws: sum of currents at junction = 0; sum of EMFs in loop = sum of voltage drops.'
            ],
            questions: [
                "State Ohm's Law and give conditions under which it holds.",
                'Calculate the total resistance for 3 resistors in series and in parallel.',
                'What is the difference between EMF and terminal voltage?',
                'Explain how a fuse protects an electrical circuit.',
                'Derive the formula for power dissipated in a resistor.'
            ],
            summary: "Electric current is the rate of flow of charge through a conductor, driven by a potential difference (voltage). Ohm's Law (V=IR) relates voltage, current, and resistance for ohmic conductors. In series circuits, current is constant and resistances add; in parallel circuits, voltage is constant and the reciprocal of total resistance equals the sum of reciprocals. Power dissipated is P=IV. Kirchhoff's laws extend these principles to complex circuits."
        },
        // ── MATHS / DSA ──────────────────────────────────────────────────────
        'array': {
            concepts: [
                'Array = contiguous block of memory storing elements of the same type.',
                'Indexing: 0-based in most languages; access in O(1).',
                'Insertion/deletion at end: O(1); at arbitrary index: O(n).',
                'Two-pointer technique solves many array problems in O(n).',
                'Sliding window: efficient for subarray sum/max problems.',
                'Sorting arrays: Merge Sort O(n log n), Quick Sort avg O(n log n).',
                'Binary search on sorted array: O(log n).'
            ],
            questions: [
                'What is the time complexity of inserting an element at the beginning of an array?',
                'Explain the two-pointer approach for finding a pair with a given sum.',
                'How does the sliding window technique work? Give an example.',
                'Compare arrays and linked lists in terms of memory and access time.',
                'Write pseudocode for binary search on a sorted array.'
            ],
            summary: 'An array is a fixed-size, contiguous data structure that allows O(1) random access by index. While access is fast, insertion and deletion in the middle cost O(n) due to shifting. Common array patterns include two-pointer (pair problems, palindrome check), sliding window (subarray problems), and prefix sums (range queries). Sorting algorithms like merge sort (O(n log n)) and binary search (O(log n)) are frequently tested in exams.'
        },
        'linked list': {
            concepts: [
                'Linked list = nodes with data + pointer to next node.',
                'Singly linked: one direction; Doubly linked: prev + next pointers.',
                'Access: O(n); Insert/Delete at head: O(1); at tail: O(n) without tail pointer.',
                'No random access — must traverse from head.',
                'Cycle detection: Floyd\'s algorithm (fast + slow pointers).',
                'Reversal in O(n) using three pointers.',
                'Used to implement stacks, queues, and adjacency lists.'
            ],
            questions: [
                'How do you detect a cycle in a linked list? Explain Floyd\'s algorithm.',
                'Write pseudocode to reverse a singly linked list.',
                'What are the advantages of a doubly linked list over a singly linked list?',
                'How would you find the middle of a linked list in one pass?',
                'Compare linked lists and arrays: when would you choose each?'
            ],
            summary: 'A linked list stores data in nodes, each pointing to the next (singly) or both neighbours (doubly). Unlike arrays, elements are not stored contiguously, so random access costs O(n). However, insertion and deletion at the head are O(1). Key problems include reversal, cycle detection (Floyd\'s fast-slow pointer), and merging sorted lists. Linked lists form the backbone of stacks, queues, and graph adjacency representations.'
        },
        'sorting': {
            concepts: [
                'Bubble Sort: O(n²) — swaps adjacent elements repeatedly.',
                'Selection Sort: O(n²) — selects minimum and places it.',
                'Insertion Sort: O(n²) best case O(n) — builds sorted subarray.',
                'Merge Sort: O(n log n) — divide, sort, merge; stable; extra O(n) space.',
                'Quick Sort: O(n log n) avg, O(n²) worst — pivot-based partitioning.',
                'Heap Sort: O(n log n) — uses a max-heap; in-place.',
                'Counting/Radix Sort: O(n+k) — non-comparison sorts for integers.'
            ],
            questions: [
                'Compare Merge Sort and Quick Sort. When would you prefer each?',
                'Trace Bubble Sort on the array [5, 3, 8, 1].',
                'What makes a sorting algorithm "stable"? Give an example.',
                'Derive the time complexity of Merge Sort using recurrence T(n)=2T(n/2)+n.',
                'When is Insertion Sort more efficient than Merge Sort in practice?'
            ],
            summary: 'Sorting algorithms organise data in order. Simple quadratic algorithms (Bubble, Selection, Insertion Sort) are easy to implement but slow for large inputs. Efficient algorithms (Merge Sort, Quick Sort, Heap Sort) achieve O(n log n). Merge Sort is stable and consistent; Quick Sort is faster in practice but has worst-case O(n²). Non-comparison sorts (Counting, Radix) achieve O(n+k) for integers with bounded range.'
        },
        'stack': {
            concepts: [
                'Stack = LIFO (Last In, First Out) data structure.',
                'Core operations: push (add), pop (remove), peek/top, isEmpty — all O(1).',
                'Implemented via array or linked list.',
                'Use cases: function call stack, undo/redo, balanced parentheses.',
                'Monotonic stack: solves next-greater-element problems in O(n).',
                'Infix → Postfix conversion uses operator stack.',
                'DFS can be implemented iteratively with a stack.'
            ],
            questions: [
                'Explain LIFO with a real-world example.',
                'How would you check for balanced parentheses using a stack?',
                'Implement a stack using two queues.',
                'What is a monotonic stack? Give a problem it solves.',
                'How is the call stack used during recursive function calls?'
            ],
            summary: 'A stack is a linear data structure following Last In First Out (LIFO) order. Push and pop are O(1). Stacks are crucial for expression evaluation, backtracking, DFS, and managing function calls. A monotonic stack solves problems like "next greater element" efficiently in O(n). Balanced bracket checking is a classic stack interview problem where unmatched opening brackets remain on the stack at the end.'
        },
        'recursion': {
            concepts: [
                'Recursion = a function calling itself with a smaller sub-problem.',
                'Base case: terminates recursion; recursive case: reduces problem size.',
                'Each call creates a new stack frame — risk of stack overflow.',
                'Time complexity expressed via recurrence relations (Master Theorem).',
                'Tail recursion: last action is the recursive call — optimisable.',
                'Memoisation converts recursive to DP to avoid repeated sub-calls.',
                'Tree/graph traversals (DFS) are naturally recursive.'
            ],
            questions: [
                'Write a recursive function to compute n! and analyse its complexity.',
                'What is the base case and why is it required in recursion?',
                'How does the call stack manage recursive function calls?',
                'Explain the difference between recursion and iteration with an example.',
                'What is memoisation and how does it improve recursive algorithms?'
            ],
            summary: 'Recursion solves a problem by breaking it into smaller sub-problems of the same type. Every recursive solution needs a base case (stopping condition) and a recursive case (reduction step). Each call occupies a stack frame; deep recursion risks stack overflow. The time complexity follows recurrence relations solvable via the Master Theorem. Memoisation caches results to avoid redundant computation, bridging recursion and dynamic programming.'
        },
        // ── HISTORY ──────────────────────────────────────────────────────────
        'world war': {
            concepts: [
                'WW1 (1914–1918): triggered by assassination of Franz Ferdinand.',
                'Allied Powers vs Central Powers; trench warfare dominated.',
                'Treaty of Versailles (1919) imposed heavy reparations on Germany.',
                'WW2 (1939–1945): Germany invaded Poland → global conflict.',
                'Holocaust: systematic genocide of 6 million Jews and others.',
                'D-Day (June 6, 1944): Allied invasion of Normandy.',
                'Atomic bombs on Hiroshima and Nagasaki ended WW2 in Pacific.'
            ],
            questions: [
                'What was the Holocaust and why is it historically significant?',
                'How did World War II reshape the political map of Europe?'
            ],
            summary: 'World War I (1914–1918) began with the assassination of Archduke Franz Ferdinand and escalated due to alliance systems, militarism, and nationalism. The Treaty of Versailles, which punished Germany severely, planted seeds of resentment that Adolf Hitler exploited to rise to power, igniting World War II (1939–1945). WW2 ended with Allied victory in Europe (V-E Day) and the atomic bombings of Japan, leading to the establishment of the United Nations and the Cold War era.'
        },
        // ── DEFAULT (generic academic fallback) ──────────────────────────────
        '_default': {
            concepts: [
                'Identify the core definition and scope of the topic.',
                'Understand key terminology and symbols used in this area.',
                'Know the main principles, laws, or theories that govern the topic.',
                'Be able to explain cause-and-effect relationships.',
                'Recognise common examples, applications, or case studies.',
                'Understand how this topic connects to related areas in the subject.',
                'Be familiar with common misconceptions and how to avoid them.'
            ],
            questions: [
                'Define and explain the core concept of this topic in your own words.',
                'What are the key principles or laws associated with this topic?',
                'Give three real-world examples or applications of this topic.',
                'Compare and contrast two important ideas within this topic.',
                'How does this topic relate to other areas you have studied in this subject?'
            ],
            summary: `This topic is a foundational area within its subject. Understanding its core definitions, underlying principles, and practical applications is essential for exam success. Focus on identifying the key concepts, being able to explain relationships between ideas, and practising past exam questions. Revising worked examples and drawing concept maps to connect related ideas will help consolidate your understanding before the exam.`
        }
    };

    // ── Content lookup ────────────────────────────────────────────────────────
    const getRevisionContent = (subject, topic) => {
        const key = (subject + ' ' + topic).toLowerCase();

        // Try longest keyword match first
        let match = null;
        let matchLen = 0;
        Object.keys(revisionBank).forEach(k => {
            if (k !== '_default' && key.includes(k) && k.length > matchLen) {
                match = k; matchLen = k.length;
            }
        });

        const bank = match ? revisionBank[match] : revisionBank['_default'];

        // Personalise the default summary with actual subject/topic
        if (!match) {
            return {
                ...bank,
                summary: `${topic} is a key area within ${subject}. Understanding its core definitions, underlying principles, and real-world applications is essential for exam success. Focus on the main concepts, be ready to explain relationships between ideas, and practise past exam questions. Drawing a quick mind-map connecting the major ideas will help consolidate your understanding before the exam.`
            };
        }
        return bank;
    };

    // ── Generate & render ─────────────────────────────────────────────────────
    const revGenBtn = document.getElementById('rev-generate-btn');
    const revSubjectIn = document.getElementById('rev-subject-input');
    const revTopicIn = document.getElementById('rev-topic-input');
    const revFormWrap = document.querySelector('.revision-form-wrapper');
    const revOutput = document.getElementById('revision-output');

    if (revGenBtn) {
        revGenBtn.addEventListener('click', () => {
            const subject = revSubjectIn.value.trim();
            const topic   = revTopicIn.value.trim();
            if (!subject || !topic) return;

            const content = getRevisionContent(subject, topic);

            // Populate heading
            document.getElementById('rev-output-title').textContent = `${subject} – ${topic}`;

            // Key Concepts
            const conceptsList = document.getElementById('rev-concepts-list');
            conceptsList.innerHTML = content.concepts.map(c => `<li>${c}</li>`).join('');
            document.getElementById('rev-concepts-count').textContent = `${content.concepts.length} points`;

            // Exam Questions
            const questionsList = document.getElementById('rev-questions-list');
            questionsList.innerHTML = content.questions.map(q => `<li>${q}</li>`).join('');
            document.getElementById('rev-qs-count').textContent = `${content.questions.length} questions`;

            // Summary
            document.getElementById('rev-summary-text').innerHTML =
                content.summary.split('\n').map(p => `<p>${p}</p>`).join('');

            // Switch views
            revFormWrap.style.display = 'none';
            revOutput.style.display   = 'flex';
            revOutput.scrollTop       = 0;

            // Store for "take test" button
            localStorage.setItem('revisionContext', JSON.stringify({ subject, topic }));

            console.log(`[Revision] Generated for: ${subject} – ${topic}`);
        });
    }

    // ── Take a test on this topic ─────────────────────────────────────────────
    document.getElementById('rev-take-test-btn')?.addEventListener('click', () => {
        const ctx = JSON.parse(localStorage.getItem('revisionContext') || 'null');
        if (!ctx) { window.location.href = 'test.html'; return; }

        // Set as current session so test.html generates on this topic
        localStorage.setItem('currentSession', JSON.stringify({
            subject: ctx.subject,
            topic:   ctx.topic,
            unit:    ctx.topic,
            time:    new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
        // Clear stale test data
        localStorage.removeItem('currentTestQuestions');
        localStorage.removeItem('testResults');
        window.location.href = 'test.html';
    });

    document.getElementById('rev-back-dash-btn')?.addEventListener('click', () => {
        window.location.href = 'dashboard.html';
    });
}


// ═════════════════════════════════════════════════════════════════════════════
// MISSED DAY AUTO ADJUSTMENT ENGINE (DASHBOARD-BASED)
// ═════════════════════════════════════════════════════════════════════════════
const MissedDayEngine = (() => {

    const SCHEDULE_KEY   = 'studySchedule';
    const HANDLED_KEY    = 'missedAdjustmentHandled';
    const LOG_PRE        = '[MissedDay]';

    const log  = (...a) => console.log(LOG_PRE,  ...a);
    const logW = (...a) => console.warn(LOG_PRE, ...a);

    const toKey = (d) => {
        const y = d.getFullYear();
        const m = String(d.getMonth() + 1).padStart(2, '0');
        const dd = String(d.getDate()).padStart(2, '0');
        return `${y}-${m}-${dd}`;
    };
    const todayKey = () => toKey(new Date());
    const addDays  = (dateKey, n) => {
        const d = new Date(dateKey + 'T00:00:00');
        d.setDate(d.getDate() + n);
        return toKey(d);
    };

    const getSchedule  = () => JSON.parse(localStorage.getItem(SCHEDULE_KEY) || '{}');
    const saveSchedule = (s) => localStorage.setItem(SCHEDULE_KEY, JSON.stringify(s));

    const parseMins = (t = '') => {
        const s = t.toLowerCase().trim();
        if (s.includes('30 min')) return 30;
        const hr = s.match(/([\d.]+)\s*hr/);
        if (hr) return Math.round(parseFloat(hr[1]) * 60);
        const mn = s.match(/(\d+)\s*min/);
        if (mn) return parseInt(mn[1]);
        return 60;
    };

    const getDailyCapacity = () => {
        const setup = JSON.parse(localStorage.getItem('studySetup') || '{}');
        return parseMins(setup.capacity || '2 hr');
    };

    const priorityRank = (p) => ({ High: 0, Medium: 1, Low: 2 }[p] ?? 1);
    
    const buildTodayScheduleFromSubjects = () => {
        const key = todayKey();
        const sched = getSchedule();
        if (sched[key]) return;

        const subjects = JSON.parse(localStorage.getItem('studySubjects') || '[]');
        if (subjects.length === 0) return;

        sched[key] = subjects.map((s, i) => ({
            id:         `${key}_${i}`,
            subject:    s.name,
            duration:   parseMins(s.time),
            timeLabel:  s.time,
            difficulty: s.difficulty || 'Medium',
            priority:   s.priority || (s.difficulty === 'Hard' ? 'High' : s.difficulty === 'Easy' ? 'Low' : 'Medium'),
            status:     'pending',
            adjusted:   false,
            date:       key
        }));

        saveSchedule(sched);
        log('Generated today\'s schedule:', sched[key]);
    };

    const detectMissedSessions = () => {
        const key = todayKey();
        const sched = getSchedule();
        const missed = [];

        Object.keys(sched).forEach(dk => {
            if (dk >= key) return;
            sched[dk].forEach(s => {
                if (s.status === 'pending' || s.status === 'in_progress') {
                    s.status = 'missed';
                    missed.push({ ...s });
                }
            });
        });

        if (missed.length > 0) saveSchedule(sched);
        return missed;
    };

    const redistributeMissed = (missedSessions) => {
        if (missedSessions.length === 0) return null;
        const capacity = getDailyCapacity();
        const sched = getSchedule();
        const key = todayKey();
        const sorted = [...missedSessions].sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority));
        const adjustedSessions = [];
        let dayOffset = 1;
        const remaining = sorted.map(s => ({ ...s, _placed: false }));

        while (remaining.some(s => !s._placed) && dayOffset <= 30) {
            const dk = addDays(key, dayOffset);
            if (!sched[dk]) sched[dk] = [];
            let usedToday = sched[dk].filter(s => s.status !== 'missed').reduce((sum, s) => sum + s.duration, 0);
            const subjectsToday = sched[dk].map(s => s.subject);

            remaining.forEach(session => {
                if (session._placed) return;
                if (subjectsToday.includes(session.subject)) return;
                
                if (usedToday + session.duration <= capacity) {
                    const newSess = { ...session, id: `${dk}_adj_${session.id}`, date: dk, status: 'pending', adjusted: true };
                    delete newSess._placed;
                    sched[dk].push(newSess);
                    usedToday += session.duration;
                    subjectsToday.push(session.subject);
                    session._placed = true;
                    adjustedSessions.push(newSess);
                }
            });
            dayOffset++;
        }
        saveSchedule(sched);
        return { missed: missedSessions, adjusted: adjustedSessions };
    };

    const showToast = (msg) => {
        const toast = document.createElement('div');
        toast.className = 'toast-msg';
        toast.style = `
            position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
            background: rgba(25,25,35,0.95); border: 1px solid rgba(255,255,255,0.1);
            color: #fff; padding: 12px 24px; border-radius: 100px; font-size: 13px;
            z-index: 3000; box-shadow: 0 10px 30px rgba(0,0,0,0.5); animation: fadeIn 0.3s ease;
        `;
        toast.textContent = msg;
        document.body.appendChild(toast);
        setTimeout(() => toast.remove(), 3000);
    };

    const showMissedModal = (missedSessions) => {
        const overlay = document.createElement('div');
        overlay.className = 'missed-modal-overlay';
        
        overlay.innerHTML = `
            <div class="missed-modal">
                <h3>Missed Sessions</h3>
                <p>You have ${missedSessions.length} sessions from previous days that were not completed.</p>
                
                <div class="missed-modal-list">
                    ${missedSessions.map(m => `
                        <div class="missed-modal-item">
                            <div class="subject-name">
                                <span class="priority-dot priority-${(m.priority || 'medium').toLowerCase()}"></span>
                                ${m.subject}
                            </div>
                            <div class="duration-label">${m.timeLabel || m.duration + ' min'}</div>
                        </div>
                    `).join('')}
                </div>
                
                <div class="missed-modal-footer">
                    <button class="btn-reschedule-now" id="btn-modal-reschedule">Reschedule Now</button>
                    <button class="btn-ignore-missed" id="btn-modal-ignore">Ignore</button>
                </div>
            </div>
        `;

        document.body.appendChild(overlay);

        document.getElementById('btn-modal-ignore').onclick = () => overlay.remove();

        document.getElementById('btn-modal-reschedule').onclick = () => {
            const result = redistributeMissed(missedSessions);
            overlay.remove();
            
            // Clean slot and hide indicator
            const slot = document.getElementById('missed-banner-slot');
            if (slot) slot.innerHTML = '';
            
            renderTodaySchedule();
            showToast("Plan adjusted smartly! Check upcoming days.");
        };

        overlay.onclick = (e) => { if (e.target === overlay) overlay.remove(); };
    };

    const renderMissedIndicator = (missedSessions) => {
        const slot = document.getElementById('missed-banner-slot');
        if (!slot) return;

        slot.innerHTML = `
            <button class="btn-missed-indicator" id="btn-show-missed">
                <span class="indicator-dot"></span>
                ⚠️ ${missedSessions.length} Missed Session${missedSessions.length > 1 ? 's' : ''}
            </button>
        `;

        document.getElementById('btn-show-missed').onclick = () => showMissedModal(missedSessions);
    };

    const renderTodaySchedule = () => {
        const list = document.getElementById('sessions-list-dynamic') || document.querySelector('.sessions-list');
        if (!list) return;

        const key = todayKey();
        const sched = getSchedule();
        const today = sched[key] || [];

        const upcoming = [];
        for (let i = 1; i <= 5; i++) {
            const dk = addDays(key, i);
            if (sched[dk]) {
                sched[dk].filter(s => s.adjusted).forEach(s => upcoming.push(s));
            }
        }

        const allToRender = [...today, ...upcoming.slice(0, 3)];

        if (allToRender.length === 0) {
            list.innerHTML = `<p class="dash-empty-msg">No sessions planned. Set up your study plan to begin.</p>`;
            return;
        }

        list.innerHTML = '';
        allToRender.forEach(session => {
            const card = document.createElement('div');
            const stateClass = session.adjusted ? 'adjusted' : session.status;
            card.className = `session-card ${stateClass || 'pending'}`;

            const dot = `<span class="priority-dot priority-${(session.priority || 'medium').toLowerCase()}"></span>`;
            let badge = '';
            if (session.adjusted) badge = `<span class="session-status-badge badge-adjusted">✦ Rescheduled${session.date !== key ? ' · ' + session.date : ''}</span>`;
            else if (session.status === 'completed') badge = `<span class="session-status-badge badge-completed">✓ Done</span>`;
            else if (session.status === 'missed') badge = `<span class="session-status-badge badge-missed">✕ Missed</span>`;
            else if (session.status === 'in_progress') badge = `<span class="session-status-badge badge-in_progress">▶ In Progress</span>`;

            const canStart = session.date === key && (session.status === 'pending' || session.status === 'in_progress');

            card.innerHTML = `
                <div class="session-info">
                    <span class="session-time">${session.timeLabel || session.duration + ' min'}</span>
                    <span class="session-subject">${dot}${session.subject}</span>
                    ${badge}
                </div>
                ${canStart ? `<button class="btn-start" onclick="startSession('${session.id}')">Start</button>` : ''}
            `;
            list.appendChild(card);
        });

        // Start helper
        window.startSession = (id) => {
            const sc = getSchedule();
            const sess = (sc[key] || []).find(s => s.id === id);
            if (!sess) return;
            sess.status = 'in_progress';
            saveSchedule(sc);
            const currentSession = {
                subject: sess.subject,
                unit: 'Unit 1',
                topic: sess.subject,
                time: sess.timeLabel || sess.duration + ' min',
                startedAt: Date.now(),
                scheduleId: id
            };
            localStorage.setItem('currentSession', JSON.stringify(currentSession));
            window.location.href = 'study-session.html';
        };
    };

    const run = () => {
        if (!document.querySelector('.dashboard-content')) return;
        log('Engine starting...');

        // 1. PURGE lingering debug/dummy data
        const sched = getSchedule();
        let changed = false;
        Object.keys(sched).forEach(date => {
            const originalCount = sched[date].length;
            sched[date] = sched[date].filter(s => !s.id.includes('debug') && !s.id.includes('dummy'));
            if (sched[date].length !== originalCount) {
                changed = true;
                if (sched[date].length === 0) delete sched[date];
            }
        });
        if (changed) {
            log('Purged lingering debug data.');
            saveSchedule(sched);
        }

        buildTodayScheduleFromSubjects();

        // 2. Detect Missed
        const missedSessions = detectMissedSessions();
        
        // 3. Render Indicator if missed sessions exist
        if (missedSessions.length > 0) {
            renderMissedIndicator(missedSessions);
        } else {
            const slot = document.getElementById('missed-banner-slot');
            if (slot) slot.innerHTML = '';
        }

        // 4. Render Schedule
        renderTodaySchedule();
    };

    return { run, renderTodaySchedule };
})();

// Direct execution on dashboard load
const initDashboard = () => {
    if (document.querySelector('.dashboard-content')) {
        MissedDayEngine.run();
    }
};

if (document.readyState === 'loading') {
    document.addEventListener("DOMContentLoaded", initDashboard);
} else {
    initDashboard();
}


