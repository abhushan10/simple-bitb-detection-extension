# 🛡️ BITB Shield - Browser-in-the-Browser Detection

**BITB Shield** is a high-performance Chrome Extension (Manifest V3) designed to detect and block "Browser-in-the-Browser" (BITB) phishing attacks. It uses advanced DOM heuristics to identify fake operating system windows trapped within the browser tab.

---

## 🚀 Key Features

- **🔍 Heuristic Scoring Engine**: Evaluates pages in real-time based on architectural limitations of BITB attacks.
- **⚡ Ultra-Low Latency**: Scans complete in under **150ms** (typically 10-30ms), ensuring zero impact on browsing performance.
- **🚨 Critical Alert Overlay**: Immediately blocks interaction with suspected phishing pages using a premium dark-themed warning UI.
- **📊 Research Dashboard**: A clean, modern popup dashboard showing safety status, last scan latency, and probability scores.
- **🔬 Styled Console Logs**: Detailed, color-coded metrics logged directly to the Chrome DevTools console for researchers and security audits.

---

## 🛠️ Detection Heuristics (Weighted Scoring)

The extension calculates a **Phishing Probability Score (0-100)** based on the following rules:

1.  **Viewport Entrapment (+50 pts)**: Detects large fixed/absolute elements that are strictly bounded by `window.innerWidth` and `window.innerHeight`. Real OS popups can exist outside these bounds; BITB windows cannot.
2.  **Visual Mimicry (+30 pts)**: Scans for suspicious OS-style classes (`title-bar`, `mac-window`, `address-bar`) and fake URL strings (e.g., `https://` inside the DOM).
3.  **High Z-Index Iframe (+20 pts)**: Identifies iframes with a z-index > 9000, commonly used as the credential interception layer in BITB kits.

**Threat Threshold**: A score of **80 or higher** triggers the critical warning overlay.

---

## 📦 Installation

1.  Clone this repository or download the source code.
2.  Open Google Chrome and navigate to `chrome://extensions/`.
3.  Enable **Developer mode** (toggle in the top right).
4.  Click **Load unpacked**.
5.  Select the project folder.

---

## 🧪 Testing the Extension

You can safely test the detection logic using the included simulation tool:

1.  Open `test-bitb.html` in Chrome.
2.  Click the **"Sign in with Google"** button.
3.  Observe the extension immediately triggering the alert overlay.
4.  Open **Chrome DevTools (F12)** -> **Console** to see the styled scan report.
5.  Click the extension icon to view the dashboard metrics.

---

## 📸 Research Screenshots

The extension is designed for security research. The console output is styled for clarity:

```text
 BITB SHIELD SCAN REPORT 
------------------------------------------------
 Execution Time:  12.45ms 
 Probability Score:  80/100 
 Final Decision:  CRITICAL THREAT DETECTED 
------------------------------------------------
```

---

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

---

**Built with ❤️ for a safer web.**
