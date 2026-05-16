const fs = require('fs');

let code = fs.readFileSync('app.js', 'utf8');

// 1. Replace initApp
const initAppStart = code.indexOf('function initApp() {');
const initAppEnd = code.indexOf('function bindStaticButtons() {');
if (initAppStart > -1 && initAppEnd > -1) {
    const newInitApp = `function initApp() {
    console.log("App initialized");
    bindStaticButtons();
    bindGlobalClickHandler();
    
    loadWizardData();
    const subjectsList = document.getElementById('subjects-list');
    if (subjectsList) loadSubjects();
    attachChipListeners();
    
    if (typeof persistLatestResult === 'function') persistLatestResult();
    if (typeof updateStreak === 'function') updateStreak();
    if (typeof buildSubjectProgress === 'function') buildSubjectProgress();
    if (typeof buildWeakTopics === 'function') buildWeakTopics();
    if (typeof loadDashboardSchedule === 'function') loadDashboardSchedule();
    
    checkReminders();

    if (localStorage.getItem("setupComplete") === "true") {
        goToStep(4);
    } else {
        goToStep(1);
    }
}

`;
    code = code.substring(0, initAppStart) + newInitApp + code.substring(initAppEnd);
}

// 2. Replace bindStaticButtons
const bindStart = code.indexOf('function bindStaticButtons() {');
const bindEnd = code.indexOf('function bindGlobalClickHandler() {');
if (bindStart > -1 && bindEnd > -1) {
    const newBind = `function bindStaticButtons() {
    // SPA Buttons
    const startBtn = document.getElementById('start-btn');
    if (startBtn) {
        startBtn.addEventListener('click', (e) => {
            e.preventDefault();
            goToStep(2);
        });
    }

    const nextStep2Btn = document.getElementById('next-step-2');
    if (nextStep2Btn) {
        nextStep2Btn.addEventListener('click', () => {
            if (validateStep2()) {
                saveWizardData();
                goToStep(3);
            } else {
                alert("Please fill all required fields before proceeding.");
            }
        });
    }

    const finishBtn = document.getElementById('finish-setup');
    if (finishBtn) {
        finishBtn.addEventListener('click', (e) => {
            e.preventDefault();
            saveSubjects();
            localStorage.setItem("setupComplete", "true");
            goToStep(4);
        });
    }

    const dashboardEditPlanBtn = document.getElementById('edit-plan-dashboard');
    if (dashboardEditPlanBtn) {
        dashboardEditPlanBtn.onclick = () => {
            goToStep(2);
        };
    }
    
    const addSubjectBtn = document.getElementById('add-subject-btn');
    if (addSubjectBtn) {
        addSubjectBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const subjectsList = document.getElementById('subjects-list');
            if (subjectsList) {
                // Ensure createSubjectCard exists globally, which it does
                const newCard = createSubjectCard();
                subjectsList.appendChild(newCard);
                attachChipListeners(newCard);
                const contentArea = document.querySelector('.subjects-content');
                if (contentArea) {
                    setTimeout(() => {
                        contentArea.scrollTo({ top: contentArea.scrollHeight, behavior: 'smooth' });
                    }, 50);
                }
            }
        });
    }
}

`;
    code = code.substring(0, bindStart) + newBind + code.substring(bindEnd);
}

// 3. Replace Wizard State Management
const wizStart = code.indexOf('// Wizard State Management');
const wizEnd = code.indexOf('// Wizard Data Persistence');
if (wizStart > -1 && wizEnd > -1) {
    const newWiz = `// --- SPA STEP CONTROLLER ---
let currentStep = 1;
function goToStep(step) {
    currentStep = step;
    document.querySelectorAll(".screen").forEach(s => s.classList.add("hidden"));
    
    const stepEl = document.querySelector(\`#step-\${step}\`);
    if(stepEl) stepEl.classList.remove("hidden");
    
    if (step === 4) {
        loadWizardData();
        if (typeof initDashClock === 'function') initDashClock();
        if (typeof buildSubjectProgress === 'function') buildSubjectProgress();
        if (typeof loadDashboardSchedule === 'function') loadDashboardSchedule();
        if (typeof updateStreak === 'function') updateStreak();
    }
}

function goBack() {
    if (currentStep > 1) {
        goToStep(currentStep - 1);
    }
}

window.goBack = goBack;
window.goToStep = goToStep;

// Step 2 internal validation
const validateStep2 = () => {
    let isValid = true;
    const step2 = document.getElementById('step-2');
    if (!step2) return true;

    step2.querySelectorAll('.text-input, .time-box').forEach(input => {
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

`;
    code = code.substring(0, wizStart) + newWiz + code.substring(wizEnd);
}

// 4. Update saveWizardData and loadWizardData to use sub-step ids instead of step-1, step-2
code = code.replace(/#step-1/g, '#sub-step-1');
code = code.replace(/#step-2/g, '#sub-step-2');
code = code.replace(/#step-3/g, '#sub-step-3');

// 5. Remove 'add-subject-btn' from global click handler to avoid double firing
const addSubIdx = code.indexOf("if (target.id === 'add-subject-btn')");
if (addSubIdx > -1) {
    const endSubIdx = code.indexOf("if (target.classList.contains('btn-start'))");
    if(endSubIdx > addSubIdx) {
        code = code.substring(0, addSubIdx) + code.substring(endSubIdx);
    }
}

// Fix tab navigation
code = code.replace(/window\.location\.href = 'dashboard\.html';/g, "goToStep(4);");
code = code.replace(/window\.location\.href = 'subjects\.html';/g, "goToStep(3);");
code = code.replace(/window\.location\.href = 'setup\.html';/g, "goToStep(2);");

fs.writeFileSync('app.js', code);
console.log('Patched app.js successfully.');
