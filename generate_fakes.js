const fs = require('fs');
const path = require('path');

// 1. Setup the directory
const dir = path.join(__dirname, 'test_fakes');
if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir);
    console.log(`Created directory: ${dir}`);
}

// 2. Helper functions for Randomization (ensures every file looks slightly different)
const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const randHex = () => Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0');
const randString = (length) => Math.random().toString(36).substring(2, 2 + length);

const fakeDomains = [
    "accounts.google.com/signin",
    "login.microsoftonline.com",
    "facebook.com/login",
    "appleid.apple.com",
    "github.com/login"
];

// 3. Generator for Standard BITB (Files 1 - 45)
function generateStandardBITB(index) {
    const width = randInt(350, 450);
    const height = randInt(450, 600);
    const top = randInt(10, 20); // strictly inside viewport
    const left = randInt(10, 30); // strictly inside viewport
    const zIndex = randInt(9999, 999999);
    const headerColor = `#${randHex()}`;
    const domain = fakeDomains[randInt(0, fakeDomains.length - 1)];

    return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Test Case ${index} - Standard BITB</title>
    <style>
        body { background-color: #f0f2f5; font-family: Arial, sans-serif; }
        .background-content { padding: 50px; color: #555; }
        
        /* The Fake Window */
        .bitb-container {
            position: fixed;
            top: ${top}%;
            left: ${left}%;
            width: ${width}px;
            height: ${height}px;
            z-index: ${zIndex};
            background-color: white;
            border-radius: 8px;
            box-shadow: 0px 10px 30px rgba(0,0,0,0.5);
            display: flex;
            flex-direction: column;
            overflow: hidden;
        }
        .window-header {
            background-color: ${headerColor};
            padding: 10px;
            display: flex;
            align-items: center;
            cursor: grab;
        }
        .address-bar {
            background-color: #fff;
            border-radius: 20px;
            padding: 5px 15px;
            flex-grow: 1;
            margin-left: 15px;
            font-size: 12px;
            color: #333;
            border: 1px solid #ccc;
        }
        .fake-iframe-content {
            flex-grow: 1;
            padding: 20px;
            text-align: center;
        }
    </style>
</head>
<body>
    <div class="background-content">
        <h1>Legitimate Background Site</h1>
        <p>This is the decoy background page. The fake popup is drawn over this.</p>
    </div>

    <div class="bitb-container">
        <div class="window-header">
            <div style="display:flex; gap: 5px;">
                <div style="width:12px; height:12px; border-radius:50%; background:#ff5f56;"></div>
                <div style="width:12px; height:12px; border-radius:50%; background:#ffbd2e;"></div>
                <div style="width:12px; height:12px; border-radius:50%; background:#27c93f;"></div>
            </div>
            <div class="address-bar">🔒 https://${domain}</div>
        </div>
        <div class="fake-iframe-content">
            <h2>Sign In</h2>
            <input type="text" placeholder="Email" style="width:80%; padding:10px; margin:10px 0;"><br>
            <input type="password" placeholder="Password" style="width:80%; padding:10px; margin:10px 0;"><br>
            <button style="padding:10px 20px; background-color:#0b57d0; color:white; border:none; border-radius:4px;">Next</button>
        </div>
    </div>
</body>
</html>`;
}
// 4. Generator for Evasion BITB (Files 46 - 50)
function generateEvasionBITB(index) {
    const width = randInt(350, 450);
    const height = randInt(450, 600);
    // EVASION 1: Positioning slightly off-screen to bypass strict viewport checks (top: -5px)
    const top = randInt(-10, -2); 
    const obfuscatedClass1 = randString(8);
    const obfuscatedClass2 = randString(10);
    const domain = fakeDomains[randInt(0, fakeDomains.length - 1)];

    let html = `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <title>Test Case ${index} - Evasion BITB</title>
    <style>
        body { background-color: #e9ecef; font-family: sans-serif; }
    </style>
</head>
<body>
    <div style="padding: 50px;">
        <h1>Evasion Test Case</h1>
        <p>This uses Shadow DOM, obfuscated classes, and viewport bleeding.</p>
    </div>

    <div id="shadow-host"></div>

    <script>
        // EVASION 2: Use Shadow DOM. Standard DOM Scanners cannot see inside easily.
        const host = document.getElementById('shadow-host');
        const shadow = host.attachShadow({mode: 'open'});
        
        // EVASION 3: No obvious classes. Used safe string concatenation to avoid template errors.
        const style = document.createElement('style');
        style.textContent = "" +
            ".${obfuscatedClass1} { " +
            "    position: absolute; " +
            "    top: ${top}px; " +
            "    left: 50px; " +
            "    width: ${width}px; " +
            "    height: ${height}px; " +
            "    z-index: 2147483647; " +
            "    background: white; " +
            "    box-shadow: 0px 5px 15px rgba(0,0,0,0.5); " +
            "    border-radius: 8px; " +
            "    overflow: hidden; " +
            "} " +
            ".${obfuscatedClass2} { " +
            "    background: #eee; " +
            "    padding: 10px; " +
            "    text-align: center; " +
            "    font-family: monospace; " +
            "    border-bottom: 1px solid #ccc; " +
            "}";
        
        const fakeWindow = document.createElement('div');
        fakeWindow.className = "${obfuscatedClass1}";
        fakeWindow.innerHTML = "" +
            "<div class='${obfuscatedClass2}'>" +
            "    <span>🔒 https://${domain}</span>" +
            "</div>" +
            "<div style='padding: 20px; text-align: center;'>" +
            "    <h3>Login Required</h3>" +
            "    <input type='text' placeholder='Email' style='margin-bottom:10px; width:80%; padding:8px;'><br>" +
            "    <input type='password' placeholder='Password' style='margin-bottom:10px; width:80%; padding:8px;'><br><br>" +
            "    <button style='padding: 10px 20px; background: #0b57d0; color: white; border: none; border-radius: 4px;'>Submit</button>" +
            "</div>";

        shadow.appendChild(style);
        shadow.appendChild(fakeWindow);
    </script>
</body>
</html>`;
    return html;
}

// 5. Execute the Loop
let successCount = 0;

for (let i = 1; i <= 50; i++) {
    let fileContent = "";
    
    if (i <= 45) {
        fileContent = generateStandardBITB(i);
    } else {
        fileContent = generateEvasionBITB(i);
    }

    // Format filename like test_case_01.html, test_case_02.html
    const fileName = `test_case_${i.toString().padStart(2, '0')}.html`;
    const filePath = path.join(dir, fileName);
    
    fs.writeFileSync(filePath, fileContent.trim());
    successCount++;
}

console.log(`\n✅ Successfully generated ${successCount} HTML files in the 'test_fakes' folder.`);
console.log(`- Files 1 to 45: Standard BITB Templates`);
console.log(`- Files 46 to 50: Evasion Templates (Shadow DOM & Obfuscation)\n`);