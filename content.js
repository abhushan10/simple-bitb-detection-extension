/**
 * BITB Shield - content.js
 * Core detection engine for Browser-in-the-Browser phishing attacks.
 */

console.time("BITB_Scan");

const THRESHOLD = 80;
let lastScanTime = 0;
let threatDetected = false;

/**
 * Heuristic Scan Function
 */
function scanForBITB() {
    const startTime = performance.now();
    let score = 0;
    const evidence = [];

    // Select all potential containers
    const candidates = Array.from(document.querySelectorAll('div, iframe, section'));

    candidates.forEach(el => {
        const style = window.getComputedStyle(el);
        const zIndex = parseInt(style.zIndex) || 0;
        const rect = el.getBoundingClientRect();
        
        // Skip small elements
        if (rect.width < 200 || rect.height < 200) return;

        let elementScore = 0;
        let elementEvidence = [];

        // 1. Viewport Entrapment Rule (+50)
        // Real popups are separate windows; fake ones are trapped in the DOM.
        const isTrapped = (
            rect.left >= 0 &&
            rect.top >= 0 &&
            rect.right <= window.innerWidth &&
            rect.bottom <= window.innerHeight
        );
        if (isTrapped && (style.position === 'fixed' || style.position === 'absolute')) {
            elementScore += 50;
            elementEvidence.push("Viewport Entrapment: Element strictly bounded by browser tab");
        }

        // 2. Suspicious Mimicry Rule (+30)
        // Check for specific class names or visual mimicry in text
        const suspiciousClasses = ['title-bar', 'address-bar', 'mac-window', 'window-controls', 'browser-ui', 'chrome-header'];
        const hasSuspiciousClass = suspiciousClasses.some(cls => el.classList.contains(cls) || el.innerHTML.includes(cls));
        const hasFakeURL = /https?:\/\/[^\s]+/.test(el.innerText) || el.innerText.includes("chrome-extension://");
        
        if (hasSuspiciousClass || hasFakeURL) {
            elementScore += 30;
            elementEvidence.push("Visual Mimicry: Detected OS/Browser UI classes or fake URL strings");
        }

        // 3. High Z-Index Iframe Rule (+20)
        if (el.tagName.toLowerCase() === 'iframe' && zIndex > 9000) {
            elementScore += 20;
            elementEvidence.push("High Z-Index Iframe: Possible credential interception layer");
        }

        // Keep the highest score found among candidates
        if (elementScore > score) {
            score = elementScore;
            evidence.push(...elementEvidence);
        }
    });

    const endTime = performance.now();
    lastScanTime = endTime - startTime;

    // --- Styled Logging for Research ---
    const isThreat = score >= THRESHOLD;
    const decision = isThreat ? "CRITICAL THREAT DETECTED" : "SAFE / NO THREAT";
    const statusColor = isThreat ? "#ff4d4d" : "#10b981"; // Red vs Green

    console.log(
        `%c BITB SHIELD SCAN REPORT \n` +
        `%c------------------------------------------------\n` +
        `%c Execution Time: %c ${lastScanTime.toFixed(2)}ms \n` +
        `%c Probability Score: %c ${score}/100 \n` +
        `%c Final Decision: %c ${decision} \n` +
        `%c------------------------------------------------`,
        "color: #4f46e5; font-weight: 800; font-size: 14px;",
        "color: #555;",
        "color: #999;", "color: #fff; font-weight: 600;",
        "color: #999;", `color: ${statusColor}; font-weight: 800;`,
        "color: #999;", `color: ${statusColor}; font-weight: 800; font-size: 12px;`,
        "color: #555;"
    );

    if (evidence.length > 0) {
        console.table(evidence.map(e => ({ "Detection Evidence": e })));
    }

    console.timeEnd("BITB_Scan");

    // Report to storage for popup
    chrome.storage.local.set({
        lastScanResult: {
            score,
            time: lastScanTime,
            timestamp: Date.now(),
            evidence
        }
    });

    if (score >= THRESHOLD && !threatDetected) {
        triggerAlert(evidence);
    }
}

/**
 * Trigger Critical Warning Overlay
 */
function triggerAlert(evidence) {
    threatDetected = true;
    
    // Create Overlay
    const overlay = document.createElement('div');
    overlay.id = 'bitb-shield-overlay';
    overlay.innerHTML = `
        <div class="bitb-alert-content">
            <div class="bitb-warning-icon">⚠️</div>
            <h1>CRITICAL ALERT</h1>
            <p>Browser-in-the-Browser (BITB) Phishing Attack Detected.</p>
            <div class="bitb-evidence">
                <strong>Reasons:</strong>
                <ul>${evidence.map(e => `<li>${e}</li>`).join('')}</ul>
            </div>
            <p class="bitb-instruction">This page is attempting to mimic a secure login window. Do not enter any credentials.</p>
            <div class="bitb-actions">
                <button id="bitb-close-tab" class="bitb-btn-danger">Close Dangerous Tab</button>
                <button id="bitb-dismiss" class="bitb-btn-secondary">Dismiss Risk (Not Recommended)</button>
            </div>
        </div>
    `;

    document.body.appendChild(overlay);

    // Event Listeners
    document.getElementById('bitb-close-tab').addEventListener('click', () => {
        chrome.runtime.sendMessage({ action: "closeTab" });
    });

    document.getElementById('bitb-dismiss').addEventListener('click', () => {
        overlay.remove();
        // Don't re-trigger for this session
        sessionStorage.setItem('bitb_dismissed', 'true');
    });
}

// Run initial scan
if (sessionStorage.getItem('bitb_dismissed') !== 'true') {
    // Small delay to ensure dynamic frames are loaded
    setTimeout(scanForBITB, 1000);
}

// Watch for DOM mutations (new iframes being added)
const observer = new MutationObserver((mutations) => {
    if (threatDetected || sessionStorage.getItem('bitb_dismissed') === 'true') return;
    
    let shouldScan = false;
    for (const mutation of mutations) {
        if (mutation.addedNodes.length) {
            shouldScan = true;
            break;
        }
    }
    
    if (shouldScan) {
        // Debounce scan
        clearTimeout(window.bitbScanTimeout);
        window.bitbScanTimeout = setTimeout(scanForBITB, 500);
    }
});

observer.observe(document.body, { childList: true, subtree: true });
