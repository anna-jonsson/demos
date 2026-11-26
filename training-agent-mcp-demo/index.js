const historyEl = document.getElementById("history");
const inputEl = document.getElementById("cmd-input");
const promptLabelEl = document.getElementById("prompt-label");
const terminalBody = document.getElementById("terminal-body");
const inputLine = document.getElementById("input-line");

const btnStep1 = document.getElementById("btn-step1");
const btnStep2 = document.getElementById("btn-step2");
const btnReset = document.getElementById("btn-reset");

let mode = "bash"; // "bash" | "vibe" | "busy"

const DEFAULT_SKILL_PROMPT =
    "/coach-skill I have around 45 minutes on Tuesday and Thursday evenings, and up to 2 hours on weekends. Please generate and save Week 1's training files to my Zwift folder.";

const VIBE_BANNER_HTML = `
<pre class="vibe-banner">╭────────────────────────────────────────────────────────────╮
│ Mistral Vibe                                               │
│ Model: mistral-large-latest                                │
│ MCP: strava_coach (connected), zwift_coach (connected)     │
│ Skills: /coach-skill                                       │
╰────────────────────────────────────────────────────────────╯</pre>
<div class="help-text">Type <code>/coach-skill</code> (with optional schedule details) or click <strong>2. Run /coach-skill</strong> above.</div>
`;

const TOOL_STEPS = [
    "Calling tool: strava_coach:get_recent_activities(limit=5)",
    "Calling tool: strava_coach:get_athlete_zones()",
    "Calling tool: zwift_coach:list_custom_zwift_workouts()",
    'Calling tool: zwift_coach:create_zwift_workout(filename="W1_Tue_SweetSpot_45m.zwo", ...)',
    'Calling tool: zwift_coach:create_zwift_workout(filename="W1_Thu_Zone2_Cadence_45m.zwo", ...)',
    'Calling tool: zwift_coach:create_zwift_workout(filename="W1_Sat_Endurance_95m.zwo", ...)'
];

const PLAN_OUTPUT_HTML = `
<div class="output">
  <h3>Coach's Summary</h3>
  <p>Based on your last 5 Strava activities (3 VirtualRides, 1 Run, 1 Gravel Ride) and your profile (<strong>FTP:</strong> 255 W | <strong>Max HR:</strong> 188 bpm | <strong>Weight:</strong> 76 kg):</p>
  <ul>
    <li><strong>Intensity Distribution:</strong> 68% of recent riding was spent in Zone 3 (sweet spot) with minimal low-aerobic Zone 2 volume or VO2-max stimulus.</li>
    <li><strong>Training Load:</strong> Acute fatigue is moderate after Sunday's 90-minute hilly ride (Suffer Score: 118), so Week 1 builds an aerobic base with 45-min weekday sessions.</li>
    <li><strong>Cross-Training Spacing:</strong> Biweekly runs are placed on Wednesdays/Fridays to leave at least 24 hours before hard Zwift intervals.</li>
  </ul>

  <h3>4-Week Zwift Training Plan (3:1 Progressive Overload)</h3>

  <h4>Week 1: Aerobic Foundation &amp; Controlled Sweet Spot</h4>
  <table>
    <thead>
      <tr><th>Day</th><th>Activity</th><th>Workout Name</th><th>Duration</th><th>Target Zones / Power</th><th>Purpose</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Mon</strong></td><td>Rest</td><td>Active Mobility / Off</td><td>—</td><td>—</td><td>Recovery</td></tr>
      <tr><td><strong>Tue</strong></td><td>Zwift Ride</td><td><code>W1_Tue_SweetSpot_45m</code> <em>(Saved)</em></td><td>45 min</td><td>2 × 12 min @ 88–92% FTP (225–235 W)</td><td>Sub-threshold endurance</td></tr>
      <tr><td><strong>Wed</strong></td><td>Run</td><td>Easy Aerobic Run</td><td>40 min</td><td>HR Zone 2 (132–146 bpm)</td><td>Cross-training base</td></tr>
      <tr><td><strong>Thu</strong></td><td>Zwift Ride</td><td><code>W1_Thu_Zone2_Cadence_45m</code> <em>(Saved)</em></td><td>45 min</td><td>68–73% FTP (173–186 W) + 100 rpm drills</td><td>Pedaling efficiency</td></tr>
      <tr><td><strong>Fri</strong></td><td>Rest</td><td>Complete Rest</td><td>—</td><td>—</td><td>Pre-weekend recovery</td></tr>
      <tr><td><strong>Sat</strong></td><td>Zwift Ride</td><td><code>W1_Sat_Endurance_95m</code> <em>(Saved)</em></td><td>95 min</td><td>65–72% FTP (166–184 W)</td><td>Aerobic durability</td></tr>
      <tr><td><strong>Sun</strong></td><td>Zwift Free Ride</td><td>Watopia: <em>Tempus Fugit</em></td><td>60 min</td><td>Zone 1–2 (&lt;175 W)</td><td>Low-stress spin</td></tr>
    </tbody>
  </table>

  <h4>Week 2: Threshold Progression</h4>
  <table>
    <thead>
      <tr><th>Day</th><th>Activity</th><th>Workout Name</th><th>Duration</th><th>Target Zones / Power</th><th>Purpose</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Tue</strong></td><td>Zwift Ride</td><td>Over-Unders (Custom)</td><td>45 min</td><td>3 × 9 min (2m @ 95% / 1m @ 105% FTP)</td><td>Lactate clearance</td></tr>
      <tr><td><strong>Thu</strong></td><td>Zwift Ride</td><td>Zone 2 Steady</td><td>45 min</td><td>70–75% FTP (178–191 W)</td><td>Aerobic volume</td></tr>
      <tr><td><strong>Fri</strong></td><td>Run</td><td>Easy Trail/Road Run</td><td>45 min</td><td>HR Zone 2 (132–146 bpm)</td><td>Biweekly cross-training</td></tr>
      <tr><td><strong>Sat</strong></td><td>Zwift Ride</td><td>Endurance + Tempo Finish</td><td>110 min</td><td>85 min @ 68% FTP + 15 min @ 85% FTP</td><td>Fatigue resistance</td></tr>
    </tbody>
  </table>

  <h4>Week 3: Peak Overload (VO2-Max &amp; Threshold)</h4>
  <table>
    <thead>
      <tr><th>Day</th><th>Activity</th><th>Workout Name</th><th>Duration</th><th>Target Zones / Power</th><th>Purpose</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Tue</strong></td><td>Zwift Ride</td><td>VO2-Max Repeats (Custom)</td><td>45 min</td><td>5 × 3 min @ 112–116% FTP (285–296 W)</td><td>Raise aerobic ceiling</td></tr>
      <tr><td><strong>Wed</strong></td><td>Run</td><td>Easy Recovery Run</td><td>35 min</td><td>HR Zone 1–2 (&lt;142 bpm)</td><td>Low-impact cross-training</td></tr>
      <tr><td><strong>Thu</strong></td><td>Zwift Ride</td><td>Low-Intensity Aerobic</td><td>45 min</td><td>65–70% FTP (166–178 W)</td><td>Active recovery</td></tr>
      <tr><td><strong>Sat</strong></td><td>Zwift Ride</td><td>Sustained Threshold</td><td>120 min</td><td>2 × 20 min @ 96–100% FTP (245–255 W)</td><td>Sustained race power</td></tr>
    </tbody>
  </table>

  <h4>Week 4: Deload &amp; Recovery</h4>
  <table>
    <thead>
      <tr><th>Day</th><th>Activity</th><th>Workout Name</th><th>Duration</th><th>Target Zones / Power</th><th>Purpose</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Tue</strong></td><td>Zwift Ride</td><td>Threshold Openers</td><td>45 min</td><td>3 × 5 min @ 95% FTP (242 W)</td><td>Maintain sharpness</td></tr>
      <tr><td><strong>Thu</strong></td><td>Zwift Ride</td><td>Easy Zone 2 Spin</td><td>45 min</td><td>65% FTP (166 W)</td><td>Light blood flow</td></tr>
      <tr><td><strong>Sat</strong></td><td>Zwift Workout</td><td><em>Zwift Ramp Test</em> (Built-in)</td><td>45 min</td><td>Progressive ramp to failure</td><td>Re-assess FTP</td></tr>
    </tbody>
  </table>

  <h4>Saved Zwift Workout Files (Week 1)</h4>
  <ul>
    <li><code>W1_Tue_SweetSpot_45m.zwo</code></li>
    <li><code>W1_Thu_Zone2_Cadence_45m.zwo</code></li>
    <li><code>W1_Sat_Endurance_95m.zwo</code></li>
  </ul>
</div>
`;

function scrollToBottom() {
    terminalBody.scrollTop = terminalBody.scrollHeight;
}

function appendHTML(html) {
    const wrapper = document.createElement("div");
    wrapper.innerHTML = html;
    historyEl.appendChild(wrapper);
    scrollToBottom();
    return wrapper;
}

function setPromptMode(newMode) {
    mode = newMode;
    if (mode === "bash") {
        promptLabelEl.innerHTML = `<span class="user">user@machine</span>:<span class="path">~</span>$ `;
        inputEl.placeholder = "Type 'vibe' and press Enter...";
        inputLine.style.display = "flex";
        btnStep1.disabled = false;
        btnStep2.disabled = true;
    } else if (mode === "vibe") {
        promptLabelEl.innerHTML = `<span class="skill">&gt;</span> `;
        inputEl.placeholder = "Type '/coach-skill' and press Enter...";
        inputLine.style.display = "flex";
        btnStep1.disabled = true;
        btnStep2.disabled = false;
    } else if (mode === "busy") {
        inputLine.style.display = "none";
        btnStep1.disabled = true;
        btnStep2.disabled = true;
    }
    if (mode !== "busy") inputEl.focus();
}

function startVibe() {
    appendHTML(`<div><span class="user">user@machine</span>:<span class="path">~</span>$ vibe</div>`);
    setPromptMode("busy");

    setTimeout(() => {
        appendHTML(VIBE_BANNER_HTML);
        setPromptMode("vibe");
    }, 350);
}

async function runCoachSkill(rawCommand) {
    const rest = rawCommand.replace(/^\/coach-skill\s*/i, "");
    appendHTML(
        `<div><span class="skill">&gt;</span> <span class="skill">/coach-skill</span> ${escapeHtml(rest)}</div>`
    );
    setPromptMode("busy");

    for (const stepText of TOOL_STEPS) {
        const row = appendHTML(`<div class="tool-call">${stepText} ...</div>`);
        await sleep(420);
        row.querySelector(".tool-call").innerHTML = `${stepText} ... <span class="tool-ok">OK</span>`;
        scrollToBottom();
    }

    await sleep(300);
    appendHTML(PLAN_OUTPUT_HTML);
    setPromptMode("vibe");
}

function handleCommand(cmd) {
    const trimmed = cmd.trim();
    if (!trimmed) return;

    if (mode === "bash") {
        if (trimmed === "vibe") {
            startVibe();
        } else {
            appendHTML(
                `<div><span class="user">user@machine</span>:<span class="path">~</span>$ ${escapeHtml(trimmed)}</div>` +
                `<div class="error">bash: ${escapeHtml(trimmed.split(" ")[0])}: type <strong>vibe</strong> first to initialize MCP servers.</div>`
            );
        }
    } else if (mode === "vibe") {
        if (trimmed.toLowerCase().startsWith("/coach-skill")) {
            runCoachSkill(trimmed);
        } else if (trimmed === "exit" || trimmed === "/exit") {
            appendHTML(`<div><span class="skill">&gt;</span> ${escapeHtml(trimmed)}</div><div class="help-text">Disconnected MCP servers.</div>`);
            setPromptMode("bash");
        } else {
            appendHTML(
                `<div><span class="skill">&gt;</span> ${escapeHtml(trimmed)}</div>` +
                `<div class="help-text">Tip: Start your prompt with <code>/coach-skill</code> to trigger the Strava + Zwift MCP workflow.</div>`
            );
        }
    }
}
function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
}
function escapeHtml(str) {
    return str.replace(/[&<>"']/g, (m) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[m]));
}
inputEl.addEventListener("keydown", (e) => {
    if (e.key === "Enter") {
        const val = inputEl.value;
        inputEl.value = "";
        handleCommand(val);
    }
});
terminalBody.addEventListener("click", () => {
    if (mode !== "busy") inputEl.focus();
});
btnStep1.addEventListener("click", () => {
    if (mode === "bash") startVibe();
});
btnStep2.addEventListener("click", () => {
    if (mode === "vibe") runCoachSkill(DEFAULT_SKILL_PROMPT);
});
btnReset.addEventListener("click", () => {
    historyEl.innerHTML = "";
    inputEl.value = "";
    setPromptMode("bash");
});