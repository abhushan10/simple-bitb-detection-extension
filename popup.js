/**
 * BITB Shield - popup.js
 * Dashboard logic for displaying scan results.
 */

document.addEventListener('DOMContentLoaded', () => {
    updateDashboard();
    
    // Listen for storage changes to update live
    chrome.storage.onChanged.addListener((changes) => {
        if (changes.lastScanResult) {
            updateDashboard();
        }
    });
});

async function updateDashboard() {
    const data = await chrome.storage.local.get(['lastScanResult']);
    const result = data.lastScanResult;

    const statusContainer = document.getElementById('status-container');
    const statusBadge = document.getElementById('status-badge');
    const statusText = document.getElementById('status-text');
    const scanLatency = document.getElementById('scan-latency');
    const heuristicScore = document.getElementById('heuristic-score');
    const threatInfo = document.getElementById('threat-info');

    if (result) {
        // Update Latency
        scanLatency.textContent = result.time.toFixed(2);
        
        // Update Score
        heuristicScore.textContent = result.score;

        // Determine Status
        if (result.score >= 80) {
            statusContainer.className = 'status-card status-threat';
            statusBadge.textContent = 'Threat Detected';
            statusText.textContent = 'Phishing Alert';
            threatInfo.style.display = 'block';
        } else if (result.score >= 40) {
            statusContainer.className = 'status-card status-threat'; // Use threat style for warning
            statusBadge.textContent = 'Warning';
            statusBadge.style.color = '#fbbf24';
            statusBadge.style.background = 'rgba(251, 191, 36, 0.1)';
            statusText.textContent = 'Suspicious Activity';
            threatInfo.style.display = 'none';
        } else {
            statusContainer.className = 'status-card status-safe';
            statusBadge.textContent = 'Protected';
            statusText.textContent = 'System Secure';
            threatInfo.style.display = 'none';
        }
    } else {
        // Default state if no scan has run yet
        scanLatency.textContent = '0.00';
        heuristicScore.textContent = '0';
    }
}
