(() => {
  const simViewport = document.getElementById("simViewport");
  const simUrl = document.getElementById("simUrl");
  const simCursor = document.getElementById("simCursor");
  const simCursorLabel = document.getElementById("simCursorLabel");
  const simHighlight = document.getElementById("simHighlight");
  const simRippleLayer = document.getElementById("simRippleLayer");
  const simTaskInput = document.getElementById("simTaskInput");
  const simRunBtn = document.getElementById("simRunBtn");
  const simStatusBadge = document.getElementById("simStatusBadge");
  const simLogBox = document.getElementById("simLogBox");

  const presets = {
    tasks: {
      url: "https://tasks.google.com",
      sceneId: "scene-tasks",
      prompt: "Go to my Google Tasks and add a task called do homework"
    },
    spotify: {
      url: "https://open.spotify.com",
      sceneId: "scene-spotify",
      prompt: "Open Spotify and play a song"
    },
    elon: {
      url: "https://x.com/elonmusk",
      sceneId: "scene-elon",
      prompt: "Find details about Elon Musk from his official website"
    }
  };

  let activePreset = "tasks";
  let isRunning = false;
  let curX = 160;
  let curY = 140;

  function setStatus(state, text) {
    simStatusBadge.className = "sp-panel-badge";
    if (state) simStatusBadge.classList.add(state);
    simStatusBadge.textContent = text;
  }

  function appendLog(text, cls = "") {
    const line = document.createElement("div");
    line.className = `sim-log-line ${cls}`;
    line.textContent = text;
    simLogBox.appendChild(line);
    simLogBox.scrollTop = simLogBox.scrollHeight;
  }

  function switchScene(key) {
    activePreset = key;
    const cfg = presets[key];
    simUrl.textContent = cfg.url;

    document.querySelectorAll(".sim-scene").forEach((el) => {
      el.classList.toggle("active", el.id === cfg.sceneId);
    });
    document.querySelectorAll(".preset-chip").forEach((chip) => {
      chip.classList.toggle("active", chip.dataset.preset === key);
    });

    // Reset scene states
    const inputRow = document.getElementById("simTaskInputRow");
    const taskField = document.getElementById("simTaskField");
    inputRow.classList.add("hidden");
    taskField.value = "";
    document.querySelectorAll("#simTaskList li.newly-added").forEach((li) => li.remove());

    document.getElementById("simSpSearchText").textContent = "What do you want to play?";
    document.getElementById("simSpPlayBtn").textContent = "▶";
    document.getElementById("simSpStatus").textContent = "Paused";
    document.getElementById("simSpProgress").style.width = "0%";

    document.getElementById("simElonBio").classList.remove("extracted");
    simHighlight.classList.remove("visible");
  }

  function getRelativeCenter(el) {
    const vp = simViewport.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return {
      x: r.left - vp.left + r.width / 2,
      y: r.top - vp.top + r.height / 2,
      rect: {
        left: r.left - vp.left - 4,
        top: r.top - vp.top - 4,
        width: r.width + 8,
        height: r.height + 8
      }
    };
  }

  function moveCursorTo(targetEl, label, duration = 520) {
    const { x, y, rect } = getRelativeCenter(targetEl);
    simCursor.classList.add("visible");
    simCursorLabel.textContent = label;

    simHighlight.style.left = `${rect.left}px`;
    simHighlight.style.top = `${rect.top}px`;
    simHighlight.style.width = `${rect.width}px`;
    simHighlight.style.height = `${rect.height}px`;
    simHighlight.classList.add("visible");

    const startX = curX;
    const startY = curY;
    const dx = x - startX;
    const dy = y - startY;
    const dist = Math.hypot(dx, dy) || 1;
    const ctrlX = (startX + x) / 2 + (-dy / dist) * Math.min(34, dist * 0.16);
    const ctrlY = (startY + y) / 2 + (dx / dist) * Math.min(34, dist * 0.16);

    return new Promise((resolve) => {
      const start = performance.now();
      function frame(now) {
        const rawT = Math.min(1, (now - start) / duration);
        const t = rawT < 0.5 ? 4 * rawT * rawT * rawT : 1 - Math.pow(-2 * rawT + 2, 3) / 2;
        const inv = 1 - t;
        curX = inv * inv * startX + 2 * inv * t * ctrlX + t * t * x;
        curY = inv * inv * startY + 2 * inv * t * ctrlY + t * t * y;
        simCursor.style.transform = `translate3d(${curX.toFixed(1)}px, ${curY.toFixed(1)}px, 0)`;
        if (rawT < 1) {
          requestAnimationFrame(frame);
        } else {
          resolve({ x, y });
        }
      }
      requestAnimationFrame(frame);
    });
  }

  function spawnRipple(x, y) {
    const ripple = document.createElement("div");
    ripple.className = "sim-ripple";
    ripple.style.left = `${x}px`;
    ripple.style.top = `${y}px`;
    simRippleLayer.appendChild(ripple);
    setTimeout(() => ripple.remove(), 600);
  }

  function wait(ms) {
    return new Promise((r) => setTimeout(r, ms));
  }

  async function typeText(el, text, isInput = true) {
    if (isInput) el.value = "";
    else el.textContent = "";
    for (const ch of text) {
      if (isInput) el.value += ch;
      else el.textContent += ch;
      await wait(45);
    }
  }

  async function runTasksDemo() {
    switchScene("tasks");
    appendLog("[1] Navigating to tasks.google.com");
    await wait(350);

    const addBtn = document.getElementById("simAddTaskBtn");
    const pos1 = await moveCursorTo(addBtn, "Clicking 'Add a task'");
    spawnRipple(pos1.x, pos1.y);
    await wait(220);

    const inputRow = document.getElementById("simTaskInputRow");
    const taskField = document.getElementById("simTaskField");
    inputRow.classList.remove("hidden");
    appendLog("[2] Clicking task input & typing 'do homework'");

    const pos2 = await moveCursorTo(taskField, "Typing 'do homework'");
    spawnRipple(pos2.x, pos2.y);
    await typeText(taskField, "do homework", true);
    await wait(250);

    appendLog("[3] Pressing Enter to save task");
    inputRow.classList.add("hidden");
    const li = document.createElement("li");
    li.className = "newly-added";
    li.innerHTML = `<span class="task-circle"></span> do homework`;
    document.getElementById("simTaskList").prepend(li);
    await moveCursorTo(li, "Verified task added!");
    await wait(300);
    appendLog("Done: 'do homework' added to Google Tasks.", "ok");
  }

  async function runSpotifyDemo() {
    switchScene("spotify");
    appendLog("[1] Navigating to open.spotify.com");
    await wait(350);

    const searchEl = document.getElementById("simSpSearch");
    const searchTextEl = document.getElementById("simSpSearchText");
    const pos1 = await moveCursorTo(searchEl, "Searching track...");
    spawnRipple(pos1.x, pos1.y);
    await typeText(searchTextEl, "Midnight City - M83", false);
    appendLog("[2] Found 'Midnight City' by M83");
    await wait(250);

    const playBtn = document.getElementById("simSpPlayBtn");
    const pos2 = await moveCursorTo(playBtn, "Clicking Play");
    spawnRipple(pos2.x, pos2.y);
    playBtn.textContent = "❚❚";
    document.getElementById("simSpStatus").textContent = "Playing • Midnight City";
    document.getElementById("simSpProgress").style.width = "62%";
    appendLog("Done: Song is now playing on Spotify.", "ok");
  }

  async function runElonDemo() {
    switchScene("elon");
    appendLog("[1] Opening x.com/elonmusk");
    await wait(350);

    const bioEl = document.getElementById("simElonBio");
    const pos1 = await moveCursorTo(bioEl, "Reading page details...");
    spawnRipple(pos1.x, pos1.y);
    bioEl.classList.add("extracted");
    appendLog("[2] Extracting key roles: SpaceX, Tesla, xAI, Neuralink, X");
    await wait(450);

    const badgesEl = document.getElementById("simElonHighlight");
    await moveCursorTo(badgesEl, "Summarizing details");
    await wait(300);
    appendLog("Done: Elon Musk leads Tesla, SpaceX, xAI, Neuralink & X.", "ok");
  }

  async function runDemo() {
    if (isRunning) return;
    isRunning = true;
    simRunBtn.disabled = true;
    simLogBox.innerHTML = "";
    setStatus("running", "Running...");

    const text = simTaskInput.value.toLowerCase();
    let mode = activePreset;
    if (text.includes("spotify") || text.includes("song") || text.includes("play")) {
      mode = "spotify";
    } else if (text.includes("elon") || text.includes("musk")) {
      mode = "elon";
    } else if (text.includes("task") || text.includes("homework")) {
      mode = "tasks";
    }

    try {
      if (mode === "spotify") await runSpotifyDemo();
      else if (mode === "elon") await runElonDemo();
      else await runTasksDemo();
      setStatus("done", "Done");
    } finally {
      await wait(700);
      simCursor.classList.remove("visible");
      simHighlight.classList.remove("visible");
      simRunBtn.disabled = false;
      isRunning = false;
    }
  }

  document.querySelectorAll(".preset-chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      if (isRunning) return;
      const key = chip.dataset.preset;
      switchScene(key);
      simTaskInput.value = presets[key].prompt;
      setStatus("", "Ready");
      simLogBox.innerHTML = `<div class="sim-log-line muted">Preset loaded. Click <strong>Run Demo Task</strong> to watch it execute.</div>`;
    });
  });

  simRunBtn.addEventListener("click", runDemo);
})();
