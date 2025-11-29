// Random Wallpaper Generator - Main JavaScript

// DOM Elements
const randomBtn = document.getElementById('random-btn');
const downloadBtn = document.getElementById('download-btn');
const wallpaperContainer = document.getElementById('wallpaper-container');
const wallpaperImage = document.getElementById('wallpaper-image');
const photographerCredit = document.getElementById('photographer-credit');
const wallpaperDimensions = document.getElementById('wallpaper-dimensions');
const loading = document.getElementById('loading');
const error = document.getElementById('error');
const placeholder = document.getElementById('placeholder');

// State
let currentWallpaperUrl = '';
let currentPhotographerName = '';
let currentPhotographerUrl = '';

// Initialize
document.addEventListener('DOMContentLoaded', function() {
    console.log('Random Wallpaper Generator loaded!');
    
    // Event Listeners
    randomBtn.addEventListener('click', getRandomWallpaper);
    downloadBtn.addEventListener('click', downloadWallpaper);
});

// Fetch Random Wallpaper
async function getRandomWallpaper() {
    try {
        // Show loading state
        showLoading();
        
        // Disable buttons during loading
        randomBtn.disabled = true;
        downloadBtn.disabled = true;
        
        // Using Picsum Photos API (free, no key needed, reliable)
        await fetchFromPicsumAPI();
        
    } catch (err) {
        console.error('Error fetching wallpaper:', err);
        showError();
    } finally {
        // Re-enable buttons
        randomBtn.disabled = false;
    }
}

// Fetch from Picsum Photos API
async function fetchFromPicsumAPI() {
    // Generate random dimensions for variety
    const width = 1920;
    const height = 1080;
    
    // Generate random image ID (Picsum has images from 0 to 1000+)
    const randomId = Math.floor(Math.random() * 1000);
    
    // Add timestamp and blur parameter for variety
    const timestamp = new Date().getTime();
    const imageUrl = `https://picsum.photos/id/${randomId}/${width}/${height}?t=${timestamp}`;
    
    // First, fetch the image info to get photographer details
    try {
        const infoResponse = await fetch(`https://picsum.photos/id/${randomId}/info`);
        const imageInfo = await infoResponse.json();
        
        // Store photographer info
        currentPhotographerName = imageInfo.author || 'Picsum Photos';
        currentPhotographerUrl = imageInfo.url || 'https://picsum.photos';
        
    } catch (infoErr) {
        console.log('Could not fetch image info, using defaults');
        currentPhotographerName = 'Picsum Photos';
        currentPhotographerUrl = 'https://picsum.photos';
    }
    
    // Create a new image to preload
    const img = new Image();
    
    return new Promise((resolve, reject) => {
        img.onload = function() {
            currentWallpaperUrl = imageUrl;
            
            // Display the wallpaper
            displayWallpaper(imageUrl, width, height);
            resolve();
        };
        
        img.onerror = function(err) {
            console.error('Image load error:', err);
            // Try with a different random ID
            const fallbackId = Math.floor(Math.random() * 100);
            const fallbackUrl = `https://picsum.photos/id/${fallbackId}/${width}/${height}?t=${timestamp}`;
            
            img.onerror = function() {
                reject(new Error('Failed to load image after retry'));
            };
            
            img.src = fallbackUrl;
            currentWallpaperUrl = fallbackUrl;
        };
        
        img.src = imageUrl;
    });
}

// Display Wallpaper
function displayWallpaper(imageUrl, width, height) {
    // Hide loading and error
    loading.classList.add('hidden');
    error.classList.add('hidden');
    placeholder.classList.add('hidden');
    
    // Set image source
    wallpaperImage.src = imageUrl;
    
    // Update photographer credit
    photographerCredit.innerHTML = `📸 Foto oleh <a href="${currentPhotographerUrl}" target="_blank" rel="noopener">${currentPhotographerName}</a> di Picsum Photos`;
    
    // Update dimensions
    wallpaperDimensions.textContent = `📐 Dimensi: ${width} × ${height}`;
    
    // Show wallpaper container
    wallpaperContainer.classList.remove('hidden');
    
    // Enable download button
    downloadBtn.classList.remove('hidden');
    downloadBtn.disabled = false;
}

// Download Wallpaper
async function downloadWallpaper() {
    if (!currentWallpaperUrl) {
        alert('Tidak ada wallpaper untuk diunduh. Silakan muat wallpaper terlebih dahulu.');
        return;
    }
    
    try {
        downloadBtn.disabled = true;
        downloadBtn.textContent = '⏳ Mengunduh...';
        
        // Fetch the image with no-cors mode for cross-origin
        const response = await fetch(currentWallpaperUrl);
        
        if (!response.ok) {
            throw new Error('Failed to fetch image');
        }
        
        const blob = await response.blob();
        
        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `wallpaper-${Date.now()}.jpg`;
        
        // Trigger download
        document.body.appendChild(link);
        link.click();
        
        // Cleanup
        setTimeout(() => {
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        }, 100);
        
        // Reset button
        downloadBtn.textContent = '⬇️ Unduh Wallpaper';
        downloadBtn.disabled = false;
        
        // Show success message
        showSuccessMessage();
        
    } catch (err) {
        console.error('Error downloading wallpaper:', err);
        
        // Fallback: open image in new tab if download fails
        window.open(currentWallpaperUrl, '_blank');
        
        downloadBtn.textContent = '⬇️ Unduh Wallpaper';
        downloadBtn.disabled = false;
        
        alert('Download otomatis gagal. Gambar dibuka di tab baru. Klik kanan dan pilih "Save Image As" untuk mengunduh.');
    }
}

// Show Loading State
function showLoading() {
    placeholder.classList.add('hidden');
    error.classList.add('hidden');
    wallpaperContainer.classList.add('hidden');
    downloadBtn.classList.add('hidden');
    loading.classList.remove('hidden');
}

// Show Error State
function showError() {
    loading.classList.add('hidden');
    placeholder.classList.add('hidden');
    wallpaperContainer.classList.add('hidden');
    downloadBtn.classList.add('hidden');
    error.classList.remove('hidden');
}

// Show Success Message
function showSuccessMessage() {
    const originalText = downloadBtn.textContent;
    downloadBtn.textContent = '✅ Berhasil Diunduh!';
    
    setTimeout(() => {
        downloadBtn.textContent = originalText;
    }, 2000);
}

// Keyboard Shortcuts
document.addEventListener('keydown', function(e) {
    // Press 'R' for random wallpaper
    if (e.key === 'r' || e.key === 'R') {
        if (!randomBtn.disabled) {
            getRandomWallpaper();
        }
    }
    
    // Press 'D' for download
    if (e.key === 'd' || e.key === 'D') {
        if (!downloadBtn.disabled && !downloadBtn.classList.contains('hidden')) {
            downloadWallpaper();
        }
    }
});