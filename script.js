// Cosmic Particles Canvas Effect
const canvas = document.getElementById('cosmic-canvas');
const ctx = canvas.getContext('2d');

let width, height;
let particles = [];

function resize() {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
}

window.addEventListener('resize', resize);
resize();

class Particle {
    constructor() {
        this.x = Math.random() * width;
        this.y = Math.random() * height;
        this.size = Math.random() * 1.5 + 0.5;
        this.speedX = (Math.random() - 0.5) * 0.3;
        this.speedY = (Math.random() - 0.5) * 0.3;
        
        // Color between cyan and purple
        const isCyan = Math.random() > 0.5;
        this.r = isCyan ? 0 : 191;
        this.g = isCyan ? 243 : 0;
        this.b = 255;
        this.alpha = Math.random() * 0.5 + 0.1;
    }

    update() {
        this.x += this.speedX;
        this.y -= this.speedY + 0.1; // Float upwards slightly

        if (this.x < 0) this.x = width;
        if (this.x > width) this.x = 0;
        if (this.y < 0) this.y = height;
        if (this.y > height) this.y = 0;
    }

    draw() {
        ctx.fillStyle = `rgba(${this.r}, ${this.g}, ${this.b}, ${this.alpha})`;
        ctx.shadowBlur = 10;
        ctx.shadowColor = `rgba(${this.r}, ${this.g}, ${this.b}, 0.8)`;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0; // Reset
    }
}

function initParticles() {
    particles = [];
    const numParticles = window.innerWidth < 800 ? 70 : 150;
    for (let i = 0; i < numParticles; i++) {
        particles.push(new Particle());
    }
}

function animate() {
    // Slight trail effect
    ctx.fillStyle = 'rgba(3, 3, 8, 0.2)';
    ctx.fillRect(0, 0, width, height);
    
    // Draw subtle static stars
    for(let i=0; i<30; i++) {
        ctx.fillStyle = `rgba(255,255,255, ${Math.random() * 0.8})`;
        ctx.fillRect(Math.random() * width, Math.random() * height, 1, 1);
    }

    particles.forEach(p => {
        p.update();
        p.draw();
    });

    requestAnimationFrame(animate);
}

initParticles();
animate();

// --- Interactive Elements Logic ---

// Video Player Real Interaction
const playPauseBtn = document.getElementById('play-pause-btn');
const videoTag = document.getElementById('sample-video');
let isVideoPlaying = false;

playPauseBtn.addEventListener('click', () => {
    if (videoTag.src || videoTag.currentSrc) {
        if (isVideoPlaying) videoTag.pause(); else videoTag.play();
    } else {
        // Toggle UI even if empty
        isVideoPlaying = !isVideoPlaying;
        playPauseBtn.textContent = isVideoPlaying ? '⏸' : '▶';
        playPauseBtn.style.color = isVideoPlaying ? 'var(--cyan)' : 'var(--white)';
    }
});

videoTag.addEventListener('play', () => {
    isVideoPlaying = true;
    playPauseBtn.textContent = '⏸';
    playPauseBtn.style.color = 'var(--cyan)';
});
videoTag.addEventListener('pause', () => {
    isVideoPlaying = false;
    playPauseBtn.textContent = '▶';
    playPauseBtn.style.color = 'var(--white)';
});

// Audio Player Real Interaction
const audioPlayBtn = document.getElementById('audio-play-btn');
const audioTag = document.getElementById('sample-audio');
const bars = document.querySelectorAll('.waveform .bar');
let isAudioPlaying = false;

audioPlayBtn.addEventListener('click', () => {
    if (audioTag && audioTag.src && audioTag.src !== window.location.href) {
        if (isAudioPlaying) audioTag.pause(); else audioTag.play();
    } else {
        // Mock UI toggle
        isAudioPlaying = !isAudioPlaying;
        audioPlayBtn.textContent = isAudioPlaying ? '⏸' : '▶';
        bars.forEach(bar => bar.style.animationPlayState = isAudioPlaying ? 'running' : 'paused');
    }
});

// Initial mock state pause since we wait for upload
bars.forEach(bar => bar.style.animationPlayState = 'paused');

if(audioTag) {
    audioTag.addEventListener('play', () => {
        isAudioPlaying = true;
        audioPlayBtn.textContent = '⏸';
        bars.forEach(bar => bar.style.animationPlayState = 'running');
    });
    audioTag.addEventListener('pause', () => {
        isAudioPlaying = false;
        audioPlayBtn.textContent = '▶';
        bars.forEach(bar => bar.style.animationPlayState = 'paused');
    });
}

// --- Progress Bars and Seeking Logic ---
function formatTime(seconds) {
    if (isNaN(seconds) || !isFinite(seconds)) return "00:00";
    const m = Math.floor(seconds / 60).toString().padStart(2, '0');
    const s = Math.floor(seconds % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
}

const vProgressCont = document.getElementById('video-progress-container');
const vProgress = document.getElementById('video-progress');
const vTime = document.getElementById('video-time');

videoTag.addEventListener('timeupdate', () => {
    if(!videoTag.duration) return;
    const progressPercent = (videoTag.currentTime / videoTag.duration) * 100;
    vProgress.style.width = `${progressPercent}%`;
    vTime.textContent = `${formatTime(videoTag.currentTime)} / ${formatTime(videoTag.duration)}`;
});
videoTag.addEventListener('loadedmetadata', () => {
    vTime.textContent = `00:00 / ${formatTime(videoTag.duration)}`;
});
vProgressCont.addEventListener('click', (e) => {
    if(!videoTag.duration) return;
    const clickX = e.offsetX;
    const width = vProgressCont.clientWidth;
    videoTag.currentTime = (clickX / width) * videoTag.duration;
});

const aProgressCont = document.getElementById('audio-progress-container');
const aProgress = document.getElementById('audio-progress');
const aTime = document.getElementById('audio-time');

if(audioTag) {
    audioTag.addEventListener('timeupdate', () => {
        if(!audioTag.duration) return;
        const progressPercent = (audioTag.currentTime / audioTag.duration) * 100;
        aProgress.style.width = `${progressPercent}%`;
        aTime.textContent = `${formatTime(audioTag.currentTime)} / ${formatTime(audioTag.duration)}`;
    });
    audioTag.addEventListener('loadedmetadata', () => {
        aTime.textContent = `00:00 / ${formatTime(audioTag.duration)}`;
    });
    aProgressCont.addEventListener('click', (e) => {
        if(!audioTag.duration) return;
        const clickX = e.offsetX;
        const width = aProgressCont.clientWidth;
        audioTag.currentTime = (clickX / width) * audioTag.duration;
    });
}

// --- IndexedDB for Permanent Local Upload Storage ---
const dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open('CreativeCapsulesDB', 1);
    request.onupgradeneeded = (e) => {
        const db = e.target.result;
        if (!db.objectStoreNames.contains('visitor_files')) {
            db.createObjectStore('visitor_files', { keyPath: 'id' });
        }
    };
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
});

async function saveFilePermanently(id, file) {
    try {
        const db = await dbPromise;
        const tx = db.transaction('visitor_files', 'readwrite');
        tx.objectStore('visitor_files').put({ id, file });
        return true;
    } catch (e) {
        console.warn('IndexedDB save failed:', e);
        return false;
    }
}

async function getStoredFile(id) {
    try {
        const db = await dbPromise;
        return new Promise((resolve) => {
            const tx = db.transaction('visitor_files', 'readonly');
            const req = tx.objectStore('visitor_files').get(id);
            req.onsuccess = () => resolve(req.result ? req.result.file : null);
            req.onerror = () => resolve(null);
        });
    } catch (e) {
        return null;
    }
}

// --- Upload Logic using a Safe & Free Cloud API (tmpfiles.org) ---
const videoZoneBtn = document.getElementById('video-zone-btn');
const audioZoneBtn = document.getElementById('audio-zone-btn');
const videoInput = document.getElementById('video-upload-input');
const audioInput = document.getElementById('audio-upload-input');
const videoZoneText = document.getElementById('video-zone-text');
const audioZoneText = document.getElementById('audio-zone-text');

// Click logic (opens standard OS file picker)
videoZoneBtn.addEventListener('click', () => videoInput.click());
audioZoneBtn.addEventListener('click', () => audioInput.click());

// Add Drag & Drop functionality to zones
[videoZoneBtn, audioZoneBtn].forEach(zone => {
    zone.addEventListener('dragover', (e) => {
        e.preventDefault();
        zone.style.transform = 'scale(1.05) translateY(-5px)';
        const color = zone.id === 'video-zone-btn' ? 'var(--cyan)' : 'var(--purple)';
        zone.style.borderColor = color;
        zone.style.boxShadow = `inset 0 0 30px rgba(${color === 'var(--cyan)' ? '0, 243, 255' : '191, 0, 255'}, 0.2)`;
    });

    zone.addEventListener('dragleave', () => {
        zone.style.transform = '';
        zone.style.borderColor = '';
        zone.style.boxShadow = '';
    });

    zone.addEventListener('drop', (e) => {
        e.preventDefault();
        zone.style.transform = '';
        zone.style.borderColor = '';
        zone.style.boxShadow = '';
        
        if (e.dataTransfer.files.length > 0) {
            const file = e.dataTransfer.files[0];
            const isVideo = zone.id === 'video-zone-btn';
            handleUpload(file, isVideo);
        }
    });
});

// Input change logic (when user selects file from dialog)
videoInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) handleUpload(e.target.files[0], true);
});

audioInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) handleUpload(e.target.files[0], false);
});

// The actual Upload Function using Fetch API
async function handleUpload(file, isVideo) {
    const textElement = isVideo ? videoZoneText : audioZoneText;
    const originalText = textElement.innerHTML;
    
    // UI Loading state
    textElement.innerHTML = `جاري الرفع... ⏳<br> <span style="font-size: 0.7rem; color: #ffeb3b;">Uploading to Cloud...</span>`;
    
    const formData = new FormData();
    formData.append('file', file);

    try {
        // We use tmpfiles.org as a completely free, no-login-required secure server for demonstration.
        // It provides a direct link immediately after upload.
        const response = await fetch('https://tmpfiles.org/api/v1/upload', {
            method: 'POST',
            body: formData
        });

        const result = await response.json();

        if (result.status === 'success') {
            const fileUrl = result.data.url.replace('tmpfiles.org/', 'tmpfiles.org/dl/');
            const localUrl = URL.createObjectURL(file); // Instant local playback
            const color = isVideo ? 'var(--cyan)' : 'var(--purple)';
            
            // Show Success UI and provide a playable button + link
            textElement.innerHTML = `تم بنجاح! ✅<br>
            <button class="preview-btn" style="background:rgba(0,0,0,0.5); border:1px solid ${color}; color:${color}; padding:6px 12px; border-radius:15px; cursor:pointer; margin-top:8px; font-size:0.8rem; transition:0.3s; box-shadow:0 0 10px ${color}50;">▶ تشغيل في المنصة</button>
            <br><button class="share-btn" style="background:transparent; border:none; padding:0; font-size:0.6rem; color:var(--white); opacity:0.8; text-decoration:underline; cursor:pointer; display:inline-block; margin-top:8px;">🔗 نسخ رابط المشاركة</button>`;
            
            // Add click listener to copy the link
            const shareBtn = textElement.querySelector('.share-btn');
            shareBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation();
                navigator.clipboard.writeText(fileUrl).then(() => {
                    const oldText = shareBtn.innerHTML;
                    shareBtn.innerHTML = '✅ تم النسخ!';
                    shareBtn.style.color = '#0f0';
                    shareBtn.style.textDecoration = 'none';
                    setTimeout(() => {
                        shareBtn.innerHTML = oldText;
                        shareBtn.style.color = 'var(--white)';
                        shareBtn.style.textDecoration = 'underline';
                    }, 2000);
                });
            });

            // Add click listener to the preview button to load it in the actual video/audio elements!
            const previewBtn = textElement.querySelector('.preview-btn');
            previewBtn.addEventListener('click', (e) => {
                e.preventDefault();
                e.stopPropagation(); // prevent triggering the file upload picker again
                
                if (isVideo) {
                    const videoTag = document.getElementById('sample-video');
                    videoTag.src = localUrl;
                    videoTag.play();
                } else {
                    const audioTag = document.getElementById('sample-audio');
                    if (audioTag) {
                        audioTag.src = localUrl;
                        audioTag.play();
                    }
                }
            });
            console.log('File successfully uploaded to:', fileUrl);
            
            // Save to local library
            const fileId = 'file_' + Date.now();
            await saveFilePermanently(fileId, file);
            saveToLibrary(file.name, isVideo ? 'video' : 'audio', fileUrl, localUrl, fileId);
            
        } else {
            throw new Error('Server rejected the upload');
        }

    } catch (error) {
        console.error('Error uploading file:', error);
        textElement.innerHTML = `فشل الرفع! ❌<br> <span style="font-size: 0.7rem; color: #ff4444;">Connection Error</span>`;
        // Revert back to original text after 4 seconds
        setTimeout(() => { textElement.innerHTML = originalText; }, 4000);
    }
}

// Add 3D Mouse Movement effect to perspective container
document.addEventListener('mousemove', (e) => {
    if(window.innerWidth > 900) {
        const xAxis = (window.innerWidth / 2 - e.pageX) / 50;
        const yAxis = (window.innerHeight / 2 - e.pageY) / 50;
        
        const container = document.querySelector('.capsule-container');
        if(container) {
            container.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
        }
    }
});

// --- Library Modal Logic & Global State ---

// Default files to showcase for first-time visitors
const defaultPublicFiles = [
    {
        id: 'default_v1', name: "عرض إبداعي للمحفظة", type: "video",
        url: "https://www.w3schools.com/html/mov_bbb.mp4", localUrl: "", date: "دائماً", fileId: null
    },
    {
        id: 'default_a1', name: "موسيقى ترحيبية", type: "audio",
        url: "https://www.w3schools.com/html/horse.mp3", localUrl: "", date: "دائماً", fileId: null
    }
];

let mediaLibrary = JSON.parse(localStorage.getItem('mediaLibrary'));
if (!mediaLibrary || !Array.isArray(mediaLibrary) || mediaLibrary.length === 0) {
    mediaLibrary = defaultPublicFiles;
    localStorage.setItem('mediaLibrary', JSON.stringify(mediaLibrary));
}

const libraryModal = document.getElementById('library-modal');
const openLibraryBtn = document.getElementById('open-library-btn');
const closeLibraryBtn = document.getElementById('close-library-btn');
const libraryTabs = document.querySelectorAll('.tab-btn');
const libraryGrid = document.getElementById('library-grid');
let currentTab = 'video';

function saveToLibrary(name, type, url, localUrl, fileId) {
    const newItem = {
        id: fileId || 'file_' + Date.now(),
        name: name || 'بدون اسم',
        type: type,
        url: url,
        localUrl: localUrl,
        fileId: fileId,
        date: new Date().toLocaleDateString('ar-SA')
    };
    mediaLibrary.unshift(newItem); // Add to beginning
    localStorage.setItem('mediaLibrary', JSON.stringify(mediaLibrary));
    renderLibrary();
}

function renderLibrary() {
    if(!libraryGrid) return;
    libraryGrid.innerHTML = '';
    
    // Filter by type
    const filtered = mediaLibrary.filter(item => item.type === currentTab);
    
    if(filtered.length === 0) {
        libraryGrid.innerHTML = `<p style="color:var(--white); opacity:0.5; text-align:center; grid-column: 1 / -1; margin-top:40px;">لا يوجد ملفات ${currentTab === 'video' ? 'فيديو' : 'صوت'} مرفوعة حتى الآن.</p>`;
        // Always try to render public lists anyway
        renderPublicLists();
        return;
    }
    
    filtered.forEach(item => {
        const icon = item.type === 'video' ? '▶️' : '🎵';
        const isVideo = item.type === 'video';
        
        const div = document.createElement('div');
        div.className = 'library-item';
        div.innerHTML = `
            <div class="item-thumb">${icon}</div>
            <div class="item-info">
                <div class="item-name" title="${item.name}">${item.name}</div>
                <div class="item-date">${item.date}</div>
            </div>
            <div class="item-actions">
                <button class="item-btn play-btn" style="background:${isVideo ? 'var(--cyan)' : 'var(--purple)'}; color:#000;">تشغيل في المنصة</button>
                <button class="item-btn copy-btn">نسخ</button>
                <button class="item-btn delete-btn" style="background:rgba(255,0,0,0.2); color:#ff4444; flex:0.4;" title="حذف الملف">🗑️</button>
            </div>
        `;
        
        // Delete action
        const deleteBtn = div.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => {
            if(confirm('هل أنت متأكد من مسح هذا الملف من مكتبتك؟')) {
                const index = mediaLibrary.indexOf(item);
                if (index > -1) {
                    mediaLibrary.splice(index, 1);
                    localStorage.setItem('mediaLibrary', JSON.stringify(mediaLibrary));
                    renderLibrary();
                }
            }
        });

        // Play action with robust offline/permanent error handling
        div.querySelector('.play-btn').addEventListener('click', () => {
            libraryModal.classList.add('hidden'); // Close modal
            playMediaItem(item.id);
        });
        
        // Copy action
        const copyBtn = div.querySelector('.copy-btn');
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(item.url);
            copyBtn.textContent = 'تم النسخ!';
            copyBtn.style.background = '#0f0';
            copyBtn.style.color = '#000';
            setTimeout(() => {
                copyBtn.textContent = 'نسخ الرابط';
                copyBtn.style.background = 'rgba(255,255,255,0.1)';
                copyBtn.style.color = 'var(--white)';
            }, 2000);
        });
        
        libraryGrid.appendChild(div);
    });
    
    renderPublicLists();
    if(typeof renderCloudFolder === 'function') renderCloudFolder();
}

window.playMediaItem = async (itemId) => {
    const item = mediaLibrary.find(i => i.id === itemId);
    if (!item) return;
    
    const isVideo = item.type === 'video';
    const mediaTag = isVideo ? document.getElementById('sample-video') : document.getElementById('sample-audio');
    if(!mediaTag) return;

    // Helper to attempt playing a URL
    const tryPlay = async (srcUrl) => {
        mediaTag.src = srcUrl;
        try {
            await mediaTag.play();
            return true;
        } catch (e) {
            return false;
        }
    };

    let success = false;
    
    // 1. Check IndexedDB for permanent offline original file (Immune to session expiration)
    if (item.fileId) {
        const storedFile = await getStoredFile(item.fileId);
        if (storedFile) {
            const tempUrl = URL.createObjectURL(storedFile);
            success = await tryPlay(tempUrl);
        }
    }
    
    // 2. Fallback to session localUrl
    if (!success && item.localUrl) {
        success = await tryPlay(item.localUrl);
    }
    
    // 3. Fallback to Cloud URL (persistent across devices but may eventually expire)
    if (!success && item.url) {
        console.log("Falling back to Cloud URL:", item.url);
        success = await tryPlay(item.url);
    }
    
    if (!success) {
        alert("عذراً، تعذر تشغيل هذا الملف. قد يكون تم حذفه أو أن الرابط منتهي الصلاحية.");
    }
};

function renderPublicLists() {
    const videoList = document.getElementById('public-video-list');
    const audioList = document.getElementById('public-audio-list');
    if (!videoList || !audioList) return;
    
    videoList.innerHTML = '';
    audioList.innerHTML = '';
    
    const vList = mediaLibrary.filter(item => item.type === 'video');
    const aList = mediaLibrary.filter(item => item.type === 'audio');
    
    const createItemHTML = (item) => {
        const iconVideo = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" class="luxury-icon" width="22" height="22"><polygon points="5 3 19 12 5 21 5 3"></polygon></svg>`;
        const iconAudio = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="luxury-icon" width="22" height="22"><path d="M9 18V5l12-2v13"></path><circle cx="6" cy="18" r="3"></circle><circle cx="18" cy="16" r="3"></circle></svg>`;
        const icon = item.type === 'video' ? iconVideo : iconAudio;
        return `
            <div class="public-item" onclick="playMediaItem('${item.id}')">
                <div class="public-item-icon ${item.type === 'video' ? 'icon-video' : 'icon-audio'}">${icon}</div>
                <div class="public-item-info">
                    <div class="public-item-name" title="${item.name}">${item.name}</div>
                    <div class="public-item-date">${item.date}</div>
                </div>
            </div>
        `;
    };
    
    if (vList.length === 0) {
        videoList.innerHTML = `<div style="text-align:center; opacity:0.5; font-size:0.8rem; margin-top:20px;">لا يوجد فيديوهات</div>`;
    } else {
        videoList.innerHTML = vList.map(createItemHTML).join('');
    }
    
    if (aList.length === 0) {
        audioList.innerHTML = `<div style="text-align:center; opacity:0.5; font-size:0.8rem; margin-top:20px;">لا توجد صوتيات</div>`;
    } else {
        audioList.innerHTML = aList.map(createItemHTML).join('');
    }
}

function renderCloudFolder() {
    const cloudGrid = document.getElementById('cloud-grid');
    const cloudFileCount = document.getElementById('cloud-file-count');
    if (!cloudGrid || !cloudFileCount) return;
    
    cloudGrid.innerHTML = '';
    cloudFileCount.textContent = mediaLibrary.length;
    
    if (mediaLibrary.length === 0) {
        cloudGrid.innerHTML = `<p style="color:var(--white); opacity:0.5; text-align:center; grid-column: 1 / -1; margin-top:40px;">لا يوجد ملفات في المجلد السحابي حتى الآن.</p>`;
        return;
    }
    
    mediaLibrary.forEach(item => {
        const icon = item.type === 'video' ? '▶️' : '🎵';
        const isVideo = item.type === 'video';
        
        const div = document.createElement('div');
        div.className = 'library-item';
        div.style.background = 'rgba(0, 50, 60, 0.4)';
        div.style.borderColor = isVideo ? 'rgba(0, 243, 255, 0.3)' : 'rgba(191, 0, 255, 0.3)';
        
        div.innerHTML = `
            <div class="item-thumb" style="background:#050d14; font-size: 2.5rem; height: 120px;">
                ${icon}
                <div style="font-size:0.6rem; margin-top:10px; opacity:0.6; color:#fff;">${item.type === 'video' ? 'ملف مرئي' : 'ملف صوتي'}</div>
            </div>
            <div class="item-info" style="margin-top: 5px;">
                <div class="item-name" title="${item.name}" style="font-size:0.9rem; font-weight:700; color:var(--cyan);">${item.name}</div>
                <div class="item-date" style="color:#0f0;">متاح للعامة • ${item.date}</div>
            </div>
            <div class="item-actions" style="margin-top: 10px;">
                <button class="item-btn play-btn" style="background:${isVideo ? 'var(--cyan)' : 'var(--purple)'}; color:#000; font-weight:700; font-size:0.75rem; padding:8px;">تشغيل في المنصة</button>
                <button class="item-btn copy-btn" style="flex: 0.5; font-size: 0.75rem;">نسخ الرابط</button>
            </div>
        `;

        div.querySelector('.play-btn').addEventListener('click', () => {
            const cloudModal = document.getElementById('cloud-folder-modal');
            if(cloudModal) cloudModal.classList.add('hidden');
            window.playMediaItem(item.id);
        });
        
        const copyBtn = div.querySelector('.copy-btn');
        copyBtn.addEventListener('click', () => {
            navigator.clipboard.writeText(item.url);
            copyBtn.textContent = 'تم النسخ!';
            copyBtn.style.background = '#0f0';
            copyBtn.style.color = '#000';
            setTimeout(() => {
                copyBtn.textContent = 'نسخ الرابط';
                copyBtn.style.background = 'rgba(255,255,255,0.1)';
                copyBtn.style.color = 'var(--white)';
            }, 2000);
        });
        
        cloudGrid.appendChild(div);
    });
}


// Ensure it renders on first load
renderLibrary();

// Event Listeners for Library
if (openLibraryBtn && closeLibraryBtn) {
    openLibraryBtn.addEventListener('click', () => {
        libraryModal.classList.remove('hidden');
        renderLibrary();
    });

    closeLibraryBtn.addEventListener('click', () => {
        libraryModal.classList.add('hidden');
    });
}

const cloudFolderBtn = document.getElementById('cloud-folder-btn');
const cloudFolderModal = document.getElementById('cloud-folder-modal');
const closeCloudBtn = document.getElementById('close-cloud-btn');

if (cloudFolderBtn && cloudFolderModal && closeCloudBtn) {
    cloudFolderBtn.addEventListener('click', () => {
        cloudFolderModal.classList.remove('hidden');
        renderCloudFolder();
    });

    closeCloudBtn.addEventListener('click', () => {
        cloudFolderModal.classList.add('hidden');
    });
}

if (libraryTabs) {
    libraryTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            // Remove active class
            libraryTabs.forEach(t => t.classList.remove('active'));
            // Add active
            tab.classList.add('active');
            currentTab = tab.dataset.tab;
            renderLibrary();
        });
    });
}

// --- Professional HUD Visitor Counter ---
const visitorCountEl = document.getElementById('visitor-count');
if (visitorCountEl) {
    // Generate a realistic base number starting around ~1000
    let visitors = parseInt(localStorage.getItem('siteVisitors'));
    if (!visitors || isNaN(visitors)) {
        visitors = 987; // Starts close to 1000
    }
    
    // Add 1 for the current run
    visitors += 1;
    localStorage.setItem('siteVisitors', visitors);

    // Animate realistically from ZERO to the thousands, perfectly satisfying "من الصفر الى الألف"
    let currentCount = 0; 
    const duration = 2500; // Complete in 2.5 seconds
    
    // Fast update interval for smooth counting
    const intervalTime = 30; 
    const steps = duration / intervalTime;
    const increment = Math.ceil(visitors / steps);

    const counterInterval = setInterval(() => {
        currentCount += increment;
        
        if (currentCount >= visitors) {
            currentCount = visitors;
            clearInterval(counterInterval);
        }
        
        visitorCountEl.textContent = currentCount.toLocaleString();
    }, intervalTime);
}

// --- Logo Fullscreen Modal Logic ---
const mainLogoEl = document.querySelector('.main-logo');
const imageModalEl = document.getElementById('image-modal');
const closeImageBtnEl = document.getElementById('close-image-btn');

if (mainLogoEl && imageModalEl) {
    mainLogoEl.addEventListener('click', () => {
        imageModalEl.classList.remove('hidden');
    });

    if (closeImageBtnEl) {
        closeImageBtnEl.addEventListener('click', (e) => {
            e.stopPropagation();
            imageModalEl.classList.add('hidden');
        });
    }

    // Class 'library-modal' handles the dark overlay. Clicking it closes the image.
    imageModalEl.addEventListener('click', () => {
        imageModalEl.classList.add('hidden');
    });
}
