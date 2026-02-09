import { initializeApp } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-auth.js";
import { getDatabase, ref, onValue } from "https://www.gstatic.com/firebasejs/9.22.0/firebase-database.js";

/* 🔹 FIREBASE CONFIG (MATCH YOUR PROJECT) */
const firebaseConfig = {
  apiKey: "AIzaSyCd-B6nIMkiyxh6wCemdv86IM46RGtLkfg",
  authDomain: "npkpcl-1f33b.firebaseapp.com",
  databaseURL: "https://npkpcl-1f33b-default-rtdb.firebaseio.com"
};

/* 🔹 INITIALIZE */
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getDatabase(app);

let chart = null;

/* 🔐 AUTH CHECK */
onAuthStateChanged(auth, (user) => {
  if (!user) {
    window.location.href = "login.html";
  } else {
    console.log("Logged in UID:", user.uid); // ✅ CORRECT PLACE
    loadSoilData(user.uid);
  }
});


/* 🔢 PERCENTAGE CALCULATION */
function percentChange(oldVal, newVal) {
  if (oldVal === 0) return "0 %";
  return (((newVal - oldVal) / oldVal) * 100).toFixed(1) + " %";
}

/* 📥 LOAD USER DATA */
function loadSoilData(uid) {

  const currentRef  = ref(db, `USERS/${uid}/CURRENT`);
  const previousRef = ref(db, `USERS/${uid}/PREVIOUS`);

  onValue(currentRef, (currSnap) => {
    onValue(previousRef, (prevSnap) => {

      if (!currSnap.exists() || !prevSnap.exists()) {
        console.log("Waiting for soil data...");
        return;
      }

      const t = currSnap.val(); // today / current
      const l = prevSnap.val(); // last / previous

      /* 🔢 CURRENT VALUES */
      document.getElementById("N").innerText = t.N;
      document.getElementById("P").innerText = t.P;
      document.getElementById("K").innerText = t.K;
      document.getElementById("Moisture").innerText = t.Moisture;

      /* 📈 PERCENTAGE CHANGE */
      document.getElementById("Nchange").innerText =
        "Change: " + percentChange(l.N, t.N);

      document.getElementById("Pchange").innerText =
        "Change: " + percentChange(l.P, t.P);

      document.getElementById("Kchange").innerText =
        "Change: " + percentChange(l.K, t.K);

      /* 🌧️ MOISTURE THERMOMETER */
      document.getElementById("moistureLevel").style.height =
        t.Moisture + "%";

      /* 📊 DRAW CHART */
      drawChart(l, t);
      document.getElementById("aiResult").innerHTML =
      aiRecommendation(t.N, t.P, t.K, t.Moisture);

    });
  });
}

function aiRecommendation(N, P, K, M) {

  let msg = "";

  // Soil moisture logic
  if (M < 30) msg += "⚠ Soil is dry. Irrigation required.<br>";
  else if (M > 70) msg += "⚠ Soil is too wet. Reduce watering.<br>";
  else msg += "✅ Soil moisture is optimal.<br>";

  // Nutrient deficiency check
  if (N < 40) msg += "➕ Nitrogen is low. Apply Urea fertilizer.<br>";
  if (P < 20) msg += "➕ Phosphorus is low. Apply DAP fertilizer.<br>";
  if (K < 20) msg += "➕ Potassium is low. Apply Potash fertilizer.<br>";

  // Crop recommendation
  if (N >= 40 && P >= 20 && K >= 20) {
    msg += "<b>🌾 Suitable crops:</b> Paddy, Wheat, Tomato<br>";
  } else {
    msg += "<b>🌱 After fertilizer application:</b> Maize, Paddy<br>";
  }

  return msg;
}


/* 📊 NPK BAR CHART */
function drawChart(previous, current) {

  if (chart) {
    chart.destroy();   // 🔥 prevents blinking
  }

  chart = new Chart(document.getElementById("npkChart"), {
    type: "bar",
    data: {
      labels: ["Nitrogen", "Phosphorus", "Potassium"],
      datasets: [
        {
          label: "Previous",
          data: [previous.N, previous.P, previous.K],
          backgroundColor: "rgba(255, 99, 132, 0.7)"
        },
        {
          label: "Current",
          data: [current.N, current.P, current.K],
          backgroundColor: "rgba(54, 162, 235, 0.7)"
        }
      ]
    },
    options: {
      responsive: true,
      animation: false,
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}
