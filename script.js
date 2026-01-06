// REPLACE THIS WITH YOUR GOOGLE APPS SCRIPT URL
const WEB_APP_URL = "https://script.google.com/macros/s/AKfycbz69o8LJim-lA36h1XaXizC_Viet1RBxl9H-KsrlslkXJevHJQIGun-zWlL3PjEK7uN/exec";

// --- UI Logic ---

function showLogPage() {
    document.getElementById('home-view').classList.add('hidden');
    document.getElementById('log-view').classList.remove('hidden');
}

function showHome() {
    document.getElementById('log-view').classList.add('hidden');
    document.getElementById('home-view').classList.remove('hidden');
    loadEntries(); // Refresh list
}

// Slider Logic
const slider = document.getElementById('stress-slider');
const scoreVal = document.getElementById('score-val');
slider.addEventListener('input', function() {
    scoreVal.textContent = this.value;
    // Dynamic color change based on severity
    if(this.value < 4) scoreVal.style.color = '#4caf50'; // Green
    else if(this.value < 7) scoreVal.style.color = '#ffb74d'; // Orange
    else scoreVal.style.color = '#f44336'; // Red
});

// Tag Selection Logic
function toggleTag(element) {
    element.classList.toggle('active');
}

function selectActivity(element) {
    // Only allow one activity
    const buttons = document.querySelectorAll('#activity-tags .tag');
    buttons.forEach(btn => btn.classList.remove('active'));
    element.classList.add('active');
}

// --- Data Logic ---

function saveEntry() {
    const score = document.getElementById('stress-slider').value;
    const note = document.getElementById('note-input').value;
    
    // Get Feeling Tags
    const feelingTags = Array.from(document.querySelectorAll('#feelings-tags .tag.active'))
                             .map(tag => tag.innerText);

    // Get Activity Tag
    const activityTagEl = document.querySelector('#activity-tags .tag.active');
    const activity = activityTagEl ? activityTagEl.innerText : "";

    const saveBtn = document.querySelector('.save-btn');
    const originalText = saveBtn.innerText;
    
    saveBtn.innerText = "Saving...";
    saveBtn.disabled = true;

    // Send to Google Sheet
    fetch(WEB_APP_URL, {
        method: "POST",
        // 'no-cors' mode is NOT used here because we want to see the response
        headers: {
            "Content-Type": "text/plain;charset=utf-8", 
        },
        body: JSON.stringify({
            action: "save",
            score: score,
            feelings: feelingTags,
            activity: activity,
            note: note
        })
    })
    .then(response => response.json()) // We expect JSON back from Google
    .then(data => {
        // CHECK IF GOOGLE ACTUALLY SAVED IT
        if (data.result === "success") {
            alert("Entry Saved Successfully!");
            
            // Reset Form
            document.getElementById('note-input').value = "";
            document.querySelectorAll('.tag').forEach(t => t.classList.remove('active'));
            document.getElementById('stress-slider').value = 5;
            document.getElementById('score-val').textContent = 5;
            
            showHome();
        } else {
            // Google script returned an error
            console.error("Google Script Error:", data);
            alert("Error saving: " + JSON.stringify(data));
        }
    })
    .catch(error => {
        console.error('Network/Fetch Error:', error);
        alert("Network Error. Check console for details.");
    })
    .finally(() => {
        saveBtn.innerText = originalText;
        saveBtn.disabled = false;
    });
}

function loadEntries() {
    const list = document.getElementById('entries-list');
    list.innerHTML = '<div class="loading">Loading recent entries...</div>';

    fetch(WEB_APP_URL)
    .then(response => response.json())
    .then(data => {
        list.innerHTML = ""; // Clear loading text
        
        data.forEach(entry => {
            const feelingsHtml = entry.feelings ? 
                entry.feelings.split(',').map(f => `<span>${f}</span>`).join('') : '';
            
            const activityHtml = entry.activity ? 
                `<span style="border-color: #666; color: white;">${entry.activity}</span>` : '';

            const item = `
                <div class="entry-card">
                    <div class="entry-header">
                        <div class="score-badge" style="color: ${getColor(entry.score)}">${entry.score}</div>
                        <div class="entry-meta">
                            <div>${entry.date.split(' at')[0]} <small>${entry.date.split(' at')[1] || ''}</small></div>
                        </div>
                    </div>
                    <div class="tags-display">
                        ${feelingsHtml}
                        ${activityHtml}
                    </div>
                    <div style="color: #b0b3b8; font-size: 0.9rem;">${entry.note}</div>
                </div>
            `;
            list.innerHTML += item;
        });
    });
}

function getColor(score) {
    if(score < 4) return '#4caf50';
    if(score < 7) return '#ffb74d';
    return '#f44336';
}

// Load on start
loadEntries();