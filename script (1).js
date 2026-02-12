// Translations
const translations = {
    en: { 
        home: 'Unlock Learning Anywhere', 
        why: 'Why RuralEd Hub?', 
        testimonials: 'Hear from Our Learners',
        uploadNotes: 'Upload Notes (PDF)',
        uploadVideo: 'Upload Videos (MP4)',
        voiceGuide: 'Voice Guide'
    },
    hi: { 
        home: 'कहीं भी सीखें अनलॉक करें', 
        why: 'रूरलएड हब क्यों?', 
        testimonials: 'हमारे शिक्षार्थियों से सुनें',
        uploadNotes: 'नोट्स अपलोड करें (पीडीएफ)',
        uploadVideo: 'वीडियो अपलोड करें (एमपी४)',
        voiceGuide: 'आवाज़ गाइड'
    }
};

function changeLanguage() {
    const lang = document.getElementById('langSelect').value;
    const t = translations[lang];
    document.querySelector('#home h1').textContent = t.home;
    document.querySelectorAll('.section h2')[0].textContent = t.why;
    document.querySelectorAll('.card-title')[3].textContent = t.uploadNotes;
    document.querySelectorAll('.card-title')[4].textContent = t.uploadVideo;
    document.querySelectorAll('.section h2')[2].textContent = t.testimonials;
}

// Upload Files
function uploadFile(type) {
    const input = document.getElementById(type === 'notes' ? 'notesUpload' : 'videoUpload');
    const file = input.files[0];
    if (!file) {
        alert('Select a file!');
        return;
    }
    if (file.size > 5 * 1024 * 1024) {
        alert('File too large! Keep under 5MB.');
        return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
        const uploads = JSON.parse(localStorage.getItem('uploads') || '[]');
        const upload = { type, name: file.name, data: e.target.result, date: new Date().toISOString() };
        uploads.push(upload);
        localStorage.setItem('uploads', JSON.stringify(uploads));
        alert(`${file.name} uploaded offline! View in dashboard.`);
        input.value = '';
        updateDashboard();
        generateCertificate(file.name);
    };
    reader.readAsDataURL(file);
}

// Update Dashboard
function updateDashboard() {
    const uploads = JSON.parse(localStorage.getItem('uploads') || '[]');
    const progress = JSON.parse(localStorage.getItem('progress') || '{}');
    const quizResults = JSON.parse(localStorage.getItem('quizResults') || '[]');
    document.getElementById('uploadsCount').textContent = uploads.length;

    const enrolled = Object.keys(progress);
    document.getElementById('enrolledList').innerHTML = enrolled.map(c => `<li class="list-group-item">${c}: ${progress[c]}%</li>`).join('');

    const uploadsDiv = document.getElementById('uploadedContent');
    uploadsDiv.innerHTML = uploads.map(u => 
        u.type === 'video' 
            ? `<video controls src="${u.data}" class="mb-2"></video><p>${u.name}</p>`
            : `<embed src="${u.data}" type="application/pdf" width="100%" height="200px" class="mb-2"></embed><p>${u.name}</p>`
    ).join('');

    document.getElementById('quizResults').innerHTML = quizResults.map(r => 
        `<li class="list-group-item">${r.course}: ${r.score}/1</li>`
    ).join('');

    // Update progress bars
    Object.keys(progress).forEach(course => {
        const id = `progress-${course.toLowerCase().replace(' ', '-')}`;
        const bar = document.getElementById(id);
        if (bar) bar.style.width = `${progress[course]}%`;
    });
}

// Search with Fuzzy Matching
function searchCourses() {
    const query = document.getElementById('searchInput').value.toLowerCase();
    document.querySelectorAll('.course-item').forEach(item => {
        const title = item.querySelector('h5').textContent.toLowerCase();
        // Simple fuzzy: check if query chars appear in order
        let i = 0, j = 0;
        while (i < query.length && j < title.length) {
            if (query[i] === title[j]) i++;
            j++;
        }
        item.classList.toggle('hidden', i < query.length);
    });
}

function filterCourses() {
    const category = document.getElementById('categorySelect').value;
    document.querySelectorAll('.course-item').forEach(item => {
        const itemCat = item.dataset.category;
        item.classList.toggle('hidden', category !== 'all' && itemCat !== category);
    });
}

function enrollCourse(course) {
    const progress = JSON.parse(localStorage.getItem('progress') || '{}');
    if (!progress[course]) {
        progress[course] = 10; // Start at 10%
        localStorage.setItem('progress', JSON.stringify(progress));
        alert(`Enrolled in ${course}!`);
        updateDashboard();
    }
}

function playTTS(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = document.getElementById('langSelect').value === 'hi' ? 'hi-IN' : 'en-US';
        speechSynthesis.speak(utterance);
    } else {
        alert('Text-to-speech not supported.');
    }
}

function downloadSyllabus(course) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text(`Syllabus for ${course} - RuralEd Hub`, 20, 20);
    doc.text('Topics: Basics, Practice, Quizzes', 20, 30);
    doc.save(`${course}-syllabus.pdf`);
}

// Quiz System
const quizzes = {
    math: [{ q: 'What is 2+2?', options: ['3', '4', '5'], ans: '4' }],
    science: [{ q: 'What is H2O?', options: ['Water', 'Air', 'Fire'], ans: 'Water' }],
    language: [{ q: 'Hello in Hindi?', options: ['Namaste', 'Bye', 'Yes'], ans: 'Namaste' }],
    farming: [{ q: 'Best crop rotation?', options: ['Yes', 'No', 'Maybe'], ans: 'Yes' }],
    telugu: [{ q: 'Hello in Telugu?', options: ['Namaskaram', 'Bye', 'Yes'], ans: 'Namaskaram' }],
    hindi: [{ q: 'Hello in Hindi?', options: ['Namaste', 'Bye', 'Yes'], ans: 'Namaste' }],
    english: [{ q: 'What is the capital of England?', options: ['London', 'Paris', 'Berlin'], ans: 'London' }],
    tamil: [{ q: 'Hello in Tamil?', options: ['Vanakkam', 'Bye', 'Yes'], ans: 'Vanakkam' }],
    maths: [{ q: 'What is 5*5?', options: ['25', '30', '20'], ans: '25' }],
    physics: [{ q: 'What is gravity?', options: ['Force', 'Color', 'Sound'], ans: 'Force' }],
    chemistry: [{ q: 'Atomic number of Hydrogen?', options: ['1', '2', '3'], ans: '1' }],
    biology: [{ q: 'What is DNA?', options: ['Genetic material', 'Food', 'Color'], ans: 'Genetic material' }],
    social: [{ q: 'Capital of India?', options: ['New Delhi', 'Mumbai', 'Kolkata'], ans: 'New Delhi' }],
    java: [{ q: 'What is Java?', options: ['Programming language', 'Coffee', 'Island'], ans: 'Programming language' }],
    python: [{ q: 'What is Python?', options: ['Programming language', 'Snake', 'Food'], ans: 'Programming language' }],
    cpp: [{ q: 'What is C++?', options: ['Programming language', 'Grade', 'Math'], ans: 'Programming language' }],
    c: [{ q: 'What is C?', options: ['Programming language', 'Letter', 'Number'], ans: 'Programming language' }],
    html: [{ q: 'What is HTML?', options: ['Markup language', 'Food', 'Color'], ans: 'Markup language' }],
    css: [{ q: 'What is CSS?', options: ['Style sheet', 'Food', 'Color'], ans: 'Style sheet' }],
    javascript: [{ q: 'What is JavaScript?', options: ['Scripting language', 'Coffee', 'Island'], ans: 'Scripting language' }]
};

function startQuiz(course) {
    const quiz = quizzes[course] || [{ q: 'Default question?', options: ['A', 'B'], ans: 'A' }];
    document.getElementById('quizTitle').textContent = `${course.charAt(0).toUpperCase() + course.slice(1)} Quiz`;
    const content = quiz.map((item, i) => `
        <div class="mb-3">
            <p>${item.q}</p>
            ${item.options.map(opt => `<div class="form-check"><input class="form-check-input" type="radio" name="q${i}" value="${opt}"><label>${opt}</label></div>`).join('')}
        </div>
    `).join('');
    document.getElementById('quizContent').innerHTML = content;
    new bootstrap.Modal(document.getElementById('quizModal')).show();
}

function submitQuiz() {
    let score = 0;
    const course = document.getElementById('quizTitle').textContent.split(' ')[0].toLowerCase();
    if (document.querySelector('input[name="q0"]:checked')) {
        score = document.querySelector('input[name="q0"]:checked').value === quizzes[course][0].ans ? 1 : 0;
    }
    const quizResults = JSON.parse(localStorage.getItem('quizResults') || '[]');
    quizResults.push({ course, score, date: new Date().toISOString() });
    localStorage.setItem('quizResults', JSON.stringify(quizResults));
    const progress = JSON.parse(localStorage.getItem('progress') || '{}');
    progress[course.charAt(0).toUpperCase() + course.slice(1)] = Math.min(100, (progress[course.charAt(0).toUpperCase() + course.slice(1)] || 0) + 20);
    localStorage.setItem('progress', JSON.stringify(progress));
    alert(`Score: ${score}/1. Progress updated!`);
    updateDashboard();
    if (score === 1) generateCertificate(course);
    bootstrap.Modal.getInstance(document.getElementById('quizModal')).hide();
}

function generateCertificate(name) {
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    doc.text(`Certificate for ${name} - RuralEd Hub`, 105, 105, { align: 'center' });
    doc.save(`${name}-certificate.pdf`);
}

function postToForum() {
    const input = document.getElementById('forumInput');
    if (!input.value.trim()) return;
    const newPost = document.createElement('li');
    newPost.innerHTML = `<strong>Anonymous:</strong> ${input.value} <small>Reply</small>`;
    document.getElementById('forumList').appendChild(newPost);
    input.value = '';
}

function shareWhatsApp(course) {
    window.open('https://wa.me/?text=Check out ' + course + ' on RuralEd Hub!');
}

function shareInstagram(course) {
    alert('Sharing ' + course + ' on Instagram! (Open Instagram app to share.)');
}

function shareTwitter(course) {
    window.open('https://twitter.com/intent/tweet?text=Check out ' + course + ' on RuralEd Hub!');
}

// Event Listeners
document.addEventListener('click', (e) => {
    if (e.target.matches('a[href^="#"]')) {
        e.preventDefault();
        document.querySelector(e.target.getAttribute('href')).scrollIntoView({ behavior: 'smooth' });
    }
});

window.addEventListener('online', () => document.getElementById('offlineNotice').style.display = 'none');
window.addEventListener('offline', () => document.getElementById('offlineNotice').style.display = 'block');

document.getElementById('forumInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') postToForum();
});

// Init
updateDashboard();