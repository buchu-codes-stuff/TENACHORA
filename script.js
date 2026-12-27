/* =========================
   TENACHORA - SCRIPT.JS
========================= */

/* =========================
   SUPABASE CONFIG
========================= */

const SUPABASE_URL = "https://abrvlqymzaqpmgfktwfr.supabase.co";

const SUPABASE_KEY = "sb_publishable_6YWtr3aPR8V43iInTNwnCw_jEfYrInS";

/* =========================
   USER
========================= */

let user_id = null;

/* =========================
   ALARM SYSTEM
========================= */

let alarmInterval = null;
let audioContext = null;

function startAlarmChecker() {
  if (alarmInterval) {
    clearInterval(alarmInterval);
  }

  checkPrescriptionAlarms();

  alarmInterval = setInterval(() => {
    checkPrescriptionAlarms();
  }, 1000);
}

async function checkPrescriptionAlarms() {
  if (!user_id) {
    return;
  }

  try {
    const params = new URLSearchParams({
      apikey: SUPABASE_KEY,
      for: `eq.${user_id}`,
    });

    const res = await fetch(`${SUPABASE_URL}/rest/v1/prescriptions?${params}`);

    if (!res.ok) {
      throw new Error(`Alarm request failed (${res.status})`);
    }

    const prescriptions = await res.json();

    if (!Array.isArray(prescriptions)) {
      console.error("Prescription data is not an array:", prescriptions);
      return;
    }

    const now = new Date();

    const currentTime =
      String(now.getHours()).padStart(2, "0") +
      ":" +
      String(now.getMinutes()).padStart(2, "0");

    const today =
      `${now.getFullYear()}-` +
      `${String(now.getMonth() + 1).padStart(2, "0")}-` +
      `${String(now.getDate()).padStart(2, "0")}`;

    prescriptions.forEach((prescription) => {
      if (!prescription.take_at) {
        return;
      }

      const alarmTime = String(prescription.take_at).slice(0, 5);

      if (alarmTime !== currentTime) {
        return;
      }

      const alarmKey = `tenachora-alarm-${prescription.id}-${today}`;

      if (localStorage.getItem(alarmKey)) {
        return;
      }

      localStorage.setItem(alarmKey, "true");

      playAlarm(prescription.prescription_name || "your prescription");
    });
  } catch (error) {
    console.error("Alarm check failed:", error);
  }
}

/* =========================
   BEEP
========================= */

async function playAlarm(medicineName) {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    alert(`🔔 It is time to take ${medicineName}!`);
    return;
  }

  try {
    if (!audioContext) {
      audioContext = new AudioContextClass();
    }

    if (audioContext.state === "suspended") {
      await audioContext.resume();
    }

    function beep() {
      const oscillator = audioContext.createOscillator();

      const gain = audioContext.createGain();

      oscillator.type = "sine";

      oscillator.frequency.setValueAtTime(880, audioContext.currentTime);

      gain.gain.setValueAtTime(0.3, audioContext.currentTime);

      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audioContext.currentTime + 0.3,
      );

      oscillator.connect(gain);
      gain.connect(audioContext.destination);

      oscillator.start();

      oscillator.stop(audioContext.currentTime + 0.3);
    }

    beep();

    setTimeout(() => {
      beep();
    }, 400);

    setTimeout(() => {
      beep();
    }, 800);

    setTimeout(() => {
      alert(`It is time to take your ${medicineName}!`);
    }, 1200);
  } catch (error) {
    console.error("Could not play alarm:", error);

    alert(`It is time to take your ${medicineName}!`);
  }
}

/* =========================
   SIDEBAR
========================= */

function setupSidebarListeners() {
  const sidebar = document.getElementById("app-sidebar");

  const collapseBtn = document.getElementById("sidebar-collapse-btn");

  const mobileOpenBtn = document.getElementById("mobile-menu-open-btn");

  const isCollapsedKey = "sidebarIsCollapsed";

  if (sidebar) {
    const savedState = localStorage.getItem(isCollapsedKey);

    if (savedState === "true") {
      sidebar.classList.add("is-collapsed");
    }
  }

  if (collapseBtn && sidebar) {
    collapseBtn.addEventListener("click", function (event) {
      event.preventDefault();

      sidebar.classList.toggle("is-collapsed");

      localStorage.setItem(
        isCollapsedKey,
        sidebar.classList.contains("is-collapsed"),
      );
    });
  }

  if (mobileOpenBtn && sidebar) {
    mobileOpenBtn.addEventListener("click", function (event) {
      event.preventDefault();

      sidebar.classList.toggle("is-open");

      const isOpen = sidebar.classList.contains("is-open");

      mobileOpenBtn.setAttribute("aria-expanded", String(isOpen));
    });
  }

  const sidebarLinks = document.querySelectorAll("#app-sidebar .sidebar-link");

  sidebarLinks.forEach((link) => {
    if (link.id === "sidebar-collapse-btn") {
      return;
    }

    link.addEventListener("click", function () {
      sidebarLinks.forEach((item) => {
        item.classList.remove("is-active");
      });

      this.classList.add("is-active");

      if (sidebar) {
        sidebar.classList.remove("is-open");
      }

      if (mobileOpenBtn) {
        mobileOpenBtn.setAttribute("aria-expanded", "false");
      }
    });
  });

  const tabLinks = document.querySelectorAll(".mobile-tab-nav .tab-link");

  tabLinks.forEach((tab, index) => {
    tab.addEventListener("click", function (event) {
      event.preventDefault();

      tabLinks.forEach((item) => {
        item.classList.remove("is-active");

        item.removeAttribute("aria-current");
      });

      this.classList.add("is-active");

      this.setAttribute("aria-current", "page");

      if (index === 0) {
        dashboard();
      }

      if (index === 1) {
        prescriptions();
      }

      if (index === 2) {
        alarms();
      }

      if (index === 3) {
        appointments();
      }

      if (index === 4) {
        myfayda();
      }
    });
  });
}

/* =========================
   ACTIVE SIDEBAR LINK
========================= */

function setActiveSidebarLink(name) {
  const links = document.querySelectorAll("#app-sidebar .sidebar-link");

  links.forEach((link) => {
    link.classList.remove("is-active");

    const onclick = link.getAttribute("onclick") || "";

    if (onclick.includes(name)) {
      link.classList.add("is-active");
    }
  });
}

/* =========================
   LOGIN
========================= */

async function login() {
  const faydaElement = document.getElementById("fayda");

  const passwordElement = document.getElementById("pass");

  if (!faydaElement || !passwordElement) {
    console.error("Login fields were not found.");
    return;
  }

  const fayda = faydaElement.value.trim();

  const password = passwordElement.value;

  if (!fayda || !password) {
    alert("Please enter your Fayda ID and password.");
    return;
  }

  const params = new URLSearchParams({
    apikey: SUPABASE_KEY,
    fayda_fin_fan: `eq.${fayda}`,
    password: `eq.${password}`,
    role: "eq.1",
  });

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/fayda-identy-test?${params}`,
    );

    if (!res.ok) {
      throw new Error(`Login request failed (${res.status})`);
    }

    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      alert("Incorrect Fayda ID or password.");
      return;
    }

    const patient = data[0];

    /* =========================
       PRESCRIPTIONS
    ========================= */

    const prescriptionParams = new URLSearchParams({
      apikey: SUPABASE_KEY,
      for: `eq.${patient.id}`,
    });

    const res2 = await fetch(
      `${SUPABASE_URL}/rest/v1/prescriptions?${prescriptionParams}`,
    );

    if (!res2.ok) {
      throw new Error(`Prescription request failed (${res2.status})`);
    }

    const data2 = await res2.json();

    if (!Array.isArray(data2)) {
      throw new Error("Prescription data is not an array.");
    }

    const prescriptioncount = data2.length;

    /* =========================
       APPOINTMENTS
    ========================= */

    const Params3 = new URLSearchParams({
      apikey: SUPABASE_KEY,
      Apintment_for: `eq.${patient.id}`,
    });

    const res3 = await fetch(`${SUPABASE_URL}/rest/v1/appointments?${Params3}`);

    if (!res3.ok) {
      throw new Error(`Appointment request failed (${res3.status})`);
    }

    const data3 = await res3.json();

    if (!Array.isArray(data3)) {
      throw new Error("Appointment data is not an array.");
    }

    const count3 = data3.length;

    let formatted = "No appointments";

    if (data3.length > 0 && data3[0].at) {
      const date = new Date(data3[0].at);

      if (!isNaN(date.getTime())) {
        formatted = date.toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        });
      }
    }

    let prescriptiontype = "prescriptions";

    if (prescriptioncount === 1) {
      prescriptiontype = "prescription";
    }

    let appointmenttype = "appointments";

    if (count3 === 1) {
      appointmenttype = "appointment";
    }

    user_id = patient.id;

    /* =========================
       APPLICATION
    ========================= */

    const body = document.getElementById("body");

    if (!body) {
      throw new Error("Element with id='body' was not found.");
    }

    body.innerHTML = `
      <div class="app-layout">

        <nav
          class="sidebar"
          id="app-sidebar"
        >

          <div class="sidebar__header">

            <a
              href="#"
              class="sidebar__brand"
            >

              <img
                src="assets/logo/TENACHORASB.jpg"
                alt="TENACHORA"
              />

              <span></span>

            </a>

          </div>

          <ul class="sidebar__menu">

            <li>
              <a
                href="#"
                onclick="dashboard(); return false;"
                class="sidebar-link is-active"
              >

                <i class="bi bi-house"></i>

                <span class="sidebar-link__text">
                  Dashboard
                </span>

              </a>
            </li>

            <li>
              <a
                href="#"
                onclick="prescriptions(); return false;"
                class="sidebar-link"
              >

                <i class="bi bi-prescription"></i>

                <span class="sidebar-link__text">
                  Prescriptions
                </span>

              </a>
            </li>

            <li>
              <a
                href="#"
                onclick="alarms(); return false;"
                class="sidebar-link"
              >

                <i class="bi bi-alarm"></i>

                <span class="sidebar-link__text">
                  Alarms
                </span>

              </a>
            </li>

            <li>
              <a
                href="#"
                onclick="appointments(); return false;"
                class="sidebar-link"
              >

                <i class="bi bi-calendar2-week"></i>

                <span class="sidebar-link__text">
                  Schedule
                </span>

              </a>
            </li>

            <li>
              <a
                href="#"
                onclick="myfayda(); return false;"
                class="sidebar-link"
              >

                <img
                  src="assets/icons/image.png"
                  alt=""
                  style="
                    width: 20px;
                    height: 20px;
                  "
                />

                <span class="sidebar-link__text">
                  My Fayda
                </span>

              </a>
            </li>

          </ul>

          <div class="sidebar__footer">

            <a
              href="#"
              class="sidebar-link"
              id="sidebar-collapse-btn"
            >

              <svg
                class="sidebar-link__icon icon-collapse"
                viewBox="0 0 24 24"
              >
                <path
                  fill="currentColor"
                  d="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z"
                />
              </svg>

              <svg
                class="sidebar-link__icon icon-expand"
                viewBox="0 0 24 24"
              >
                <path
                  fill="currentColor"
                  d="M4,11V13H16L10.5,18.5L11.92,19.92L19.84,12L11.92,4.08L10.5,5.5L10.5,5.5L16,11H4Z"
                />
              </svg>

              <span class="sidebar-link__text">
                Collapse
              </span>

            </a>

          </div>

        </nav>

        <div class="page-content-wrapper">

          <header class="mobile-header">

            <a
              href="#"
              class="sidebar__brand"
            >

              <span>

                <img
                  src="assets/logo/TENACHORA.jpg"
                  style="
                    width: 70px;
                    height: 50px;
                  "
                  alt="TENACHORA"
                />

              </span>

            </a>

          </header>

          <main
            class="main-content"
            id="main"
            style="margin-left: 20px"
          >

            <h1>
              <strong>
                Hello, ${patient.first_name}👋
              </strong>
            </h1>

            <p>
              ${patient.first_name}, you have
              ${prescriptioncount} active
              ${prescriptiontype}
              and You have
              ${count3}
              ${appointmenttype}.
            </p>

            <br>

            <div class="flex">

              <div
                class="card"
                style="width: 18rem;"
              >

                <div
                  class="card-body"
                  id="rx-value"
                >

                  <h1>
                    <strong>
                      ${prescriptioncount}
                    </strong>
                  </h1>

                  <p>
                    Active Rx
                  </p>

                </div>

              </div>

              <div
                class="card"
                style="width: 18rem;"
              >

                <div class="card-body">

                  <h1>
                    <strong>
                      ${prescriptioncount}
                    </strong>
                  </h1>

                  <p>
                    Alarm
                  </p>

                </div>

              </div>

              <div
                class="card"
                style="width: 18rem;"
              >

                <div class="card-body">

                  <h1>
                    <strong>
                      ${formatted}
                    </strong>
                  </h1>

                  <p>
                    Next Appointments
                  </p>

                </div>

              </div>

              <div
                class="card"
                style="width: 18rem"
              >

                <div class="card-body">

                  <h1>
                    <strong>
                      Verified
                    </strong>
                  </h1>

                  <p>
                    Fayda
                  </p>

                </div>

              </div>

            </div>

            <br>
            <br>

            <h3>
              <strong>
                Your prescriptions & time
              </strong>
            </h3>

            <br>

            <div
              id="prescription-container"
            ></div>

          </main>

          <nav
            class="mobile-tab-nav"
            aria-label="Main mobile navigation"
          >

            <a
              href="#"
              class="tab-link is-active"
              aria-current="page"
            >
              <i class="bi bi-house"></i>

              <span class="tab-link__label">
                Dashboard
              </span>
            </a>

            <a
              href="#"
              class="tab-link"
            >
              <i class="bi bi-prescription"></i>

              <span class="tab-link__label">
                Prescriptions
              </span>
            </a>

            <a
              href="#"
              class="tab-link"
            >
              <i class="bi bi-alarm"></i>

              <span class="tab-link__label">
                Alarms
              </span>
            </a>

            <a
              href="#"
              class="tab-link"
            >
              <i class="bi bi-calendar2-week"></i>

              <span class="tab-link__label">
                Appointments
              </span>
            </a>

            <a
              href="#"
              class="tab-link"
            >

              <img
                src="assets/icons/image.png"
                alt=""
                style="
                  width: 20px;
                  height: 20px;
                "
              />

              <span class="tab-link__label">
                My Fayda
              </span>

            </a>

          </nav>

        </div>

      </div>
    `;

    setupSidebarListeners();

    renderPrescriptionCards(data2, "prescription-container");

    document.title = `TENACHORA - ${patient.first_name}'s Portal`;

    startAlarmChecker();
  } catch (error) {
    console.error("Login failed:", error);

    alert("Login is unavailable right now. Please try again.");
  }
}

/* =========================
   PRESCRIPTION CARDS
========================= */

function renderPrescriptionCards(data, containerId) {
  const container = document.getElementById(containerId);

  if (!container) {
    return;
  }

  let prescriptionhtml = "";

  if (!Array.isArray(data) || data.length === 0) {
    container.innerHTML = `
      <div class="card">

        <div class="card-body">

          <p>
            No prescriptions found.
          </p>

        </div>

      </div>
    `;

    return;
  }

  data.forEach((prescription) => {
    prescriptionhtml += `
        <center>

          <div
            class="card"
            style="
              margin-left: 20px;
              margin-right: 20px;
              text-align: left;
              margin-bottom: 10px;
              box-shadow:
                0 4px 8px
                rgba(0, 0, 0, 0.1);
            "
          >

            <div class="card-body">

              <div class="flex">

                <div>

                  <h4
                    class="btn btn-info"
                    style="
                      margin-top: 5px;
                      width: 52px;
                      height: 52px;
                      font-size: 24px;
                      display: flex;
                      align-items: center;
                      justify-content: center;
                      color: #5899E2;
                      background-color: #E8F3FF;
                      border-color: #65AFFF;
                      cursor: auto;
                      margin-right: 10px;
                    "
                  >

                    <i
                      class="bi bi-prescription"
                    ></i>

                  </h4>

                </div>

                <div
                  style="margin-top: 5px;"
                >

                  <h5
                    class="card-title"
                  >

                    <strong>
                      ${prescription.prescription_name || "Prescription"}

                      •
                    </strong>

                    ${prescription.take_at || "No time set"}

                  </h5>

                  <h6
                    class="card-text"
                  >
                    ${prescription.prescription_description || "No description"}
                  </h6>

                </div>

              </div>

            </div>

          </div>

        </center>
      `;
  });

  container.innerHTML = prescriptionhtml;
}

/* =========================
   DASHBOARD
========================= */

async function dashboard() {
  if (!user_id) {
    return;
  }

  setActiveSidebarLink("dashboard");

  const params = new URLSearchParams({
    apikey: SUPABASE_KEY,
    id: `eq.${user_id}`,
  });

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/fayda-identy-test?${params}`,
    );

    if (!res.ok) {
      throw new Error(`Dashboard request failed (${res.status})`);
    }

    const data = await res.json();

    if (!Array.isArray(data) || data.length === 0) {
      return;
    }

    const patient = data[0];

    const prescriptionParams = new URLSearchParams({
      apikey: SUPABASE_KEY,
      for: `eq.${patient.id}`,
    });

    const res2 = await fetch(
      `${SUPABASE_URL}/rest/v1/prescriptions?${prescriptionParams}`,
    );

    if (!res2.ok) {
      throw new Error(`Prescription request failed (${res2.status})`);
    }

    const data2 = await res2.json();

    if (!Array.isArray(data2)) {
      throw new Error("Prescription data is not an array.");
    }

    const prescriptioncount = data2.length;

    const Params3 = new URLSearchParams({
      apikey: SUPABASE_KEY,
      Apintment_for: `eq.${patient.id}`,
    });

    const res3 = await fetch(`${SUPABASE_URL}/rest/v1/appointments?${Params3}`);

    if (!res3.ok) {
      throw new Error(`Appointment request failed (${res3.status})`);
    }

    const data3 = await res3.json();

    if (!Array.isArray(data3)) {
      throw new Error("Appointment data is not an array.");
    }

    const count3 = data3.length;

    let formatted = "No appointments";

    if (data3.length > 0 && data3[0].at) {
      const date = new Date(data3[0].at);

      if (!isNaN(date.getTime())) {
        formatted = date.toLocaleDateString("en-US", {
          month: "short",
          day: "2-digit",
          year: "numeric",
        });
      }
    }

    let prescriptiontype = "prescriptions";

    if (prescriptioncount === 1) {
      prescriptiontype = "prescription";
    }

    let appointmenttype = "appointments";

    if (count3 === 1) {
      appointmenttype = "appointment";
    }

    const main = document.getElementById("main");

    if (!main) {
      return;
    }

    main.innerHTML = `
      <h1>
        <strong>
          Hello, ${patient.first_name}👋
        </strong>
      </h1>

      <p>
        ${patient.first_name}, you have
        ${prescriptioncount} active
        ${prescriptiontype}
        and You have
        ${count3}
        ${appointmenttype}.
      </p>

      <br>

      <div class="flex">

        <div
          class="card"
          style="width: 18rem;"
        >

          <div
            class="card-body"
            id="rx-value"
          >

            <h1>
              <strong>
                ${prescriptioncount}
              </strong>
            </h1>

            <p>
              Active Rx
            </p>

          </div>

        </div>

        <div
          class="card"
          style="width: 18rem;"
        >

          <div class="card-body">

            <h1>
              <strong>
                ${prescriptioncount}
              </strong>
            </h1>

            <p>
              Alarm
            </p>

          </div>

        </div>

        <div
          class="card"
          style="width: 18rem;"
        >

          <div class="card-body">

            <h1>
              <strong>
                ${formatted}
              </strong>
            </h1>

            <p>
              Next Appointments
            </p>

          </div>

        </div>

        <div
          class="card"
          style="width: 18rem"
        >

          <div class="card-body">

            <h1>
              <strong>
                Verified
              </strong>
            </h1>

            <p>
              Fayda
            </p>

          </div>

        </div>

      </div>

      <br>
      <br>

      <h3>
        <strong>
          Your prescriptions & time
        </strong>
      </h3>

      <br>

      <div
        id="prescription-container"
      ></div>
    `;

    renderPrescriptionCards(data2, "prescription-container");

    setupSidebarListeners();
  } catch (error) {
    console.error("Dashboard failed:", error);
  }
}

/* =========================
   PRESCRIPTIONS
========================= */

async function prescriptions() {
  if (!user_id) {
    return;
  }

  setActiveSidebarLink("prescriptions");

  const params = new URLSearchParams({
    apikey: SUPABASE_KEY,
    for: `eq.${user_id}`,
  });

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/prescriptions?${params}`);

    if (!res.ok) {
      throw new Error(`Prescription request failed (${res.status})`);
    }

    const data = await res.json();

    if (!Array.isArray(data)) {
      throw new Error("Prescription data is not an array.");
    }

    const main = document.getElementById("main");

    if (!main) {
      return;
    }

    main.innerHTML = `
      <br>

      <h1>
        <strong>
          Your prescriptions
        </strong>
      </h1>

      <br>

      <div id="presc"></div>
    `;

    renderPrescriptionCards(data, "presc");
  } catch (error) {
    console.error("Prescriptions failed:", error);
  }
}

/* =========================
   ALARMS
========================= */

async function alarms() {
  if (!user_id) {
    return;
  }

  setActiveSidebarLink("alarms");

  const params = new URLSearchParams({
    apikey: SUPABASE_KEY,
    for: `eq.${user_id}`,
  });

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/prescriptions?${params}`);

    if (!res.ok) {
      throw new Error(`Prescription request failed (${res.status})`);
    }

    const data = await res.json();

    if (!Array.isArray(data)) {
      throw new Error("Alarm data is not an array.");
    }

    const main = document.getElementById("main");

    if (!main) {
      return;
    }

    main.innerHTML = `
      <br>

      <h1>
        <strong>
          Your alarms
        </strong>
      </h1>

      <br>

      <div id="presc"></div>
    `;

    const container = document.getElementById("presc");

    if (!container) {
      return;
    }

    let prehtml = "";

    if (data.length === 0) {
      prehtml = `
        <div class="card">

          <div class="card-body">

            <p>
              No alarms found.
            </p>

          </div>

        </div>
      `;
    } else {
      data.forEach((pre) => {
        prehtml += `
          <center>

            <div
              class="card"
              style="
                margin-left: 20px;
                margin-right: 20px;
                text-align: left;
                margin-bottom: 5px;
                box-shadow:
                  0 4px 8px
                  rgba(0, 0, 0, 0.1);
              "
            >

              <div class="card-body">

                <div class="flex">

                  <div>

                    <h4
                      class="btn btn-info"
                      style="
                        margin-top: 2px;
                        width: 30px;
                        height: 30px;
                        font-size: 10px;
                        display: flex;
                        align-items: center;
                        justify-content: center;
                        color: #5899E2;
                        background-color: #E8F3FF;
                        border-color: #65AFFF;
                        cursor: auto;
                        margin-right: 10px;
                      "
                    >

                      <i
                        class="bi bi-alarm"
                      ></i>

                    </h4>

                  </div>

                  <div
                    style="margin-top: 5px;"
                  >

                    <p
                      class="card-title"
                    >

                      <strong>
                        ${pre.prescription_name || "Prescription"}
                        •
                      </strong>

                      ${pre.take_at || "No time set"}

                    </p>

                  </div>

                </div>

              </div>

            </div>

          </center>

          <br>
        `;
      });
    }

    container.innerHTML = prehtml;
  } catch (error) {
    console.error("Alarms failed:", error);
  }
}

/* =========================
   GET DOCTORS
========================= */

async function getDoctors() {
  const params = new URLSearchParams({
    apikey: SUPABASE_KEY,
    role: "eq.2",
  });

  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/fayda-identy-test?${params}`,
  );

  if (!res.ok) {
    throw new Error(`Doctor request failed (${res.status})`);
  }

  const doctors = await res.json();

  if (!Array.isArray(doctors)) {
    throw new Error("Doctor data is not an array.");
  }

  return doctors;
}

/* =========================
   ADD APPOINTMENT FORM
========================= */

async function showAddAppointmentForm() {
  const main = document.getElementById("main");

  if (!main) {
    return;
  }

  main.innerHTML = `
    <br>

    <button
      type="button"
      class="btn btn"
      id="back-to-schedule-btn"
    >
      <i class="bi bi-arrow-left"></i> Back
    </button>

    <br>
    <br>

    <h1>
      <strong>
        Add Schedule
      </strong>
    </h1>
    <br>
    <br>
    <br>

    <div
      class="card"
      style="
        max-width: 600px;
        margin: 0 auto;
      "
    >

      <div class="card-body">

        <form id="appointment-form">

          <div class="mb-3">

            <label
              for="appointment-doctor"
              class="form-label"
            >
              Choose a Doctor
            </label>

            <select
              id="appointment-doctor"
              class="form-select"
              required
            >

              <option value="">
                Loading doctors...
              </option>

            </select>

          </div>

          <div class="mb-3">

            <label
              for="appointment-title"
              class="form-label"
            >
              Appointment title
            </label>

            <input
              type="text"
              id="appointment-title"
              class="form-control"
              placeholder="e.g. Doctor checkup"
              required
            />

          </div>

          <div class="mb-3">

            <label
              for="appointment-date"
              class="form-label"
            >
              Date
            </label>

            <input
              type="date"
              id="appointment-date"
              class="form-control"
              required
            />

          </div>

          <div class="mb-3">

            <label
              for="appointment-time"
              class="form-label"
            >
              Time
            </label>

            <input
              type="time"
              id="appointment-time"
              class="form-control"
              required
            />

          </div>

          <button
            type="submit"
            class="btn btn-outline-primary"
            id="save-appointment-btn"
          >
            Save Appointment
          </button>

        </form>

        <div
          id="appointment-form-message"
          style="margin-top: 15px;"
        ></div>

      </div>

    </div>
  `;

  const dateInput = document.getElementById("appointment-date");

  if (dateInput) {
    const today = new Date();

    const year = today.getFullYear();

    const month = String(today.getMonth() + 1).padStart(2, "0");

    const day = String(today.getDate()).padStart(2, "0");

    dateInput.min = `${year}-${month}-${day}`;
  }

  const backButton = document.getElementById("back-to-schedule-btn");

  if (backButton) {
    backButton.addEventListener("click", () => {
      appointments();
    });
  }

  const doctorSelect = document.getElementById("appointment-doctor");

  try {
    const doctors = await getDoctors();

    if (!doctorSelect) {
      return;
    }

    if (doctors.length === 0) {
      doctorSelect.innerHTML = `
        <option value="">
          No doctors available
        </option>
      `;

      return;
    }

    doctorSelect.innerHTML = `
      <option value="">
        Select a doctor
      </option>
    `;

    doctors.forEach((doctor) => {
      const option = document.createElement("option");

      option.value = doctor.id;

      const firstName = doctor.first_name || "";

      const lastName = doctor.last_name || "";

      const fullName = `${firstName} ${lastName}`.trim();

      option.textContent = fullName || `Doctor #${doctor.id}`;

      doctorSelect.appendChild(option);
    });
  } catch (error) {
    console.error("Could not load doctors:", error);

    if (doctorSelect) {
      doctorSelect.innerHTML = `
        <option value="">
          Unable to load doctors
        </option>
      `;
    }
  }

  const form = document.getElementById("appointment-form");

  if (form) {
    form.addEventListener("submit", saveAppointment);
  }
}

/* =========================
   SAVE APPOINTMENT
========================= */

async function saveAppointment(event) {
  event.preventDefault();

  if (!user_id) {
    alert("Please log in first.");
    return;
  }

  const doctorElement = document.getElementById("appointment-doctor");

  const titleElement = document.getElementById("appointment-title");

  const dateElement = document.getElementById("appointment-date");

  const timeElement = document.getElementById("appointment-time");

  const button = document.getElementById("save-appointment-btn");

  const message = document.getElementById("appointment-form-message");

  if (!doctorElement || !titleElement || !dateElement || !timeElement) {
    return;
  }

  const doctorId = doctorElement.value;

  const title = titleElement.value.trim();

  const date = dateElement.value;

  const time = timeElement.value;

  if (!doctorId || !title || !date || !time) {
    if (message) {
      message.innerHTML = `
        <div class="alert alert-warning">
          Please fill in all fields.
        </div>
      `;
    }

    return;
  }

  if (button) {
    button.disabled = true;
    button.innerHTML = "Saving...";
  }

  if (message) {
    message.innerHTML = "";
  }

  try {
    const appointmentData = {
      apointment_title: title,

      at: `${date}T${time}:00`,

      time: time,

      Apintment_for: user_id,

      appointmentby: doctorId,
    };

    console.log("Saving appointment:", appointmentData);

    const res = await fetch(`${SUPABASE_URL}/rest/v1/appointments`, {
      method: "POST",

      headers: {
        apikey: SUPABASE_KEY,

        Authorization: `Bearer ${SUPABASE_KEY}`,

        "Content-Type": "application/json",

        Prefer: "return=representation",
      },

      body: JSON.stringify(appointmentData),
    });

    const result = await res.json();

    if (!res.ok) {
      console.error("Appointment insert error:", result);

      throw new Error(
        result?.message || result?.hint || "Unable to save appointment.",
      );
    }

    if (message) {
      message.innerHTML = `
        <div class="alert alert-success">
          <i class="bi bi-check"></i> Appointment saved successfully.
        </div>
      `;
    }

    setTimeout(() => {
      appointments();
    }, 800);
  } catch (error) {
    console.error("Save appointment failed:", error);

    if (message) {
      message.innerHTML = `
        <div class="alert alert-danger">
          Unable to save the appointment.
          <br>
          <small>
            ${error.message}
          </small>
        </div>
      `;
    }

    if (button) {
      button.disabled = false;
      button.innerHTML = "Save Appointment";
    }
  }
}

/* =========================
   APPOINTMENTS
========================= */

async function appointments() {
  if (!user_id) {
    return;
  }

  setActiveSidebarLink("appointments");

  const params = new URLSearchParams({
    apikey: SUPABASE_KEY,
    Apintment_for: `eq.${user_id}`,
  });

  try {
    const res = await fetch(`${SUPABASE_URL}/rest/v1/appointments?${params}`);

    if (!res.ok) {
      throw new Error(`Appointment request failed (${res.status})`);
    }

    const data = await res.json();

    if (!Array.isArray(data)) {
      throw new Error("Appointment data is not an array.");
    }

    const main = document.getElementById("main");

    if (!main) {
      return;
    }

    main.innerHTML = `
      <br>

      <button
        type="button"
        class="add-item-btn"
        id="add-schedule-btn"
        style="text-align: right;"
      >

        <span class="plus-icon"></span>

        Add Schedule

      </button>

      <br>
      <br>

      <h1>
        <strong>
          Your schedule
        </strong>
      </h1>

      <br>

      <div id="schedule"></div>
    `;

    const addButton = document.getElementById("add-schedule-btn");

    if (addButton) {
      addButton.addEventListener("click", showAddAppointmentForm);
    }

    const container = document.getElementById("schedule");

    if (!container) {
      return;
    }

    let html = "";

    if (data.length === 0) {
      html = `
        <div class="card">

          <div class="card-body">

            <p>
              No appointments found.
            </p>

          </div>

        </div>
      `;
    } else {
      data.forEach((appointment) => {
        let appointmentDate = "No date set";

        if (appointment.at) {
          const date = new Date(appointment.at);

          if (!isNaN(date.getTime())) {
            appointmentDate = date.toLocaleDateString("en-US", {
              month: "short",
              day: "2-digit",
              year: "numeric",
            });
          }
        }

        let appointmentTime = appointment.time || "No time set";

        if (appointmentTime && appointmentTime.length >= 5) {
          appointmentTime = appointmentTime.slice(0, 5);
        }

        html += `
            <center>

              <div
                class="card"
                style="
                  margin-left: 20px;
                  margin-right: 20px;
                  text-align: left;
                  margin-bottom: 5px;
                  box-shadow:
                    0 4px 8px
                    rgba(0, 0, 0, 0.1);
                "
              >

                <div class="card-body">

                  <div class="flex">

                    <div>

                      <h4
                        class="btn btn-info"
                        style="
                          margin-top: 2px;
                          width: 30px;
                          height: 30px;
                          font-size: 10px;
                          display: flex;
                          align-items: center;
                          justify-content: center;
                          color: #5899E2;
                          background-color: #E8F3FF;
                          border-color: #65AFFF;
                          cursor: auto;
                          margin-right: 10px;
                        "
                      >

                        <i
                          class="bi bi-calendar2-week"
                        ></i>

                      </h4>

                    </div>

                    <div
                      style="margin-top: 5px;"
                    >

                      <p
                        class="card-title"
                      >

                        <strong>
                          ${appointment.apointment_title || "Appointment"}
                        </strong>

                        •
                        ${appointmentDate}

                        •

                        ${appointmentTime}

                      </p>

                    </div>

                  </div>

                </div>

              </div>

            </center>

            <br>
          `;
      });
    }

    container.innerHTML = html;
  } catch (error) {
    console.error("Appointments failed:", error);

    const main = document.getElementById("main");

    if (main) {
      main.innerHTML = `
        <br>

        <h1>
          <strong>
            Your schedule
          </strong>
        </h1>

        <br>

        <div class="card">

          <div class="card-body">

            <p>
              Unable to load appointments right now.
            </p>

          </div>

        </div>
      `;
    }
  }
}

/* =========================
   MY FAYDA
========================= */

async function myfayda() {
  if (!user_id) {
    return;
  }

  setActiveSidebarLink("myfayda");

  const main = document.getElementById("main");

  if (!main) {
    return;
  }

  const faydaParams = new URLSearchParams({
    apikey: SUPABASE_KEY,
    id: `eq.${user_id}`,
  });

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/fayda-identy-test?${faydaParams}`,
    );

    if (!res.ok) {
      throw new Error("Unable to load Fayda information.");
    }

    const data = await res.json();

    const account = Array.isArray(data) ? data[0] : data.value?.[0];

    if (!account) {
      main.innerHTML = `
        <br>

        <h1>
          <strong>
            My Fayda
          </strong>
        </h1>

        <br>

        <div class="card">

          <div class="card-body">

            <p>
              Unable to find your Fayda information.
            </p>

          </div>

        </div>
      `;

      return;
    }

    main.innerHTML = `
      <br>

      <h1>
        <strong>
          My Fayda
        </strong>
      </h1>

      <br>
      <br>

      <img
        class="rounded mx-auto d-block"
        src="${account.img || "assets/icons/logo_only_v1.png"}"
        alt="Fayda profile"
        width="90"
        style="border-radius: 50%;"
      />

      <br>

      <center>

        <h2>
          <strong>
            ${account.first_name || ""}
            ${account.last_name || ""}
          </strong>
        </h2>

      </center>

      <center>

        <p>
          <i
            class="bi bi-patch-check"
          ></i>

          Verified Fayda profile
        </p>

      </center>

      <br>
      <br>

      <center>

        <div class="dashboard-cards">

          <div class="card">

            <div class="card-body">

              <h1>
                <strong>
                  ${account.first_name || ""}
                </strong>
              </h1>

              <p>
                First Name
              </p>

            </div>

          </div>

          <div class="card">

            <div class="card-body">

              <h1>
                <strong>
                  ${account.sex || "Not available"}
                </strong>
              </h1>

              <p>
                Sex
              </p>

            </div>

          </div>

          <div class="card">

            <div class="card-body">

              <h1>
                <strong>
                  ${account.nationality || "Not available"}
                </strong>
              </h1>

              <p>
                Nationality
              </p>

            </div>

          </div>

          <div class="card">

            <div class="card-body">

              <h1>
                <strong>
                  ${account.birth || "Not available"}
                </strong>
              </h1>

              <p>
                Date of Birth
              </p>

            </div>

          </div>

          <div class="card">

            <div class="card-body">

              <h1>
                <strong>
                  ${account.phone || "Not available"}
                </strong>
              </h1>

              <p>
                Phone
              </p>

            </div>

          </div>

          <div class="card">

            <div class="card-body">

              <h1>
                <strong>
                  ${account.addr || "Not available"}
                </strong>
              </h1>

              <p>
                Address
              </p>

            </div>

          </div>

        </div>

      </center>
    `;
  } catch (error) {
    console.error("My Fayda failed:", error);

    main.innerHTML = `
      <br>

      <h1>
        <strong>
          My Fayda
        </strong>
      </h1>

      <br>

      <div class="card">

        <div class="card-body">

          <p>
            Unable to load your Fayda information right now.
          </p>

        </div>

      </div>
    `;
  }
}

/* =========================
   GLOBAL FUNCTIONS
========================= */

window.login = login;

window.dashboard = dashboard;

window.prescriptions = prescriptions;

window.alarms = alarms;

window.appointments = appointments;

window.myfayda = myfayda;

window.setupSidebarListeners = setupSidebarListeners;

window.showAddAppointmentForm = showAddAppointmentForm;

window.saveAppointment = saveAppointment;

/* =========================
   INITIAL SETUP
========================= */
