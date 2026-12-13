# Mobile Access Guide (Android & iOS over Local Wi-Fi)

Opening `http://localhost:8000` on your phone refers to the phone itself, not your laptop. To open the website on your Android phone, the server must listen on `0.0.0.0` and you must connect using your laptop's local Wi-Fi IP address.

## Step 1: Start the Development Server
Run the included server script from the project folder:
```powershell
python serve.py
```
This binds to `0.0.0.0:8000` and automatically prints both your `localhost` URL and your `Phone / Wi-Fi URL` (for example, `http://192.168.1.15:8000`).

## Step 2: Find Your Laptop's Local IP Address (Manual Check)
If you want to verify it manually on Windows:
1. Open PowerShell or Command Prompt.
2. Run:
   ```powershell
   ipconfig
   ```
3. Look under **Wireless LAN adapter Wi-Fi** for **IPv4 Address** (e.g., `192.168.1.15`).

## Step 3: Connect Both Devices to the Same Wi-Fi
Make sure your laptop and your Android phone are connected to the **exact same Wi-Fi network** (not mobile data, and not a guest network with client isolation).

## Step 4: Open on Your Android Phone
1. Open Chrome on your Android phone.
2. Type the URL printed by `serve.py`, such as:
   `http://192.168.1.15:8000`
3. Press Enter.

## Step 5: If Windows Firewall Blocks the Connection
If the page times out on your phone:
1. Open **Windows Security → Firewall & network protection → Allow an app through firewall** (or run PowerShell as Administrator to allow port `8000` temporarily):
   ```powershell
   New-NetFirewallRule -DisplayName "Calculus Explorer 8000" -Direction Inbound -Protocol TCP -LocalPort 8000 -Action Allow
   ```
2. Make sure your Wi-Fi network profile in Windows Settings is set to **Private** (not Public).
3. Alternatively, deploy to **GitHub Pages** (see `GitHub_Pages_Deployment.md`) to open the site over a public HTTPS link without needing localhost.
