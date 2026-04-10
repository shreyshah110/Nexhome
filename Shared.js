/* ═══════════════════════════════════════════════════
   NexHome — shared.js  v2.0
   Auth, devices, theme, profile, settings, payment,
   notifications, security log, toast, navbar
═══════════════════════════════════════════════════ */
'use strict';

// ── AUTH GUARD ──────────────────────────────────────
function getLoggedInUser() {
  try {
    const raw = sessionStorage.getItem('nexhome_user');
    return raw ? JSON.parse(raw) : null;
  } catch(e) { return null; }
}
function requireLogin() {
  if (!getLoggedInUser()) { window.location.href = 'login.html'; return false; }
  return true;
}

// ── THEME SYSTEM ─────────────────────────────────────
const THEMES = {
  dark:  { '--bg':'#0a0c12','--bg2':'#10131c','--bg3':'#161a27','--surface':'#1c2133','--surface2':'#232a3e','--border':'rgba(255,255,255,0.07)','--text':'#e8ecf4','--text2':'#8b95b0','--text3':'#5a6480','--accent':'#4f8cff','--accent2':'#7c5cfc','--accent3':'#00e5a0','--warn':'#ff6b35' },
  light: { '--bg':'#f4f6fb','--bg2':'#edf0f8','--bg3':'#e4e8f4','--surface':'#ffffff','--surface2':'#f0f3fa','--border':'rgba(0,0,0,0.08)','--text':'#1a1f30','--text2':'#5a6280','--text3':'#9099b8','--accent':'#3a78f2','--accent2':'#6b4ef5','--accent3':'#00b884','--warn':'#e05a25' },
  ocean: { '--bg':'#040d1a','--bg2':'#071426','--bg3':'#0a1c32','--surface':'#0d2440','--surface2':'#122c4e','--border':'rgba(0,200,255,0.08)','--text':'#d6f0ff','--text2':'#6aaed4','--text3':'#3a7090','--accent':'#00c8ff','--accent2':'#006eff','--accent3':'#00ffd0','--warn':'#ff6040' },
  neon:  { '--bg':'#080810','--bg2':'#0c0c18','--bg3':'#101020','--surface':'#14142a','--surface2':'#1c1c38','--border':'rgba(180,0,255,0.10)','--text':'#f0e8ff','--text2':'#9080c0','--text3':'#5040a0','--accent':'#b400ff','--accent2':'#ff0090','--accent3':'#00ffb8','--warn':'#ff4400' },
};

function applyTheme(name) {
  const t = THEMES[name] || THEMES.dark;
  const root = document.documentElement;
  Object.entries(t).forEach(([k,v]) => root.style.setProperty(k, v));
  sessionStorage.setItem('nexhome_theme', name);
  document.querySelectorAll('.theme-option').forEach(el => {
    el.classList.toggle('active', el.dataset.theme === name);
  });
}

function getTheme() { return sessionStorage.getItem('nexhome_theme') || 'dark'; }

// ── SHARED DEVICE STORE ──────────────────────────────
const ICON_MAP = {
  lighting:'fa-solid fa-lightbulb', climate:'fa-solid fa-temperature-half',
  security:'fa-solid fa-shield-halved', entertainment:'fa-solid fa-tv', appliances:'fa-solid fa-blender',
};

function loadDevices() {
  try { const r = sessionStorage.getItem('nexhome_devices'); if (r) return JSON.parse(r); } catch(e) {}
  return [
    {id:1,  name:'Living Room Light',    category:'lighting',      room:'Living Room', on:true},
    {id:2,  name:'Smart Thermostat',     category:'climate',       room:'Living Room', on:true},
    {id:3,  name:'Front Door Camera',    category:'security',      room:'Garage',      on:true},
    {id:4,  name:'Smart TV',             category:'entertainment', room:'Living Room', on:false},
    {id:5,  name:'Bedroom Lamp',         category:'lighting',      room:'Bedroom',     on:false},
    {id:6,  name:'AC Unit',              category:'climate',       room:'Bedroom',     on:true},
    {id:7,  name:'Motion Sensor',        category:'security',      room:'Garage',      on:true},
    {id:8,  name:'Smart Fridge',         category:'appliances',    room:'Kitchen',     on:true},
    {id:9,  name:'Coffee Maker',         category:'appliances',    room:'Kitchen',     on:false},
    {id:10, name:'Bathroom Exhaust Fan', category:'appliances',    room:'Bathroom',    on:false},
    {id:11, name:'Kitchen Light',        category:'lighting',      room:'Kitchen',     on:true},
    {id:12, name:'Office Speaker',       category:'entertainment', room:'Office',      on:false},
  ];
}
function saveDevices(devs) { try { sessionStorage.setItem('nexhome_devices', JSON.stringify(devs)); } catch(e) {} }

let devices = loadDevices();
let nextId = 200;

const ROOMS_DATA = [
  {name:'Living Room',icon:'🛋️'},{name:'Bedroom',icon:'🛏️'},
  {name:'Kitchen',icon:'🍳'},{name:'Bathroom',icon:'🚿'},
  {name:'Garage',icon:'🏠'},{name:'Office',icon:'💼'},
];

// ── UTILS ────────────────────────────────────────────
function showToast(msg, duration = 2600) {
  const t = document.getElementById('toast');
  if (!t) return;
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), duration);
}
function capitalize(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
function escHtml(s) { return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;'); }
function getActiveCount() { return devices.filter(d => d.on).length; }

// ── SECURITY LOG ─────────────────────────────────────
function loadSecurityLog() {
  try { const r = sessionStorage.getItem('nexhome_seclog'); if(r) return JSON.parse(r); } catch(e){}
  return [
    {time:'08:42 AM', msg:'Front door unlocked — James', type:'ok'},
    {time:'07:15 AM', msg:'Motion detected — Garage', type:'warn'},
    {time:'Yesterday', msg:'Security armed — Night Mode', type:'info'},
    {time:'Yesterday', msg:'All windows checked — OK', type:'ok'},
  ];
}
function saveSecurityLog(log) { try { sessionStorage.setItem('nexhome_seclog', JSON.stringify(log)); } catch(e){} }
function addSecurityEvent(msg, type='info') {
  const log = loadSecurityLog();
  const now = new Date();
  const time = now.toLocaleTimeString('en-US',{hour:'2-digit',minute:'2-digit'});
  log.unshift({time, msg, type});
  if(log.length > 30) log.pop();
  saveSecurityLog(log);
}

// ── PROFILE & SETTINGS PANEL ─────────────────────────
function buildProfilePanel() {
  if (document.getElementById('profilePanel')) return;
  const user = getLoggedInUser() || {name:'James Doe', initials:'JD', email:'james@nexhome.io'};

  const panel = document.createElement('div');
  panel.id = 'profilePanel';

  // Settings data
  const settings = loadSettings();

  panel.innerHTML = `
    <div class="profile-panel-inner" id="profilePanelInner">

      <!-- MAIN VIEW -->
      <div id="ppView-main">
        <div class="profile-top">
          <div class="profile-avatar-lg" id="ppAvatarLg">${escHtml(user.initials||'JD')}</div>
          <div class="profile-info">
            <p class="profile-name" id="ppName">${escHtml(user.name)}</p>
            <p class="profile-email" id="ppEmail">${escHtml(user.email||'')}</p>
            <span class="profile-plan-badge" id="ppPlan">${settings.plan||'Free'} Plan</span>
          </div>
        </div>
        <div class="profile-divider"></div>
        <ul class="profile-menu">
          <li><button onclick="ppShow('profile')"><i class="fa-solid fa-user"></i> Edit Profile</button></li>
          <li><button onclick="ppShow('theme')"><i class="fa-solid fa-palette"></i> Theme</button></li>
          <li><button onclick="ppShow('settings')"><i class="fa-solid fa-gear"></i> Settings</button></li>
          <li><button onclick="ppShow('payment')"><i class="fa-solid fa-credit-card"></i> Billing & Plans</button></li>
          <li><button onclick="ppShow('security')"><i class="fa-solid fa-shield-halved"></i> Security Settings</button></li>
          <li class="profile-divider-li"></li>
          <li><button class="profile-logout" id="profileLogout"><i class="fa-solid fa-right-from-bracket"></i> Sign Out</button></li>
        </ul>
      </div>

      <!-- PROFILE EDIT VIEW -->
      <div id="ppView-profile" style="display:none">
        <div class="pp-subheader"><button class="pp-back" onclick="ppShow('main')"><i class="fa-solid fa-arrow-left"></i></button><span>Edit Profile</span></div>
        <div class="pp-body">
          <div class="pp-avatar-upload">
            <div class="pp-avatar-big" id="ppAvatarBig">${escHtml(user.initials||'JD')}</div>
            <button class="pp-upload-btn" onclick="showToast('📷 Photo upload coming soon!')"><i class="fa-solid fa-camera"></i> Change Photo</button>
          </div>
          <div class="form-group"><label>Full Name</label><input type="text" id="ppNameInput" value="${escHtml(user.name)}" placeholder="Your name"/></div>
          <div class="form-group"><label>Email</label><input type="email" id="ppEmailInput" value="${escHtml(user.email||'')}" placeholder="email@example.com"/></div>
          <div class="form-group"><label>Phone</label><input type="tel" id="ppPhoneInput" value="${escHtml(settings.phone||'')}" placeholder="+91 00000 00000"/></div>
          <div class="form-group"><label>Location</label><input type="text" id="ppLocInput" value="${escHtml(settings.location||'')}" placeholder="City, Country"/></div>
          <button class="pp-save-btn" id="ppSaveProfile">Save Changes</button>
        </div>
      </div>

      <!-- THEME VIEW -->
      <div id="ppView-theme" style="display:none">
        <div class="pp-subheader"><button class="pp-back" onclick="ppShow('main')"><i class="fa-solid fa-arrow-left"></i></button><span>Choose Theme</span></div>
        <div class="pp-body">
          <div class="theme-grid">
            <button class="theme-option ${getTheme()==='dark'?'active':''}" data-theme="dark">
              <div class="theme-preview tp-dark"></div><span>Dark</span>
            </button>
            <button class="theme-option ${getTheme()==='light'?'active':''}" data-theme="light">
              <div class="theme-preview tp-light"></div><span>Light</span>
            </button>
            <button class="theme-option ${getTheme()==='ocean'?'active':''}" data-theme="ocean">
              <div class="theme-preview tp-ocean"></div><span>Ocean</span>
            </button>
            <button class="theme-option ${getTheme()==='neon'?'active':''}" data-theme="neon">
              <div class="theme-preview tp-neon"></div><span>Neon</span>
            </button>
          </div>
          <div class="form-group" style="margin-top:1.25rem">
            <label>Accent Color Override</label>
            <div class="accent-swatches">
              <button class="swatch" style="background:#4f8cff" data-accent="#4f8cff" title="Blue"></button>
              <button class="swatch" style="background:#7c5cfc" data-accent="#7c5cfc" title="Purple"></button>
              <button class="swatch" style="background:#00e5a0" data-accent="#00e5a0" title="Green"></button>
              <button class="swatch" style="background:#ff6b35" data-accent="#ff6b35" title="Orange"></button>
              <button class="swatch" style="background:#ff3388" data-accent="#ff3388" title="Pink"></button>
              <button class="swatch" style="background:#00c8ff" data-accent="#00c8ff" title="Cyan"></button>
            </div>
          </div>
          <div class="form-group" style="margin-top:1rem">
            <label>Font Size</label>
            <div class="font-size-row">
              <button class="fsz-btn" data-size="14" onclick="setFontSize(14)">Small</button>
              <button class="fsz-btn active" data-size="16" onclick="setFontSize(16)">Default</button>
              <button class="fsz-btn" data-size="18" onclick="setFontSize(18)">Large</button>
            </div>
          </div>
        </div>
      </div>

      <!-- SETTINGS VIEW -->
      <div id="ppView-settings" style="display:none">
        <div class="pp-subheader"><button class="pp-back" onclick="ppShow('main')"><i class="fa-solid fa-arrow-left"></i></button><span>Settings</span></div>
        <div class="pp-body">
          <p class="pp-section-title">Notifications</p>
          <div class="pp-toggle-row"><span>Push Notifications</span><label class="switch"><input type="checkbox" id="setNotifPush" ${loadSettings().notifPush!==false?'checked':''}><span class="slider"></span></label></div>
          <div class="pp-toggle-row"><span>Email Alerts</span><label class="switch"><input type="checkbox" id="setNotifEmail" ${loadSettings().notifEmail?'checked':''}><span class="slider"></span></label></div>
          <div class="pp-toggle-row"><span>Security Alerts</span><label class="switch"><input type="checkbox" id="setNotifSec" ${loadSettings().notifSec!==false?'checked':''}><span class="slider"></span></label></div>
          <div class="pp-toggle-row"><span>Energy Reports</span><label class="switch"><input type="checkbox" id="setNotifEnergy" ${loadSettings().notifEnergy?'checked':''}><span class="slider"></span></label></div>

          <p class="pp-section-title" style="margin-top:1.25rem">Home Preferences</p>
          <div class="form-group"><label>Home Name</label><input type="text" id="setHomeName" value="${escHtml(loadSettings().homeName||'My NexHome')}" placeholder="Home name"/></div>
          <div class="form-group"><label>Timezone</label>
            <select id="setTimezone">
              ${['Asia/Kolkata','UTC','America/New_York','America/Los_Angeles','Europe/London','Europe/Paris','Asia/Tokyo','Australia/Sydney'].map(tz=>`<option value="${tz}" ${loadSettings().timezone===tz?'selected':''}>${tz}</option>`).join('')}
            </select>
          </div>
          <div class="form-group"><label>Temperature Unit</label>
            <select id="setTempUnit">
              <option value="C" ${loadSettings().tempUnit!=='F'?'selected':''}>Celsius (°C)</option>
              <option value="F" ${loadSettings().tempUnit==='F'?'selected':''}>Fahrenheit (°F)</option>
            </select>
          </div>
          <div class="pp-toggle-row"><span>Auto Eco Mode</span><label class="switch"><input type="checkbox" id="setEcoAuto" ${loadSettings().ecoAuto?'checked':''}><span class="slider"></span></label></div>
          <div class="pp-toggle-row"><span>Away Mode Detection</span><label class="switch"><input type="checkbox" id="setAway" ${loadSettings().awayDetect?'checked':''}><span class="slider"></span></label></div>

          <p class="pp-section-title" style="margin-top:1.25rem">Data & Privacy</p>
          <div class="pp-toggle-row"><span>Usage Analytics</span><label class="switch"><input type="checkbox" id="setAnalytics" ${loadSettings().analytics!==false?'checked':''}><span class="slider"></span></label></div>
          <div class="pp-toggle-row"><span>Share Data for Insights</span><label class="switch"><input type="checkbox" id="setShareData" ${loadSettings().shareData?'checked':''}><span class="slider"></span></label></div>

          <button class="pp-save-btn" id="ppSaveSettings" style="margin-top:1.25rem">Save Settings</button>
        </div>
      </div>

      <!-- PAYMENT VIEW -->
      <div id="ppView-payment" style="display:none">
        <div class="pp-subheader"><button class="pp-back" onclick="ppShow('main')"><i class="fa-solid fa-arrow-left"></i></button><span>Billing & Plans</span></div>
        <div class="pp-body">
          <div class="plan-cards">
            <div class="plan-card ${(loadSettings().plan||'Free')==='Free'?'plan-active':''}">
              <div class="plan-badge">Free</div>
              <div class="plan-price">₹0<span>/mo</span></div>
              <ul class="plan-features">
                <li><i class="fa-solid fa-check"></i> 12 devices</li>
                <li><i class="fa-solid fa-check"></i> Basic energy tracking</li>
                <li><i class="fa-solid fa-check"></i> 2 cameras</li>
                <li><i class="fa-solid fa-xmark plan-no"></i> Advanced security</li>
                <li><i class="fa-solid fa-xmark plan-no"></i> AI automation</li>
              </ul>
              <button class="plan-btn plan-btn-outline" onclick="selectPlan('Free')">Current Plan</button>
            </div>
            <div class="plan-card plan-featured ${(loadSettings().plan||'Free')==='Pro'?'plan-active':''}">
              <div class="plan-popular-badge">Most Popular</div>
              <div class="plan-badge">Pro</div>
              <div class="plan-price">₹299<span>/mo</span></div>
              <ul class="plan-features">
                <li><i class="fa-solid fa-check"></i> Unlimited devices</li>
                <li><i class="fa-solid fa-check"></i> Advanced analytics</li>
                <li><i class="fa-solid fa-check"></i> 10 cameras + AI detection</li>
                <li><i class="fa-solid fa-check"></i> Full security suite</li>
                <li><i class="fa-solid fa-check"></i> Automations & schedules</li>
              </ul>
              <button class="plan-btn plan-btn-primary" onclick="ppShow('checkout','Pro')">Upgrade to Pro</button>
            </div>
            <div class="plan-card ${(loadSettings().plan||'Free')==='Elite'?'plan-active':''}">
              <div class="plan-badge">Elite</div>
              <div class="plan-price">₹799<span>/mo</span></div>
              <ul class="plan-features">
                <li><i class="fa-solid fa-check"></i> Everything in Pro</li>
                <li><i class="fa-solid fa-check"></i> 24/7 monitoring service</li>
                <li><i class="fa-solid fa-check"></i> Priority support</li>
                <li><i class="fa-solid fa-check"></i> Family sharing (5 users)</li>
                <li><i class="fa-solid fa-check"></i> Voice assistant integration</li>
              </ul>
              <button class="plan-btn plan-btn-outline" onclick="ppShow('checkout','Elite')">Get Elite</button>
            </div>
          </div>

          <div class="billing-info" id="billingInfo" style="margin-top:1.25rem;display:none">
            <p class="pp-section-title">Payment Method</p>
            <div class="saved-card" id="savedCardDisplay"></div>
          </div>
        </div>
      </div>

      <!-- CHECKOUT VIEW -->
      <div id="ppView-checkout" style="display:none">
        <div class="pp-subheader"><button class="pp-back" onclick="ppShow('payment')"><i class="fa-solid fa-arrow-left"></i></button><span>Checkout</span></div>
        <div class="pp-body">
          <div class="checkout-plan-info" id="checkoutPlanInfo"></div>
          <p class="pp-section-title">Payment Details</p>
          <div class="form-group"><label>Card Number</label>
            <div class="card-input-wrap"><i class="fa-regular fa-credit-card"></i><input type="text" id="payCardNum" placeholder="1234 5678 9012 3456" maxlength="19"/></div>
          </div>
          <div class="form-row-2">
            <div class="form-group"><label>Expiry</label><input type="text" id="payExpiry" placeholder="MM / YY" maxlength="7"/></div>
            <div class="form-group"><label>CVV</label><input type="password" id="payCVV" placeholder="•••" maxlength="4"/></div>
          </div>
          <div class="form-group"><label>Name on Card</label><input type="text" id="payName" placeholder="Full name"/></div>
          <div class="secure-note"><i class="fa-solid fa-lock"></i> 256-bit SSL encrypted · PCI DSS compliant</div>
          <button class="pp-save-btn" id="ppPayNow" style="margin-top:1rem"><i class="fa-solid fa-lock" style="margin-right:.4rem"></i> Pay & Activate Plan</button>
          <div class="upi-section">
            <div class="or-divider"><span>or pay via</span></div>
            <div class="upi-btns">
              <button class="upi-btn" onclick="handleUPI('UPI')"><i class="fa-solid fa-mobile-screen"></i> UPI</button>
              <button class="upi-btn" onclick="handleUPI('GPay')"><i class="fa-brands fa-google-pay" style="font-size:1rem"></i> GPay</button>
              <button class="upi-btn" onclick="handleUPI('PhonePe')"><i class="fa-solid fa-p"></i> PhonePe</button>
            </div>
          </div>
        </div>
      </div>

      <!-- SECURITY SETTINGS VIEW -->
      <div id="ppView-security" style="display:none">
        <div class="pp-subheader"><button class="pp-back" onclick="ppShow('main')"><i class="fa-solid fa-arrow-left"></i></button><span>Security Settings</span></div>
        <div class="pp-body">
          <p class="pp-section-title">Authentication</p>
          <div class="pp-toggle-row"><span>Two-Factor Auth (2FA)</span><label class="switch"><input type="checkbox" id="set2FA" ${loadSettings().twoFA?'checked':''}><span class="slider"></span></label></div>
          <div class="pp-toggle-row"><span>Biometric Login</span><label class="switch"><input type="checkbox" id="setBio" ${loadSettings().biometric?'checked':''}><span class="slider"></span></label></div>
          <div class="pp-toggle-row"><span>Login Notifications</span><label class="switch"><input type="checkbox" id="setLoginNotif" ${loadSettings().loginNotif!==false?'checked':''}><span class="slider"></span></label></div>

          <p class="pp-section-title" style="margin-top:1.25rem">Change Password</p>
          <div class="form-group"><label>Current Password</label><input type="password" id="secOldPwd" placeholder="Current password"/></div>
          <div class="form-group"><label>New Password</label><input type="password" id="secNewPwd" placeholder="Min 8 characters"/>
            <div class="pwd-strength" id="pwdStrength"></div>
          </div>
          <div class="form-group"><label>Confirm Password</label><input type="password" id="secConfPwd" placeholder="Confirm new password"/></div>
          <button class="pp-save-btn" id="ppChangePwd">Update Password</button>

          <p class="pp-section-title" style="margin-top:1.25rem">Active Sessions</p>
          <div class="session-list">
            <div class="session-item current"><i class="fa-solid fa-laptop"></i><div><p>This device</p><p class="session-sub">Chrome · Rajkot, India · Now</p></div><span class="session-badge">Current</span></div>
            <div class="session-item"><i class="fa-solid fa-mobile-screen"></i><div><p>Mobile App</p><p class="session-sub">Android · Rajkot · 2h ago</p></div><button class="session-revoke" onclick="revokeSession(this)">Revoke</button></div>
            <div class="session-item"><i class="fa-solid fa-tablet"></i><div><p>iPad</p><p class="session-sub">Safari · Mumbai · Yesterday</p></div><button class="session-revoke" onclick="revokeSession(this)">Revoke</button></div>
          </div>
          <button class="pp-danger-btn" onclick="revokeAll()" style="margin-top:.75rem"><i class="fa-solid fa-ban"></i> Revoke All Other Sessions</button>

          <p class="pp-section-title" style="margin-top:1.25rem">Privacy</p>
          <div class="pp-toggle-row"><span>Location Access</span><label class="switch"><input type="checkbox" id="setLocation" ${loadSettings().locationAccess!==false?'checked':''}><span class="slider"></span></label></div>
          <div class="pp-toggle-row"><span>Camera Access</span><label class="switch"><input type="checkbox" id="setCameraAccess" ${loadSettings().cameraAccess!==false?'checked':''}><span class="slider"></span></label></div>
          <div class="pp-toggle-row"><span>Microphone Access</span><label class="switch"><input type="checkbox" id="setMicAccess" ${loadSettings().micAccess?'checked':''}><span class="slider"></span></label></div>

          <button class="pp-save-btn" id="ppSaveSecSettings" style="margin-top:1.25rem">Save Security Settings</button>
        </div>
      </div>

    </div>
  `;
  document.body.appendChild(panel);
  bindProfilePanel(panel, user);
}

function bindProfilePanel(panel, user) {
  // Logout
  document.getElementById('profileLogout').addEventListener('click', () => {
    sessionStorage.removeItem('nexhome_user');
    showToast('👋 Signed out');
    setTimeout(() => { window.location.href = 'login.html'; }, 900);
  });

  // Theme options
  panel.querySelectorAll('.theme-option').forEach(btn => {
    btn.addEventListener('click', () => {
      applyTheme(btn.dataset.theme);
      showToast('🎨 Theme: ' + capitalize(btn.dataset.theme));
    });
  });

  // Accent swatches
  panel.querySelectorAll('.swatch').forEach(btn => {
    btn.addEventListener('click', () => {
      document.documentElement.style.setProperty('--accent', btn.dataset.accent);
      sessionStorage.setItem('nexhome_accent', btn.dataset.accent);
      showToast('🎨 Accent color updated');
    });
  });

  // Save profile
  document.getElementById('ppSaveProfile').addEventListener('click', () => {
    const name  = document.getElementById('ppNameInput').value.trim();
    const email = document.getElementById('ppEmailInput').value.trim();
    const phone = document.getElementById('ppPhoneInput').value.trim();
    const loc   = document.getElementById('ppLocInput').value.trim();
    if (!name) { showToast('⚠️ Name required'); return; }
    const u = getLoggedInUser() || {};
    u.name = name; u.email = email;
    u.initials = name.split(' ').map(w=>w[0]).join('').toUpperCase().slice(0,2);
    sessionStorage.setItem('nexhome_user', JSON.stringify(u));
    const s = loadSettings(); s.phone = phone; s.location = loc; saveSettings(s);
    document.getElementById('ppName').textContent = name;
    document.getElementById('ppEmail').textContent = email;
    document.getElementById('ppAvatarLg').textContent = u.initials;
    document.querySelectorAll('.user-avatar').forEach(el => el.textContent = u.initials);
    showToast('✅ Profile updated!');
    ppShow('main');
  });

  // Save settings
  document.getElementById('ppSaveSettings').addEventListener('click', () => {
    const s = loadSettings();
    s.notifPush   = document.getElementById('setNotifPush').checked;
    s.notifEmail  = document.getElementById('setNotifEmail').checked;
    s.notifSec    = document.getElementById('setNotifSec').checked;
    s.notifEnergy = document.getElementById('setNotifEnergy').checked;
    s.homeName    = document.getElementById('setHomeName').value.trim();
    s.timezone    = document.getElementById('setTimezone').value;
    s.tempUnit    = document.getElementById('setTempUnit').value;
    s.ecoAuto     = document.getElementById('setEcoAuto').checked;
    s.awayDetect  = document.getElementById('setAway').checked;
    s.analytics   = document.getElementById('setAnalytics').checked;
    s.shareData   = document.getElementById('setShareData').checked;
    saveSettings(s);
    showToast('✅ Settings saved!');
    ppShow('main');
  });

  // Password strength
  const newPwd = document.getElementById('secNewPwd');
  if (newPwd) {
    newPwd.addEventListener('input', () => {
      const v = newPwd.value;
      const bar = document.getElementById('pwdStrength');
      let strength = 0;
      if (v.length >= 8) strength++;
      if (/[A-Z]/.test(v)) strength++;
      if (/[0-9]/.test(v)) strength++;
      if (/[^A-Za-z0-9]/.test(v)) strength++;
      const labels = ['','Weak','Fair','Good','Strong'];
      const colors = ['','#ff4444','#ff9900','#4f8cff','#00e5a0'];
      bar.innerHTML = strength ? `<div class="pwd-bar" style="width:${strength*25}%;background:${colors[strength]}"></div><span>${labels[strength]}</span>` : '';
    });
  }

  // Change password
  document.getElementById('ppChangePwd').addEventListener('click', () => {
    const old  = document.getElementById('secOldPwd').value;
    const nw   = document.getElementById('secNewPwd').value;
    const conf = document.getElementById('secConfPwd').value;
    if (!old) { showToast('⚠️ Enter current password'); return; }
    if (nw.length < 8) { showToast('⚠️ Min 8 characters'); return; }
    if (nw !== conf) { showToast('⚠️ Passwords do not match'); return; }
    document.getElementById('secOldPwd').value = '';
    document.getElementById('secNewPwd').value = '';
    document.getElementById('secConfPwd').value = '';
    document.getElementById('pwdStrength').innerHTML = '';
    showToast('✅ Password updated!');
  });

  // Save security settings
  document.getElementById('ppSaveSecSettings').addEventListener('click', () => {
    const s = loadSettings();
    s.twoFA = document.getElementById('set2FA').checked;
    s.biometric = document.getElementById('setBio').checked;
    s.loginNotif = document.getElementById('setLoginNotif').checked;
    s.locationAccess = document.getElementById('setLocation').checked;
    s.cameraAccess = document.getElementById('setCameraAccess').checked;
    s.micAccess = document.getElementById('setMicAccess').checked;
    saveSettings(s);
    showToast('🔒 Security settings saved!');
    ppShow('main');
  });

  // Card number formatting
  const cardNumInput = document.getElementById('payCardNum');
  if (cardNumInput) {
    cardNumInput.addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g,'').slice(0,16);
      e.target.value = v.replace(/(.{4})/g,'$1 ').trim();
    });
    document.getElementById('payExpiry').addEventListener('input', (e) => {
      let v = e.target.value.replace(/\D/g,'');
      if (v.length >= 3) v = v.slice(0,2)+' / '+v.slice(2,4);
      e.target.value = v;
    });
  }

  // Pay now
  document.getElementById('ppPayNow').addEventListener('click', () => {
    const num  = (document.getElementById('payCardNum').value||'').replace(/\s/g,'');
    const exp  = document.getElementById('payExpiry').value;
    const cvv  = document.getElementById('payCVV').value;
    const name2 = document.getElementById('payName').value.trim();
    if (num.length < 16) { showToast('⚠️ Enter valid card number'); return; }
    if (!exp || exp.length < 7) { showToast('⚠️ Enter valid expiry'); return; }
    if (!cvv || cvv.length < 3) { showToast('⚠️ Enter valid CVV'); return; }
    if (!name2) { showToast('⚠️ Enter name on card'); return; }

    const btn = document.getElementById('ppPayNow');
    btn.textContent = 'Processing…';
    btn.disabled = true;

    setTimeout(() => {
      const s = loadSettings();
      s.plan = panel._checkoutPlan || 'Pro';
      s.paymentCard = '**** **** **** ' + num.slice(-4);
      saveSettings(s);
      document.getElementById('ppPlan').textContent = s.plan + ' Plan';
      btn.textContent = '✅ Payment Successful!';
      showToast(`🎉 Upgraded to ${s.plan} Plan!`);
      setTimeout(() => { btn.disabled = false; btn.innerHTML = '<i class="fa-solid fa-lock" style="margin-right:.4rem"></i> Pay & Activate Plan'; ppShow('main'); }, 1500);
    }, 1800);
  });

  updateBillingInfo();
}

function updateBillingInfo() {
  const s = loadSettings();
  const bi = document.getElementById('billingInfo');
  const sc = document.getElementById('savedCardDisplay');
  if (!bi || !sc) return;
  if (s.paymentCard) {
    bi.style.display = 'block';
    sc.innerHTML = `<div class="saved-card-inner"><i class="fa-solid fa-credit-card"></i><span>${s.paymentCard}</span><button onclick="showToast('Card removed')"><i class="fa-solid fa-trash"></i></button></div>`;
  }
}

// Global navigation between panel views
window.ppShow = function(view, extra) {
  const panel = document.getElementById('profilePanel');
  if (!panel) return;
  panel.querySelectorAll('[id^="ppView-"]').forEach(el => el.style.display = 'none');
  const target = document.getElementById('ppView-' + view);
  if (target) target.style.display = 'block';
  if (view === 'checkout' && extra) {
    panel._checkoutPlan = extra;
    const prices = {Pro:'₹299/mo', Elite:'₹799/mo'};
    const info = document.getElementById('checkoutPlanInfo');
    if (info) info.innerHTML = `<div class="checkout-plan-badge"><i class="fa-solid fa-crown"></i> ${extra} Plan — ${prices[extra]}</div>`;
  }
};

window.handleUPI = function(method) {
  const panel = document.getElementById('profilePanel');
  showToast(`📱 Redirecting to ${method}…`);
  setTimeout(() => {
    const s = loadSettings();
    s.plan = (panel && panel._checkoutPlan) || 'Pro';
    s.paymentCard = method + ' UPI';
    saveSettings(s);
    if (document.getElementById('ppPlan')) document.getElementById('ppPlan').textContent = s.plan + ' Plan';
    showToast(`✅ Plan activated via ${method}!`);
    updateBillingInfo();
    ppShow('main');
  }, 1200);
};

window.revokeSession = function(btn) {
  const item = btn.closest('.session-item');
  if (item) { item.style.opacity = '0.3'; btn.textContent = 'Revoked'; btn.disabled = true; }
  showToast('🔒 Session revoked');
};

window.revokeAll = function() {
  document.querySelectorAll('.session-item:not(.current) .session-revoke').forEach(b => {
    const item = b.closest('.session-item');
    if (item) { item.style.opacity = '0.3'; b.textContent = 'Revoked'; b.disabled = true; }
  });
  showToast('🔒 All other sessions revoked');
};

window.setFontSize = function(size) {
  document.documentElement.style.fontSize = size + 'px';
  sessionStorage.setItem('nexhome_fontsize', size);
  document.querySelectorAll('.fsz-btn').forEach(b => b.classList.toggle('active', parseInt(b.dataset.size) === size));
  showToast('Font size: ' + size + 'px');
};

window.selectPlan = function(plan) {
  showToast('Already on ' + plan + ' plan');
};

// ── SETTINGS STORE ───────────────────────────────────
function loadSettings() {
  try { const r = sessionStorage.getItem('nexhome_settings'); if(r) return JSON.parse(r); } catch(e){}
  return { plan:'Free', notifPush:true, notifSec:true, twoFA:false, biometric:false, loginNotif:true, tempUnit:'C', timezone:'Asia/Kolkata', homeName:'My NexHome', analytics:true, locationAccess:true, cameraAccess:true };
}
function saveSettings(s) { try { sessionStorage.setItem('nexhome_settings', JSON.stringify(s)); } catch(e){} }

// ── PROFILE INIT ─────────────────────────────────────
function initProfile() {
  const avatar = document.querySelector('.user-avatar');
  if (!avatar) return;
  const user = getLoggedInUser() || {name:'James Doe', initials:'JD', email:'james@nexhome.io'};
  avatar.textContent = user.initials || 'JD';
  avatar.title = user.name;

  buildProfilePanel();

  const panel = document.getElementById('profilePanel');

  avatar.addEventListener('click', (e) => {
    e.stopPropagation();
    ppShow('main');
    panel.classList.toggle('open');
    document.getElementById('notifPanel')?.classList.remove('open');
  });
  document.addEventListener('click', (e) => {
    if (!panel.contains(e.target) && e.target !== avatar) panel.classList.remove('open');
  });
}

// ── NAVBAR ────────────────────────────────────────────
function initNavbar() {
  requireLogin();
  const navbar = document.getElementById('navbar');
  if (!navbar) return;
  window.addEventListener('scroll', () => navbar.classList.toggle('scrolled', window.scrollY > 20));

  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobileMenu');
  if (hamburger && mobileMenu) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.toggle('open');
      mobileMenu.classList.toggle('open');
    });
    document.querySelectorAll('.mob-link').forEach(link => {
      link.addEventListener('click', () => { hamburger.classList.remove('open'); mobileMenu.classList.remove('open'); });
    });
  }

  // Apply saved theme and accent
  applyTheme(getTheme());
  const savedAccent = sessionStorage.getItem('nexhome_accent');
  if (savedAccent) document.documentElement.style.setProperty('--accent', savedAccent);
  const savedFontSize = sessionStorage.getItem('nexhome_fontsize');
  if (savedFontSize) document.documentElement.style.fontSize = savedFontSize + 'px';

  initProfile();
}

// ── NOTIFICATIONS ────────────────────────────────────
function initNotif() {
  const btn   = document.getElementById('notifBtn');
  const panel = document.getElementById('notifPanel');
  const close = document.getElementById('closeNotif');
  if (!btn || !panel) return;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    panel.classList.toggle('open');
    document.getElementById('profilePanel')?.classList.remove('open');
    const badge = btn.querySelector('.notif-badge');
    if (badge && panel.classList.contains('open')) badge.style.display = 'none';
  });
  if (close) close.addEventListener('click', () => panel.classList.remove('open'));
  document.addEventListener('click', (e) => {
    if (!panel.contains(e.target) && e.target !== btn) panel.classList.remove('open');
  });
}