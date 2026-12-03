/**
 * INTERFACE TIER (Boundary Layer)
 * Safely attaches listeners based on whichever HTML page is currently loaded.
 */
const db = new CampusDatabase();
const processor = new CampusProcessor(db);

let activeQueue = null;
let currentFilter = "All";

// ==================== SHARED AUDIO ENGINE ====================
let sharedAudioCtx = null;

function playSound(type) {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!sharedAudioCtx) {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === "suspended") {
      sharedAudioCtx.resume();
    }

    const now = sharedAudioCtx.currentTime;

    function tone(freq, start, duration, wave = "sine", vol = 0.08) {
      const osc = sharedAudioCtx.createOscillator();
      const gain = sharedAudioCtx.createGain();
      osc.type = wave;
      osc.frequency.setValueAtTime(freq, now + start);
      gain.gain.setValueAtTime(vol, now + start);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);
      osc.connect(gain);
      gain.connect(sharedAudioCtx.destination);
      osc.start(now + start);
      osc.stop(now + start + duration);
    }

    if (type === "success") {
      tone(523.25, 0, 0.14);
      tone(659.25, 0.1, 0.22);
    } else if (type === "alert") {
      tone(587.33, 0, 0.12);
      tone(739.99, 0.1, 0.12);
      tone(880.00, 0.2, 0.32);
    } else if (type === "queue") {
      tone(440.00, 0, 0.25);
    } else if (type === "click") {
      tone(600.00, 0, 0.08, "triangle", 0.05);
    } else if (type === "error") {
      tone(240.00, 0, 0.12, "triangle", 0.07);
      tone(190.00, 0.1, 0.18, "triangle", 0.07);
    }
  } catch (err) {}
}

// ==================== THEME PERSISTENCE & TOGGLE ====================
if (localStorage.getItem("cg_theme") === "light") {
  document.body.classList.add("light-theme");
}

const themeBtn = document.getElementById("theme-toggle");
if (themeBtn) {
  themeBtn.textContent = document.body.classList.contains("light-theme")
    ? "🌙 Dark"
    : "☀ Light";

  themeBtn.onclick = () => {
    playSound("click");
    document.body.classList.toggle("light-theme");
    const isLight = document.body.classList.contains("light-theme");
    localStorage.setItem("cg_theme", isLight ? "light" : "dark");
    themeBtn.textContent = isLight ? "🌙 Dark" : "☀ Light";
  };
}

// ==================== SIGN OUT CONFIRMATION ====================
const logoutBtn = document.getElementById("logout-btn");
if (logoutBtn) {
  logoutBtn.onclick = () => {
    playSound("click");
    const confirmed = confirm("Are you sure you want to sign out of Campus Glide?");
    if (confirmed) {
      localStorage.removeItem("cg_currentUser");
      localStorage.setItem("cg_signedOut", "true");
      window.location.href = "index.html";
    }
  };
}

// ==================== PAGE 1: index.html (AUTH) ====================
const loginForm = document.getElementById("login-form");
const registerForm = document.getElementById("register-form");

if (loginForm && registerForm) {
  if (localStorage.getItem("cg_signedOut") === "true") {
    const feedback = document.getElementById("login-feedback");
    feedback.style.color = "#2ecc71";
    feedback.textContent = "You have been safely signed out of Campus Glide";
    localStorage.removeItem("cg_signedOut");
  }

  const showRegisterLink = document.getElementById("show-register");
  if (showRegisterLink) {
    showRegisterLink.onclick = (e) => {
      e.preventDefault();
      playSound("click");
      document.getElementById("login-box").classList.add("hidden");
      document.getElementById("register-box").classList.remove("hidden");
    };
  }

  const showLoginLink = document.getElementById("show-login");
  if (showLoginLink) {
    showLoginLink.onclick = (e) => {
      e.preventDefault();
      playSound("click");
      document.getElementById("register-box").classList.add("hidden");
      document.getElementById("login-box").classList.remove("hidden");
    };
  }

  registerForm.onsubmit = (e) => {
    e.preventDefault();
    const name = document.getElementById("reg-name").value.trim();
    const suId = document.getElementById("reg-suid").value.trim().toUpperCase();
    const id = document.getElementById("reg-id").value.trim();
    const pwd = document.getElementById("reg-pwd").value;
    const confirmPwd = document.getElementById("reg-confirm").value;
    const feedback = document.getElementById("register-feedback");

    if (pwd !== confirmPwd) {
      playSound("error");
      feedback.style.color = "#e74c3c";
      feedback.textContent = "Passwords do not match.";
      return;
    }

    const result = processor.makeAccount(id, pwd, name, suId);
    if (result.ok) {
      playSound("success");
      feedback.style.color = "#2ecc71";
      feedback.textContent = "Account created for " + name + " (" + suId + ")! Switching to sign in...";
      registerForm.reset();

      setTimeout(() => {
        document.getElementById("register-box").classList.add("hidden");
        document.getElementById("login-box").classList.remove("hidden");
        document.getElementById("login-id").value = id;
        document.getElementById("login-pwd").value = pwd;
        feedback.textContent = "";
      }, 1100);
    } else {
      playSound("error");
      feedback.style.color = "#e74c3c";
      feedback.textContent = result.reason;
    }
  };

  loginForm.onsubmit = (e) => {
    e.preventDefault();
    const id = document.getElementById("login-id").value.trim();
    const pwd = document.getElementById("login-pwd").value;
    const feedback = document.getElementById("login-feedback");

    const result = processor.Verify(id, pwd);
    if (result.access && result.user) {
      playSound("success");
      localStorage.setItem("cg_currentUser", JSON.stringify(result.user));
      setTimeout(() => {
        window.location.href = "dashboard.html";
      }, 280);
    } else {
      playSound("error");
      feedback.style.color = "#e74c3c";
      feedback.textContent = "Invalid credentials. Try michael@subr.edu / password123 or register a new ID.";
    }
  };

  const resetAccountsBtn = document.getElementById("reset-accounts-btn");
  if (resetAccountsBtn) {
    resetAccountsBtn.onclick = () => {
      playSound("click");
      if (confirm("Remove all newly registered accounts and keep only michael@subr.edu?")) {
        db.resetDemoAccounts();
        playSound("success");
        const feedback = document.getElementById("login-feedback");
        feedback.style.color = "#2ecc71";
        feedback.textContent = "Demo accounts reset. Only michael@subr.edu remains.";
      }
    };
  }
}

// ==================== PAGE 2: dashboard.html (APP LAUNCHER) ====================
const appCards = document.querySelectorAll(".app-card");

if (appCards.length > 0) {
  const user = JSON.parse(localStorage.getItem("cg_currentUser")) || db.users[0];
  const initials = user.name.split(" ").map((n) => n[0]).join("").toUpperCase();

  document.getElementById("dash-user-badge").textContent = initials + " · " + user.name;
  document.getElementById("dash-greeting").textContent = "Good afternoon, " + user.name + ".";

  appCards.forEach((card) => {
    card.onclick = () => {
      const response = processor.AppDisplay(card.dataset.app);
      if (response.status === "ready" && response.appView === "Campus Glide") {
        playSound("success");
        setTimeout(() => {
          window.location.href = "glide.html";
        }, 280);
      } else {
        playSound("error");
        const msg = document.getElementById("app-selection-msg");
        msg.style.color = "#f2c94c";
        msg.textContent = response.appView;
      }
    };
  });
}

// ==================== PAGE 3: glide.html (PARKING & QUEUE) ====================
const reservationForm = document.getElementById("reservation-form");
const queueForm = document.getElementById("queue-form");

if (reservationForm && queueForm) {
  const user = JSON.parse(localStorage.getItem("cg_currentUser")) || db.users[0];
  const activeUser = db.users.find((u) => u.id === user.id) || user;
  document.getElementById("glide-user-info").textContent = activeUser.name + " · SU-ID: " + activeUser.altId;

  function updateQueueLotReadout() {
    const queueSelect = document.getElementById("queue-lot-select");
    if (!queueSelect) return;

    const selectedLotId = queueSelect.value;
    const lot = db.parkingLots.find((l) => l.id === selectedLotId);
    if (!lot) return;

    const available = lot.capacity - lot.occupied;
    const pct = Math.round((available / lot.capacity) * 100);

    let color = "#2ecc71";
    if (pct <= 15) color = "#e74c3c";
    else if (pct <= 35) color = "#f39c12";

    const openEl = document.getElementById("q-open-text");
    const pctEl = document.getElementById("q-pct-text");
    const fillEl = document.getElementById("q-progress-fill");
    const capEl = document.getElementById("q-cap-text");
    const occEl = document.getElementById("q-occ-text");

    if (openEl) openEl.textContent = available + " open spot" + (available === 1 ? "" : "s");
    if (pctEl) {
      pctEl.textContent = pct + "% Available";
      pctEl.style.color = color;
    }
    if (fillEl) {
      fillEl.style.width = pct + "%";
      fillEl.style.background = color;
    }
    if (capEl) capEl.textContent = "Total Capacity: " + lot.capacity;
    if (occEl) occEl.textContent = "Occupied: " + lot.occupied;
  }

  function renderReservations() {
    const listEl = document.getElementById("my-reservations-list");
    const countPill = document.getElementById("reservations-count-pill");
    const reserveBtn = document.getElementById("reserve-submit-btn");
    if (!listEl || !countPill) return;

    const userReservations = db.reservations.filter((r) => r.userId === activeUser.id);
    document.getElementById("stat-reserved").textContent = userReservations.length;
    countPill.textContent = userReservations.length + " / 1 Active";

    if (reserveBtn) {
      if (userReservations.length >= 1) {
        reserveBtn.textContent = "1 Lot Reserved (Release Spot to Switch)";
        reserveBtn.style.opacity = "0.65";
      } else {
        reserveBtn.textContent = "Check & Reserve Space";
        reserveBtn.style.opacity = "1";
      }
    }

    listEl.innerHTML = "";

    if (userReservations.length === 0) {
      const emptyMsg = document.createElement("p");
      emptyMsg.className = "subtitle";
      emptyMsg.style.fontStyle = "italic";
      emptyMsg.textContent = "No parking spaces reserved yet. Select a lot above to reserve a spot (limit 1 lot per user).";
      listEl.appendChild(emptyMsg);
      return;
    }

    userReservations.forEach((res) => {
      const item = document.createElement("div");
      item.className = "reservation-item";

      const meta = document.createElement("div");
      meta.className = "reservation-meta";
      const title = document.createElement("strong");
      title.textContent = res.lotName + " (" + res.lotCode + ")";
      const sub = document.createElement("span");
      sub.className = "subtitle";
      sub.textContent = res.date + " · " + res.time + " · Ticket #" + res.id;
      meta.appendChild(title);
      meta.appendChild(sub);

      const tags = document.createElement("div");
      tags.className = "reservation-tags";
      const pill = document.createElement("span");
      pill.className = "status-pill green";
      pill.textContent = "Ticket #" + res.id;

      const releaseBtn = document.createElement("button");
      releaseBtn.type = "button";
      releaseBtn.className = "secondary-btn small";
      releaseBtn.textContent = "Release Spot";
      releaseBtn.onclick = () => {
        playSound("error");
        db.removeReservation(res.id);
        document.getElementById("reservation-feedback").textContent = "";
        renderReservations();
        renderParkingLots();
      };

      tags.appendChild(pill);
      tags.appendChild(releaseBtn);
      item.appendChild(meta);
      item.appendChild(tags);
      listEl.appendChild(item);
    });
  }
  
function renderParkingLots() {
    const grid = document.getElementById("lot-cards-grid");
    const schematic = document.getElementById("campus-schematic");
    if (!grid || !schematic) return;

    grid.innerHTML = "";
    schematic.innerHTML = "";

    const filteredLots =
      currentFilter === "All"
        ? db.parkingLots
        : db.parkingLots.filter((l) => l.permit === currentFilter);

    filteredLots.forEach((lot) => {
      const available = lot.capacity - lot.occupied;
      const pct = Math.round((available / lot.capacity) * 100);

      let barColor = "#2ecc71";
      let badgeClass = "green";
      if (pct <= 15) {
        barColor = "#e74c3c";
        badgeClass = "red";
      } else if (pct <= 35) {
        barColor = "#f39c12";
        badgeClass = "amber";
      }

      // 1. Build Schematic Badge Node
      const node = document.createElement("div");
      node.className = "map-node";

      const badge = document.createElement("div");
      badge.className = "map-badge " + badgeClass;
      badge.textContent = lot.code;

      const spotsStrong = document.createElement("strong");
      spotsStrong.textContent = available + "sp";

      const lotLabel = document.createElement("div");
      lotLabel.className = "subtitle";
      lotLabel.style.fontSize = "0.75rem";
      lotLabel.textContent = lot.id;

      node.appendChild(badge);
      node.appendChild(spotsStrong);
      node.appendChild(lotLabel);

      node.onclick = () => {
        playSound("click");
        document.getElementById("lot-select").value = lot.id;
        document.getElementById("queue-lot-select").value = lot.id;
        updateQueueLotReadout();
      };
      schematic.appendChild(node);

      // 2. Build Live Lot Progress Card
      const card = document.createElement("div");
      card.className = "lot-card";

      const cardTop = document.createElement("div");
      cardTop.className = "lot-card-top";

      const titleGroup = document.createElement("div");
      const titleStrong = document.createElement("strong");
      titleStrong.textContent = lot.name;
      const permitSub = document.createElement("p");
      permitSub.className = "subtitle";
      permitSub.textContent = lot.permit + " Permit Required";
      titleGroup.appendChild(titleStrong);
      titleGroup.appendChild(permitSub);

      const codeSpan = document.createElement("span");
      codeSpan.className = "lot-code";
      codeSpan.textContent = lot.code;

      cardTop.appendChild(titleGroup);
      cardTop.appendChild(codeSpan);

      const metricsRow = document.createElement("div");
      metricsRow.className = "lot-metrics";
      const availSpan = document.createElement("span");
      availSpan.textContent = available + " available";
      const pctSpan = document.createElement("span");
      pctSpan.style.color = barColor;
      pctSpan.textContent = pct + "%";
      metricsRow.appendChild(availSpan);
      metricsRow.appendChild(pctSpan);

      const track = document.createElement("div");
      track.className = "progress-track";
      const fill = document.createElement("div");
      fill.className = "progress-fill";
      fill.style.width = pct + "%";
      fill.style.background = barColor;
      track.appendChild(fill);

      const footerRow = document.createElement("div");
      footerRow.className = "lot-footer";
      const capSpan = document.createElement("span");
      capSpan.textContent = "Total capacity: " + lot.capacity;
      const occSpan = document.createElement("span");
      occSpan.textContent = "Occupied: " + lot.occupied;
      footerRow.appendChild(capSpan);
      footerRow.appendChild(occSpan);

      card.appendChild(cardTop);
      card.appendChild(metricsRow);
      card.appendChild(track);
      card.appendChild(footerRow);

      grid.appendChild(card);
    });

    updateQueueLotReadout();
  }

let alertAlreadyPlayed = false;
function DisplayAlert(alert) {
const banner = document.getElementById("queue-alert-banner");
const badge = document.getElementById("ticket-badge");
const claimBtn = document.getElementById("claim-space-btn");
const simBtn = document.getElementById("simulate-open-btn");
if (alert) {
banner.classList.remove("hidden");
banner.classList.add("live-pulse");
badge.textContent = "Space available";
badge.className = "status-pill green";
document.getElementById("stat-ready").textContent = "1";
document.getElementById("ticket-subtext").textContent =
"Open spots now exceed your request! Claim your space below.";
claimBtn.classList.remove("hidden");
simBtn.classList.add("hidden");
if (!alertAlreadyPlayed) {
playSound("alert");
alertAlreadyPlayed = true;
}
} else {
alertAlreadyPlayed = false;
banner.classList.add("hidden");
banner.classList.remove("live-pulse");
badge.textContent = "Queue · Live Monitoring";
badge.className = "status-pill gold";
document.getElementById("stat-ready").textContent = "0";
document.getElementById("ticket-subtext").textContent =
"Session active: monitoring live campus traffic every 2.5 seconds...";
claimBtn.classList.add("hidden");
simBtn.classList.remove("hidden");
}
}
reservationForm.onsubmit = (e) => {
e.preventDefault();
const lotId = document.getElementById("lot-select").value;
const date = document.getElementById("arrival-date").value;
const time = document.getElementById("arrival-time").value;
const feedback = document.getElementById("reservation-feedback");
const lotObj = db.parkingLots.find((l) => l.id === lotId);
const check = processor.ParkingLotInfo(lotId, activeUser.id);
if (check.ok) {
const ticketNumber = "CG-" + Math.floor(1000 + Math.random() * 9000);
db.addReservation({
id: ticketNumber,
userId: activeUser.id,
lotId: lotObj.id,
lotCode: lotObj.code,
lotName: lotObj.name,
date: date,
time: time
});
playSound("success");
feedback.style.color = "#2ecc71";
feedback.textContent = "Reservation confirmed! Ticket #" + ticketNumber + " issued for " + lotObj.name + " (" + date + " · " + time + ").";
renderReservations();
renderParkingLots();
} else if (check.reason === "Full") {
playSound("error");
feedback.style.color = "#e74c3c";
feedback.textContent = lotObj.name + " is currently full! Use the Lot Queue panel to receive an alert when spots open.";
document.getElementById("queue-lot-select").value = lotId;
updateQueueLotReadout();
} else {
playSound("error");
feedback.style.color = "#f2c94c";
feedback.textContent = check.reason;
}
};
queueForm.onsubmit = (e) => {
e.preventDefault();
playSound("queue");
const lotId = document.getElementById("queue-lot-select").value;
const request = parseInt(document.getElementById("spot-request").value, 10);
const lotObj = db.parkingLots.find((l) => l.id === lotId);
alertAlreadyPlayed = false;
activeQueue = { lotId, request };
document.getElementById("stat-queue").textContent = "1";
const ticketBox = document.getElementById("active-ticket-box");
ticketBox.classList.remove("hidden");
document.getElementById("ticket-lot-title").textContent = lotObj.name;
document.getElementById("ticket-details").textContent = "Monitoring for > " + request + " open spot(s) · Active Session";
const alertTriggered = processor.LotQueue(lotId, request);
DisplayAlert(alertTriggered);
};
document.getElementById("queue-lot-select").onchange = () => {
playSound("click");
updateQueueLotReadout();
};
document.getElementById("simulate-open-btn").onclick = () => {
if (!activeQueue) return;
db.simulateSpotsOpening(activeQueue.lotId, activeQueue.request + 2);
renderParkingLots();
const alertTriggered = processor.LotQueue(activeQueue.lotId, activeQueue.request);
DisplayAlert(alertTriggered);
};
document.getElementById("claim-space-btn").onclick = () => {
if (!activeQueue) return;
const lotId = activeQueue.lotId;
activeQueue = null;
document.getElementById("stat-queue").textContent = "0";
document.getElementById("stat-ready").textContent = "0";
document.getElementById("queue-alert-banner").classList.add("hidden");
document.getElementById("queue-alert-banner").classList.remove("live-pulse");
document.getElementById("active-ticket-box").classList.add("hidden");
document.getElementById("lot-select").value = lotId;
reservationForm.dispatchEvent(new Event("submit"));
};
document.getElementById("cancel-ticket-btn").onclick = () => {
playSound("error");
activeQueue = null;
document.getElementById("stat-queue").textContent = "0";
document.getElementById("stat-ready").textContent = "0";
document.getElementById("queue-alert-banner").classList.add("hidden");
document.getElementById("queue-alert-banner").classList.remove("live-pulse");
document.getElementById("active-ticket-box").classList.add("hidden");
};
document.querySelectorAll(".filter-btn").forEach((btn) => {
btn.onclick = () => {
playSound("click");
document.querySelectorAll(".filter-btn").forEach((b) => b.classList.remove("active"));
btn.classList.add("active");
currentFilter = btn.dataset.filter;
renderParkingLots();
};
});
document.getElementById("reset-demo-btn").onclick = () => {
playSound("click");
db.resetDemo();
};
renderReservations();
renderParkingLots();
setInterval(() => {
const monitoredLotId = activeQueue ? activeQueue.lotId : null;
db.simulateAmbientTraffic(monitoredLotId);
renderParkingLots();
if (activeQueue) {
const nowReady = processor.LotQueue(activeQueue.lotId, activeQueue.request);
if (nowReady) {
DisplayAlert(true);
}
}
}, 2500);
}