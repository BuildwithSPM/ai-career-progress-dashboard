const STORAGE_KEY = "ai-career-progress-v1";
const STATUS_ORDER = ["Not Started", "Attended", "In Progress", "Practised", "Implemented", "Reviewed", "On Hold"];
const DEPTH_MEANING = {
  L0: "Not started",
  L1: "Awareness: know what it is and when to use it",
  L2: "Working: use it with guidance",
  L3: "Independent: build, test, troubleshoot",
  L4: "Architect: choose and defend trade-offs"
};
const DEPTH_ORDER = Object.keys(DEPTH_MEANING);
const DEPTH_SHORT = { L0: "Not started", L1: "Awareness", L2: "Working", L3: "Independent", L4: "Architect" };
const INTERVIEW_MEANING = {
  L1: "Basic understanding",
  L2: "Can explain and apply independently",
  L3: "Can justify decisions in realistic scenarios (needs a practical exercise, design review or mock interview)"
};

function levelLegend() {
  return `<details class="level-legend">
    <summary>What do the L levels mean?</summary>
    <div class="legend-grid">
      <div><strong>Learning depth (L0-L4)</strong> - how well you know the topic<ul>${DEPTH_ORDER.map((depth) => `<li><b>${depth}</b> ${escapeHtml(DEPTH_MEANING[depth])}</li>`).join("")}</ul></div>
      <div><strong>Interview level (L1-L3)</strong> - how well you perform when assessed<ul>${Object.entries(INTERVIEW_MEANING).map(([level, text]) => `<li><b>${level}</b> ${escapeHtml(text)}</li>`).join("")}</ul></div>
    </div>
  </details>`;
}
const STAGE_STATUS = ["Not Started", "Planning", "Active", "Completed"];
const STAGE_GATES = {
  F0: [],
  F1: ["G1"],
  F2: ["G2", "G3"],
  F3: ["G4"],
  F4: ["G5"],
  F5: ["G6"]
};
const AI_FREELANCE_STAGES = [
  ["F0", "Market validation"],
  ["F1", "Skill verification"],
  ["F2", "Practical delivery"],
  ["F3", "Portfolio readiness"],
  ["F4", "Service definition"],
  ["F5", "Profile and acquisition"],
  ["F6", "Paid delivery"]
];
const PRACTICAL_RUBRIC = [
  ["requirements", "Requirement understanding"],
  ["formulation", "Problem formulation"],
  ["data", "Data handling"],
  ["selection", "Algorithm or model selection"],
  ["implementation", "Implementation"],
  ["testing", "Testing and evaluation"],
  ["debugging", "Debugging and troubleshooting"],
  ["documentation", "Documentation"],
  ["decisions", "Technical decision-making"],
  ["delivery", "Delivery quality"]
];
const AI_STAGE_FIELDS = {
  F0: [
    ["reviewedOn", "Research checked on", "date"],
    ["sources", "Dated source URLs and notes", "textarea"],
    ["requirements", "Actual client requirements", "textarea"],
    ["deliverables", "Typical deliverables", "textarea"],
    ["requiredSkills", "Required skills and tools", "textarea"],
    ["competition", "Competition and comparable offers", "textarea"],
    ["publishedBudgets", "Published project budgets (or state that listings showed none)", "textarea"],
    ["estimatedRates", "Estimated rates, assumptions, and currency (keep separate from published budgets)", "textarea"],
    ["duration", "Published or observed project duration", "textarea"],
    ["entryBarriers", "Entry barriers and profile requirements", "textarea"],
    ["repeatPotential", "Repeat-business potential and evidence", "textarea"]
  ],
  F1: [
    ["understanding", "Conceptual understanding demonstrated", "textarea"],
    ["toolProficiency", "Tools and technical fundamentals verified", "textarea"],
    ["independentImplementation", "Independent implementation evidence", "textarea"],
    ["prerequisites", "Prerequisites checked (include IDs and gaps)", "textarea"],
    ["evidence", "Skill-verification evidence link or description", "text"]
  ],
  F2: [
    ["assignmentNotes", "Assignment result and requirement analysis", "textarea"],
    ["debuggingNotes", "Debugging and troubleshooting evidence", "textarea"],
    ["qualityNotes", "Quality review and acceptance result", "textarea"],
    ["effortEstimate", "Actual time spent and estimate variance", "textarea"],
    ["practicalEvidence", "Practical code, project, or evidence link", "text"]
  ],
  F3: [
    ["projectType", "Project type", "select", ["", "Personal simulation", "Client project (approved and sanitised)"]],
    ["repository", "GitHub repository or project link", "text"],
    ["documentation", "Documentation and business-problem explanation", "textarea"],
    ["demonstration", "Screenshots or demonstration", "textarea"],
    ["solution", "Solution and result summary", "textarea"],
    ["simulationLabel", "How personal work is distinguished from client work", "textarea"]
  ],
  F4: [
    ["customer", "Target customer", "textarea"],
    ["problem", "Customer problem and outcome", "textarea"],
    ["deliverables", "Deliverables", "textarea"],
    ["scope", "Included scope", "textarea"],
    ["exclusions", "Exclusions and boundaries", "textarea"],
    ["inputs", "Required client inputs and access", "textarea"],
    ["timeline", "Timeline and assumptions", "textarea"],
    ["pricingApproach", "Pricing approach and estimate basis (not an unverified market rate)", "textarea"],
    ["acceptance", "Acceptance criteria", "textarea"]
  ],
  F5: [
    ["platform", "Platform or channel selected", "select", ["", "Upwork", "Fiverr", "Freelancer.com", "Toptal", "Contra", "Professional community", "Direct referral"]],
    ["headline", "Client-focused headline", "text"],
    ["overview", "Profile overview using verified experience only", "textarea"],
    ["keywords", "Skills and search keywords", "textarea"],
    ["experience", "Relevant experience and certifications", "textarea"],
    ["portfolioPresentation", "Portfolio presentation and verified proof", "textarea"],
    ["serviceDescription", "Copy-ready service description", "textarea"],
    ["proposalDraft", "Tailored proposal draft (problem, proof, approach, deliverables, timeline, question, next step)", "textarea"],
    ["clientScreening", "Client credibility, budget, fit, and scope-risk checks", "textarea"]
  ],
  F6: [
    ["requirements", "Requirements gathered and confirmed", "textarea"],
    ["scopeMilestones", "Agreed scope, exclusions, dates, and milestones", "textarea"],
    ["estimation", "Effort estimate, assumptions, complexity, and risk", "textarea"],
    ["agreement", "Written agreement and payment-safety checks (no client or contract details)", "textarea"],
    ["developmentTesting", "Development, testing, and acceptance evidence", "textarea"],
    ["updates", "Progress-update and issue-escalation plan", "textarea"],
    ["handover", "Delivery, documentation, and handover", "textarea"],
    ["revisions", "Revision/support limits and feedback or repeat-work notes", "textarea"]
  ]
};
const AI_STAGE_REQUIRED_FIELDS = {
  F0: AI_STAGE_FIELDS.F0.map(([key]) => key),
  F1: AI_STAGE_FIELDS.F1.map(([key]) => key),
  F2: AI_STAGE_FIELDS.F2.map(([key]) => key),
  F3: AI_STAGE_FIELDS.F3.map(([key]) => key),
  F4: AI_STAGE_FIELDS.F4.map(([key]) => key),
  F5: AI_STAGE_FIELDS.F5.map(([key]) => key),
  F6: AI_STAGE_FIELDS.F6.map(([key]) => key)
};
const AI_STAGE_GUIDANCE = {
  F4: "Use a written scope with inclusions, exclusions, required inputs, timeline assumptions, acceptance checks, and revision limits. Compare hourly, fixed-scope, and milestone approaches using your own effort and risk assumptions; do not treat marketplace listings as guaranteed rates.",
  F5: "A tailored proposal should state: the client's problem; relevant demonstrated experience; proposed approach; deliverables; estimated timeline; one important clarification; and an appropriate next step. Screen client credibility, unrealistic budgets, access requests, and scope risks. Review current official platform rules before acting.",
  F6: "Use written requirements and scope, realistic effort/risk estimates, agreed milestones, test and acceptance evidence, written progress updates, documented handover, and explicit revision/support limits. Verify payment safety and keep client/contract details out of this tracker."
};
const DEFAULT_PROGRESS = {
  "Class attended": "",
  "Date completed": "",
  "Concepts covered": "",
  "Practice completed": "",
  "Assignment completed": "",
  "Implementation evidence": "",
  "Learning depth": "L0",
  "Status": "Not Started",
  "Confidence level": "",
  "Remarks": ""
};

const ROLE_KEYS = ["arch", "pm", "freelance"];
const DEFAULT_REMINDERS = { roles: ["arch", "pm", "freelance"], days: [1, 2, 3, 4, 5], time: "19:00", minutes: 60, weeks: 4, notify: false, lastNotice: "" };

let roadmap;
let freelanceCatalog;
let items = [];
let itemById = new Map();
let pathByTopic = new Map();
let simulatedPractised = null;
let appState = { items: {}, gates: {}, stages: {}, ...careerStateFrom({}), preferences: normalizePreferences() };
let currentView = "dashboard";
let installPrompt;
let topicPageSize = 24;
let topicLimit = topicPageSize;
const openAIStages = new Set();

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[char]);
}

function roleList(roles) {
  return Array.isArray(roles) ? roles : String(roles || "").split(",").map((role) => role.trim()).filter(Boolean);
}

function progressFor(id) {
  return { ...DEFAULT_PROGRESS, ...(appState.items[id] || {}) };
}

function isDone(id) {
  return ["Implemented", "Reviewed"].includes(progressFor(id)["Status"]);
}

function isAtLeastPractised(id) {
  if (simulatedPractised && simulatedPractised.has(id)) return true;
  const status = progressFor(id)["Status"];
  return ["Practised", "Implemented", "Reviewed"].includes(status);
}

function isCovered(id) {
  if (simulatedPractised && simulatedPractised.has(id)) return true;
  return ["Attended", "In Progress", "Practised", "Implemented", "Reviewed"].includes(progressFor(id)["Status"]);
}

function normalizePreferences(saved) {
  const source = saved && typeof saved === "object" ? saved : {};
  const reminders = source.reminders && typeof source.reminders === "object" ? source.reminders : {};
  const roles = Array.isArray(reminders.roles) ? reminders.roles.filter((role) => ROLE_KEYS.includes(role)) : DEFAULT_REMINDERS.roles;
  const days = Array.isArray(reminders.days) ? reminders.days.map(Number).filter((day) => day >= 0 && day <= 6) : DEFAULT_REMINDERS.days;
  return {
    scalerTrack: source.scalerTrack === "beginner" ? "beginner" : "advanced",
    reminders: {
      roles: roles.length ? [...new Set(roles)] : [...DEFAULT_REMINDERS.roles],
      days: days.length ? [...new Set(days)].sort() : [...DEFAULT_REMINDERS.days],
      time: /^([01]\d|2[0-3]):[0-5]\d$/.test(reminders.time) ? reminders.time : DEFAULT_REMINDERS.time,
      minutes: [30, 45, 60, 90, 120].includes(Number(reminders.minutes)) ? Number(reminders.minutes) : DEFAULT_REMINDERS.minutes,
      weeks: [1, 2, 4, 8].includes(Number(reminders.weeks)) ? Number(reminders.weeks) : DEFAULT_REMINDERS.weeks,
      notify: Boolean(reminders.notify),
      lastNotice: typeof reminders.lastNotice === "string" ? reminders.lastNotice : ""
    }
  };
}

function prerequisitesFor(item) {
  if (item.kind === "scaler") return [];
  if (item.kind === "additional") return [...new Set([item.parent, ...(item.prereqs || [])])];
  if (item.kind === "cross") return [item.introduced_at];
  if (item.kind === "project") return [...new Set([item.start_after, ...expandSkillReferences(item.topics)])];
  return [];
}

function eligibilityFor(item, track) {
  if (item.kind === "scaler") {
    const optional = ["Optional", "Elective"].includes(item.type);
    return {
      unlocked: true,
      missing: [],
      optional,
      text: optional
        ? "Scaler topics are never locked. This elective/optional branch is not required for the core role path."
        : "Scaler topics are never locked; learn them in your enrolled track order."
    };
  }
  const prerequisites = prerequisitesFor(item);
  const parentId = item.kind === "additional" ? item.parent : "";
  const missing = prerequisites.filter((id) => {
    if (item.kind === "cross" && id === item.introduced_at) return !isCovered(id);
    if (item.kind === "additional" && id === parentId && !(item.prereqs || []).includes(parentId)) return !isCovered(id);
    return !isAtLeastPractised(id);
  });
  const thresholdText = item.kind === "project"
    ? "The project start topic and all listed project topics need Practised or better."
    : item.kind === "cross"
      ? "Its introductory Scaler topic needs Attended or later."
      : item.kind === "additional"
        ? "The parent Scaler topic needs Attended or later; explicitly listed dependencies need Practised or better."
        : "Listed dependencies need Practised or better.";
  // Earlier role items on the same path (sharing a role with this item) must all be Practised first.
  const pending = (item.kind === "additional" || item.kind === "project")
    ? earlierRoleSiblings(item, track).filter((entry) => !isAtLeastPractised(entry.id))
    : [];
  const pendingIds = pending.map((entry) => entry.id);
  const allMissing = [...new Set([...missing, ...pendingIds])];
  const pendingList = pending.map((entry) => ({ id: entry.id, name: entry.name, status: progressFor(entry.id)["Status"] }));
  if (!allMissing.length) {
    return { unlocked: true, missing: [], pending: [], text: "Prerequisites met. This role item is ready to start." };
  }
  // The Scaler parent can be complete while earlier role topics are still pending.
  if (!missing.length && pendingIds.length) {
    return {
      unlocked: false,
      missing: allMissing,
      pending: pendingList,
      text: `Locked: its Scaler topic is complete, but ${pendingIds.length} earlier role topic${pendingIds.length === 1 ? " is" : "s are"} still pending on this path. Finish them in order to unlock this topic.`
    };
  }
  return {
    unlocked: false,
    missing: allMissing,
    pending: pendingList,
    text: `Cover ${allMissing.map((id) => `${id} ${itemById.get(id) ? itemById.get(id).name : ""}`).join("; ")} first. ${thresholdText}`
  };
}

// Role items earlier on the same role path (shared SA, TA or PM role), in path order. Strict order: no category filter.
// Tracks a role item belongs to: arch (SA/TA), pm (PM) and freelance (referenced by a freelance stage). AI Engineer is not a path here. Cached per item.
const roleTrackCache = new Map();
function roleTracks(item) {
  if (roleTrackCache.has(item.id)) return roleTrackCache.get(item.id);
  const tracks = new Set();
  const roles = roleList(item.roles);
  // Role items use SA/TA/PM; projects use arch/pm.
  if (roles.includes("SA") || roles.includes("TA") || roles.includes("arch")) tracks.add("arch");
  if (roles.includes("PM") || roles.includes("pm")) tracks.add("pm");
  if (item.kind === "additional" && isFreelanceReference(item.id)) tracks.add("freelance");
  roleTrackCache.set(item.id, tracks);
  return tracks;
}

// Earlier role items on the same path, in path order. `track` limits the check to one target role;
// without it, every track the item belongs to is checked (used by the topic card).
function earlierRoleSiblings(item, track) {
  const index = items.indexOf(item);
  if (index <= 0) return [];
  const wanted = track ? new Set([track]) : roleTracks(item);
  if (!wanted.size) return [];
  return items.slice(0, index).filter((entry) => (entry.kind === "additional" || entry.kind === "project")
    && [...roleTracks(entry)].some((name) => wanted.has(name)));
}

// Expandable list of the earlier role topics that block this one. Closed by default.
function pendingListHtml(eligibility) {
  if (!eligibility.pending || !eligibility.pending.length) return "";
  return `<details class="pending-list"><summary>Pending earlier role topics (${eligibility.pending.length}): open to see them</summary>
    <ol class="plain-list compact">${eligibility.pending.map((entry) => `<li>${gotoTopicButton(entry.id, `${entry.id} ${entry.name}`)} <small>${escapeHtml(entry.status)}</small></li>`).join("")}</ol>
  </details>`;
}

function isOnHold(id) {
  return progressFor(id)["Status"] === "On Hold";
}

function buildItems() {
  const scaler = roadmap.scaler_topics.map((topic) => ({ ...topic, kind: "scaler" }));
  const additional = roadmap.additional_topics.map((topic) => ({ ...topic, kind: "additional" }));
  const crossCutting = roadmap.cross_cutting.map((topic) => ({ ...topic, kind: "cross" }));
  const projects = roadmap.projects.map((topic) => ({ ...topic, kind: "project" }));
  // Interleave role items right after the Scaler topic they build on.
  const anchored = new Map();
  const tail = [];
  [...additional, ...crossCutting, ...projects].forEach((item) => {
    const anchor = item.kind === "additional" ? item.parent : item.kind === "cross" ? item.introduced_at : item.start_after;
    if (anchor && scaler.some((topic) => topic.id === anchor)) {
      if (!anchored.has(anchor)) anchored.set(anchor, []);
      anchored.get(anchor).push(item);
    } else {
      tail.push(item);
    }
  });
  items = [...scaler.flatMap((topic) => [topic, ...(anchored.get(topic.id) || [])]), ...tail];
  itemById = new Map(items.map((item) => [item.id, item]));
  pathByTopic = new Map((roadmap.career_path_map || []).map((entry) => [entry.scaler_topic_id, entry]));
}

function readSavedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object" || !saved.items) throw new Error("The saved progress file is not in a supported format.");
    const validIds = new Set(items.map((item) => item.id));
    appState = {
      items: Object.fromEntries(Object.entries(saved.items).filter(([id]) => validIds.has(id))),
      gates: saved.gates && typeof saved.gates === "object" ? saved.gates : {},
      stages: saved.stages && typeof saved.stages === "object" ? saved.stages : {},
      ...careerStateFrom(saved),
      preferences: normalizePreferences(saved.preferences),
      updatedAt: typeof saved.updatedAt === "string" ? saved.updatedAt : ""
    };
    updateSaveIndicator("Saved on this device");
  } catch (error) {
    appState = { items: {}, gates: {}, stages: {}, ...careerStateFrom({}), preferences: normalizePreferences(), updatedAt: "" };
    showMessage(`Could not read saved progress: ${error.message}`, true);
  }
}

function writeSavedState(stamp) {
  try {
    appState.updatedAt = typeof stamp === "string" ? stamp : new Date().toISOString();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(appState));
    updateSaveIndicator("Saved on this device");
    if (typeof stamp !== "string") scheduleDriveSave();
    return true;
  } catch (error) {
    updateSaveIndicator("Not saved");
    showMessage(`Could not save progress in this browser: ${error.message}. Download a backup before leaving.`, true);
    return false;
  }
}

function updateSaveIndicator(text) {
  $("#save-indicator").textContent = text;
}

function showMessage(text, isError) {
  const box = $("#app-message");
  box.textContent = text;
  box.classList.toggle("is-error", Boolean(isError));
  box.hidden = false;
  window.clearTimeout(showMessage.timeout);
  showMessage.timeout = window.setTimeout(() => { box.hidden = true; }, 6500);
}

function statusOptions(selected) {
  return STATUS_ORDER.map((status) => `<option value="${escapeHtml(status)}" ${status === selected ? "selected" : ""}>${escapeHtml(status)}</option>`).join("");
}

function depthOptions(selected) {
  return DEPTH_ORDER.map((depth) => `<option value="${depth}" ${depth === selected ? "selected" : ""}>${depth}: ${DEPTH_MEANING[depth]}</option>`).join("");
}

function stageStatusOptions(selected, locked) {
  return STAGE_STATUS.map((status) => {
    const disabled = locked && status === "Completed" ? "disabled" : "";
    return `<option value="${status}" ${status === selected ? "selected" : ""} ${disabled}>${status}</option>`;
  }).join("");
}

function roleRelevant(item, role) {
  if (item.kind === "scaler") {
    return true;
  }
  if (item.kind === "additional") {
    const roles = roleList(item.roles);
    if (role === "arch") return roles.includes("SA") || roles.includes("TA");
    if (role === "pm") return roles.includes("PM");
    return isFreelanceReference(item.id);
  }
  if (item.kind === "cross") {
    if (role === "freelance") return isFreelanceReference(item.id);
    return roleList(item.roles).includes(role);
  }
  if (item.kind === "project") {
    if (role === "freelance") return isFreelanceReference(item.id);
    return roleList(item.roles).includes(role);
  }
  return false;
}

function expandSkillReferences(text) {
  const result = new Set();
  const pattern = /\b([SAXP])(\d{3})(?:-\1(\d{3}))?\b/g;
  let match;
  while ((match = pattern.exec(String(text || ""))) !== null) {
    const first = Number(match[2]);
    const last = match[3] ? Number(match[3]) : first;
    for (let number = first; number <= last; number += 1) result.add(`${match[1]}${String(number).padStart(3, "0")}`);
  }
  return result;
}

function isFreelanceReference(id) {
  return roadmap.freelance_stages.some((stage) => stage.id !== "F0" && expandSkillReferences(stage.skills).has(id));
}

function pathItems(role) {
  return items.filter((item) => {
    if (item.kind === "scaler") {
      const inBeginnerBridge = ["M01", "M02"].includes(item.module);
      if (appState.preferences.scalerTrack === "advanced" && inBeginnerBridge) return false;
      return item.type === "Core" || item.type === "Core (Recorded)";
    }
    return roleRelevant(item, role);
  });
}

function displayRole(role) {
  return role === "arch" ? "AI Architect" : role === "pm" ? "AI Product Manager" : "Freelancing";
}

function updateDashboard() {
  const role = $("#path-select").value;
  const track = appState.preferences.scalerTrack || "advanced";
  $("#scaler-track").value = track;
  const selected = pathItems(role);
  const completed = selected.filter((item) => isDone(item.id)).length;
  const inProgress = selected.filter((item) => progressFor(item.id)["Status"] === "In Progress").length;
  const practised = selected.filter((item) => ["Practised", "Implemented", "Reviewed"].includes(progressFor(item.id)["Status"])).length;
  const percent = selected.length ? Math.round((completed / selected.length) * 100) : 0;
  $("#progress-label").textContent = `${displayRole(role)} path progress`;
  $("#progress-percent").textContent = `${percent}%`;
  $("#path-progress").value = percent;
  $("#path-progress").setAttribute("aria-label", `${displayRole(role)} path ${percent}% complete`);
  $("#progress-caption").textContent = `${completed} of ${selected.length} items implemented or reviewed`;
  $("#track-note").textContent = track === "advanced"
    ? "Advanced track selected: M01/M02 are skipped as Scaler classes and excluded from the course progress bar. They remain available as self-study topics and must be marked Attended or better before dependent role skills unlock."
    : "Beginner track selected: M01/M02 are included in the course progress bar. Role-specific additions still check their Scaler parent and listed dependencies.";
  $("#in-progress-count").textContent = String(inProgress);
  $("#practised-count").textContent = String(practised);

  if (role === "freelance") {
    const completedStages = roadmap.freelance_stages.filter((stage) => stageStatus(stage.id) === "Completed").length;
    $("#fourth-metric-label").textContent = "Freelance stages";
    $("#fourth-metric-count").textContent = `${completedStages}/${roadmap.freelance_stages.length}`;
    $("#fourth-metric-caption").textContent = "marked completed";
  } else {
    const projects = roadmap.projects.filter((project) => roleList(project.roles).includes(role));
    const completedProjects = projects.filter((project) => isDone(project.id)).length;
    $("#fourth-metric-label").textContent = "Portfolio evidence";
    $("#fourth-metric-count").textContent = `${completedProjects}/${projects.length}`;
    $("#fourth-metric-caption").textContent = "projects implemented or reviewed";
  }
  renderStatusBreakdown(selected);
  renderNextStep(role);
  renderProjectReminder(role);
  renderFocusSummary();
  renderReadinessSummary();
  renderGateSummary();
}

function renderStatusBreakdown(selected) {
  const groups = [
    ["Not Started", selected.filter((item) => progressFor(item.id)["Status"] === "Not Started").length],
    ["Attended", selected.filter((item) => progressFor(item.id)["Status"] === "Attended").length],
    ["In Progress", selected.filter((item) => progressFor(item.id)["Status"] === "In Progress").length],
    ["Practised", selected.filter((item) => progressFor(item.id)["Status"] === "Practised").length],
    ["Implemented / Reviewed", selected.filter((item) => isDone(item.id)).length]
  ];
  const total = Math.max(1, selected.length);
  $("#status-breakdown").innerHTML = groups.map(([label, count]) => `
    <div class="status-row">
      <span>${escapeHtml(label)}</span>
      <span class="mini-bar"><span style="width:${Math.round((count / total) * 100)}%"></span></span>
      <strong>${count}</strong>
    </div>`).join("");
}

function coreScalerTopics() {
  return roadmap.scaler_topics.filter((topic) =>
    (topic.type === "Core" || topic.type === "Core (Recorded)") &&
    (appState.preferences.scalerTrack !== "advanced" || !["M01", "M02"].includes(topic.module)));
}

// Scaler topics are never blocked. An On Hold topic is skipped here and listed for later, so the next topic can still be taken.
function nextFocusItem(role) {
  const coreTopics = coreScalerTopics();
  const nextScaler = coreTopics.find((topic) => !isAtLeastPractised(topic.id) && !isOnHold(topic.id));
  const nextScalerIndex = nextScaler ? coreTopics.findIndex((topic) => topic.id === nextScaler.id) : Number.POSITIVE_INFINITY;
  // Walk the role path in order, so the earliest unlocked, unfinished role item is always chosen first.
  const nextAddon = items
    .filter((item) => item.kind === "additional" && roleRelevant(item, role) && !isAtLeastPractised(item.id) && eligibilityFor(item, role).unlocked)
    .find((item) => {
      const parentIndex = coreTopics.findIndex((topic) => topic.id === item.parent);
      return parentIndex <= nextScalerIndex;
    });
  const next = nextAddon || nextScaler;
  return next ? itemById.get(next.id) : null;
}

// Projects upcoming sessions on one shared timeline, assuming each session's topics are practised before the next.
function upcomingSessions(roles, count) {
  const sessions = [];
  simulatedPractised = new Set();
  try {
    while (sessions.length < count) {
      const focus = roles.map((role) => [role, nextFocusItem(role)]);
      if (focus.every(([, item]) => !item)) break;
      sessions.push(focus);
      focus.forEach(([, item]) => { if (item) simulatedPractised.add(item.id); });
    }
  } finally {
    simulatedPractised = null;
  }
  return sessions;
}

const PENDING_TRACKS = [["arch", "AI Architect"], ["pm", "AI Product Manager"], ["freelance", "Freelancing"]];

// Role items and projects on this track, placed before the current Scaler topic and not yet practised.
function pendingRoleItems(track) {
  const nextScaler = coreScalerTopics().find((topic) => !isAtLeastPractised(topic.id) && !isOnHold(topic.id));
  const nextScalerItem = nextScaler ? itemById.get(nextScaler.id) : null;
  const limit = nextScalerItem ? items.indexOf(nextScalerItem) : Number.POSITIVE_INFINITY;
  return items.filter((item, index) => index < limit
    && (item.kind === "additional" || item.kind === "project")
    && roleTracks(item).has(track)
    && !isAtLeastPractised(item.id));
}

// Collapsed pending list shown inside each role's "Next focus" card.
function renderPendingDetails(track) {
  const pending = pendingRoleItems(track);
  const rows = pending.map((item) => {
    const eligibility = eligibilityFor(item, track);
    return `<li class="pending-item">
      ${gotoTopicButton(item.id, `${item.id} ${item.name}`)}
      <span class="pending-kind">${item.kind === "project" ? "Project" : "Role topic"}</span>
      <span class="pending-status">${escapeHtml(progressFor(item.id)["Status"])}</span>
      <span class="pending-lock ${eligibility.unlocked ? "is-open" : "is-locked"}">${eligibility.unlocked ? "Unlocked" : "Locked"}</span>
    </li>`;
  }).join("");
  return `<details class="pending-role" ${keepOpen(`pending-${track}`)}>
    <summary><span>Pending topics</span><span class="pending-count">${pending.length}</span></summary>
    ${pending.length
      ? `<ol class="pending-items">${rows}</ol>`
      : `<p class="pending-empty">Nothing pending on this path up to your current Scaler topic.</p>`}
  </details>`;
}

function nextFreelanceStage() {
  return roadmap.freelance_stages.find((entry) => stageStatus(entry.id) !== "Completed") || null;
}

function renderFocusSummary() {
  const stage = nextFreelanceStage();
  const onHold = coreScalerTopics().filter((topic) => isOnHold(topic.id));
  const onHoldItem = onHold.length
    ? `<li><strong>On hold (revisit later)</strong><span>${onHold.map((topic) => `${escapeHtml(topic.id)} ${escapeHtml(topic.name)}`).join("; ")}</span><small>Not blocking. Recorded for future preparation.</small></li>`
    : "";
  $("#focus-list").innerHTML = ROLE_KEYS.map((role) => {
    const item = nextFocusItem(role);
    const extra = role === "freelance" && stage ? `<small>Freelance stage: ${escapeHtml(stage.id)} ${escapeHtml(stage.name)}</small>` : "";
    return `<li><strong>${escapeHtml(displayRole(role))}</strong><span>${item ? `${escapeHtml(item.id)} - ${escapeHtml(item.name)}` : "Core path complete"}</span>${extra}${renderPendingDetails(role)}</li>`;
  }).join("") + onHoldItem;
}

function renderNextStep(role) {
  if (role === "freelance") {
    const stage = nextFreelanceStage();
    if (!stage) {
      $("#next-heading").textContent = "All freelance stages marked complete";
      $("#next-id").textContent = "F0-F5";
      $("#next-description").textContent = "Keep evidence and client references current, and review your scope and tax obligations.";
      $("#next-eligibility").innerHTML = `<strong>Stage check:</strong> All stages are marked complete in this browser.`;
      $("#next-related").innerHTML = "";
      return;
    }
    $("#next-heading").textContent = stage.name;
    $("#next-id").textContent = stage.id;
    $("#next-description").textContent = stage.services;
    const requiredGates = STAGE_GATES[stage.id] || [];
    const ready = requiredGates.every((gate) => Boolean(appState.gates[gate]));
    $("#next-eligibility").classList.toggle("is-locked", !ready);
    $("#next-eligibility").innerHTML = `<strong>${ready ? "Ready" : "Not unlocked"}:</strong> ${ready ? "Stage gates are confirmed." : requiredGates.length ? `Confirm ${requiredGates.join(" and ")} only after meeting their evidence criteria.` : "This stage is available now."}`;
    $("#next-related").innerHTML = requiredGates.length
      ? `<span class="related-item">${ready ? "Readiness gate confirmed" : `Unlocks after ${requiredGates.join(" and ")}`}</span>`
      : `<span class="related-item">Available now</span>`;
    return;
  }

  const next = nextFocusItem(role);
  if (!next) {
    $("#next-heading").textContent = "Core Scaler path complete";
    $("#next-id").textContent = "Next: role extras";
    $("#next-description").textContent = "Review any remaining role-specific additions, elective topics and portfolio projects.";
    $("#next-eligibility").classList.remove("is-locked");
    $("#next-eligibility").innerHTML = `<strong>Core eligibility met:</strong> All core Scaler topics are Practised or better.`;
    $("#next-related").innerHTML = "";
    return;
  }
  const item = itemById.get(next.id);
  const eligibility = eligibilityFor(item);
  $("#next-eligibility").classList.toggle("is-locked", !eligibility.unlocked);
  const mapping = pathByTopic.get(next.id);
  const addonIds = item.kind === "scaler"
    ? (role === "arch" ? mapping.architect_additional_ids : mapping.ai_pm_additional_ids)
    : [];
  const addOns = addonIds.map((id) => itemById.get(id)).filter(Boolean);
  $("#next-heading").textContent = item.kind === "additional" ? `${item.id} - ${item.name}` : item.name;
  $("#next-id").textContent = next.id;
  $("#next-description").textContent = item.kind === "additional" ? item.what : item.practice;
  $("#next-eligibility").innerHTML = `<strong>${eligibility.unlocked ? "Unlocked" : "Locked"}:</strong> ${escapeHtml(eligibility.text)}`;
  if (item.kind === "additional") {
    $("#next-related").innerHTML = `<span class="related-item">Parent Scaler topic: ${escapeHtml(item.parent)}</span>`;
  } else {
    $("#next-related").innerHTML = addOns.length
      ? addOns.map((entry) => `<span class="related-item">${escapeHtml(entry.id)} ${escapeHtml(entry.name)}</span>`).join("")
      : `<span class="related-item">No additional topic required at this step</span>`;
  }
}

function nextProjectFor(role) {
  const candidates = roadmap.projects.filter((project) =>
    role === "freelance" || roleList(project.roles).includes(role));
  return candidates.find((entry) => !isDone(entry.id)) || null;
}

function renderProjectReminder(role) {
  const project = nextProjectFor(role);
  if (!project) {
    $("#project-reminder").innerHTML = `<strong>Project reminder:</strong> All role-linked portfolio projects are marked implemented or reviewed.`;
    return;
  }
  const item = itemById.get(project.id);
  const eligibility = eligibilityFor(item);
  const missing = eligibility.missing.slice(0, 4).map((id) => {
    const required = itemById.get(id);
    return required ? `${id} ${required.name}` : id;
  });
  const more = eligibility.missing.length > missing.length ? ` and ${eligibility.missing.length - missing.length} more` : "";
  const reminder = eligibility.unlocked
    ? `Ready to start after its listed prerequisites.`
    : `Work toward eligibility: ${missing.join("; ")}${more}.`;
  $("#project-reminder").innerHTML = `<strong>Enterprise project reminder: ${escapeHtml(project.id)} - ${escapeHtml(project.name)}</strong><p>Start after ${escapeHtml(project.start_after)} (${escapeHtml(itemById.get(project.start_after).name)}). ${escapeHtml(reminder)} Portfolio simulations build evidence but are not live production experience; see the project card for the supervised-pilot bridge.</p>`;
}

function gateRequirements() {
  return roadmap.gates.map((gate) => {
    const ready = Boolean(appState.gates[gate.id]);
    return `<article class="gate-mini ${ready ? "is-ready" : ""}">
      <strong>${escapeHtml(gate.id)} - ${escapeHtml(gate.name)}</strong>
      <span>${ready ? "Ready confirmed" : escapeHtml(gate.when)}</span>
    </article>`;
  }).join("");
}

function renderGateSummary() {
  $("#gate-summary").innerHTML = gateRequirements();
}

function switchView(view) {
  currentView = view;
  $$(".view-section").forEach((section) => { section.hidden = section.id !== `${view}-view`; });
  $$(".tab").forEach((tab) => {
    const active = tab.dataset.view === view;
    tab.classList.toggle("is-active", active);
    if (active) tab.setAttribute("aria-current", "page");
    else tab.removeAttribute("aria-current");
  });
  if (view === "topics") renderTopics();
  if (view === "freelance") renderFreelance();
  if (view === "career") renderCareer();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function topicKindLabel(item) {
  if (item.kind === "scaler") return `${item.module} / ${item.type}`;
  if (item.kind === "additional") return item.category;
  if (item.kind === "cross") return "Cross-cutting";
  return "Portfolio project";
}

function topicDescription(item) {
  if (item.kind === "scaler") return item.concepts;
  if (item.kind === "additional") return item.what;
  if (item.kind === "cross") return item.description;
  return item.scope;
}

function projectsRelatedToItem(item) {
  if (item.kind === "scaler") {
    const mapping = pathByTopic.get(item.id);
    return (mapping ? mapping.portfolio_project_ids : []).map((id) => itemById.get(id)).filter(Boolean);
  }
  if (item.kind === "additional" || item.kind === "cross") {
    return roadmap.projects
      .filter((project) => project.start_after === item.id || expandSkillReferences(project.topics).has(item.id))
      .map((project) => itemById.get(project.id))
      .filter(Boolean);
  }
  return [];
}

function pathRelatedHtml(item) {
  if (item.kind === "scaler") {
    const mapping = pathByTopic.get(item.id);
    const role = $("#path-select").value;
    const architectItems = mapping.architect_additional_ids.map((id) => itemById.get(id)).filter(Boolean);
    const pmItems = mapping.ai_pm_additional_ids.map((id) => itemById.get(id)).filter(Boolean);
    const stageNames = mapping.freelance_stage_ids.map((id) => roadmap.freelance_stages.find((stage) => stage.id === id)).filter(Boolean);
    const projects = projectsRelatedToItem(item);
    const roleLines = role === "arch"
      ? [`<div class="detail-block"><strong>Architect additions:</strong> ${architectItems.length ? architectItems.map((entry) => `<span class="pill">${escapeHtml(entry.id)} ${escapeHtml(entry.name)}</span>`).join(" ") : "No additional topic required at this step."}</div>`]
      : role === "pm"
        ? [`<div class="detail-block"><strong>AI PM additions:</strong> ${pmItems.length ? pmItems.map((entry) => `<span class="pill">${escapeHtml(entry.id)} ${escapeHtml(entry.name)}</span>`).join(" ") : "No additional topic required at this step."}</div>`]
        : [
          `<div class="detail-block"><strong>Architect additions:</strong> ${architectItems.length ? architectItems.map((entry) => `<span class="pill">${escapeHtml(entry.id)} ${escapeHtml(entry.name)}</span>`).join(" ") : "No additional topic required at this step."}</div>`,
          `<div class="detail-block"><strong>AI PM additions:</strong> ${pmItems.length ? pmItems.map((entry) => `<span class="pill">${escapeHtml(entry.id)} ${escapeHtml(entry.name)}</span>`).join(" ") : "No additional topic required at this step."}</div>`
        ];
    const lines = [
      ...roleLines,
      `<div class="detail-block"><strong>Freelance fit:</strong> ${stageNames.length ? stageNames.map((stage) => `<span class="pill">${escapeHtml(stage.id)} - ${escapeHtml(stage.name)}</span>`).join(" ") : "No direct service mapped."} ${mapping.freelance_tutoring_note ? escapeHtml(mapping.freelance_tutoring_note) : ""}</div>`,
      `<div class="detail-block"><strong>Project reminders:</strong> ${projects.length ? projects.map((project) => `<span class="pill">${escapeHtml(project.id)} ${escapeHtml(project.name)} (${project.start_after === item.id ? "starts here" : "uses this topic"})</span>`).join(" ") : "No related portfolio project."}</div>`
    ];
    return lines.join("");
  }
  if (item.kind === "additional") {
    const stages = roadmap.freelance_stages.filter((stage) => stage.id !== "F0" && expandSkillReferences(stage.skills).has(item.id));
    const projects = projectsRelatedToItem(item);
    return `<div class="detail-block"><strong>Freelance relevance:</strong> ${stages.length ? stages.map((stage) => `<span class="pill">${escapeHtml(stage.id)} - ${escapeHtml(stage.name)}</span>`).join(" ") : "No direct freelance stage mapped."}</div><div class="detail-block"><strong>Project reminders:</strong> ${projects.length ? projects.map((project) => `<span class="pill">${escapeHtml(project.id)} ${escapeHtml(project.name)}</span>`).join(" ") : "No related portfolio project."}</div>`;
  }
  if (item.kind === "cross") {
    const projects = projectsRelatedToItem(item);
    return `<div class="detail-block"><strong>Project reminders:</strong> ${projects.length ? projects.map((project) => `<span class="pill">${escapeHtml(project.id)} ${escapeHtml(project.name)}</span>`).join(" ") : "No related portfolio project."}</div>`;
  }
  return "";
}

function itemDetails(item) {
  const blocks = [];
  if (item.kind === "scaler") {
    blocks.push(["Practice", item.practice], ["Done when", item.completion]);
  } else if (item.kind === "additional") {
    blocks.push(["Why this matters", item.why], ["Evidence", item.evidence], ["Prerequisites", (item.prereqs || []).join(", ") || "None listed"]);
  } else if (item.kind === "cross") {
    blocks.push(["Target", item.target], ["Evidence", item.evidence]);
  } else {
    blocks.push(
      ["Enterprise design challenge", item.enterprise_scope],
      ["Topics applied", item.topics],
      ["Required artefacts", item.artefacts],
      ["Done when", item.done_when],
      ["Bridge to real experience", item.real_world_bridge]
    );
  }
  return blocks.map(([label, value]) => `<div class="detail-block"><strong>${escapeHtml(label)}:</strong> ${escapeHtml(value)}</div>`).join("");
}

function promptRoleLabel(role) {
  if (role === "arch") return "AI Solution Architect / AI Technical Architect";
  if (role === "pm") return "AI Product Manager";
  return "Freelancing";
}

function promptForItem(item, role) {
  const eligibility = eligibilityFor(item);
  const details = [];
  const prerequisites = prerequisitesFor(item).map((id) => {
    const prerequisite = itemById.get(id);
    const threshold = (item.kind === "additional" && id === item.parent && !(item.prereqs || []).includes(id)) ||
      (item.kind === "cross" && id === item.introduced_at) ? "Attended or later" : "Practised or better";
    return `${id}${prerequisite ? ` - ${prerequisite.name}` : ""} (required: ${threshold}; current status: ${progressFor(id)["Status"]})`;
  });
  if (item.kind === "scaler") {
    details.push(
      `Scaler concepts and learning scope: ${item.concepts}`,
      `Practice task: ${item.practice}`,
      `Completion evidence: ${item.completion}`
    );
    const path = pathByTopic.get(item.id);
    const ids = role === "arch" ? path.architect_additional_ids : role === "pm" ? path.ai_pm_additional_ids : [...path.architect_additional_ids, ...path.ai_pm_additional_ids];
    const extras = [...new Set(ids)].map((id) => itemById.get(id)).filter(Boolean).map((extra) => `${extra.id}: ${extra.name}`);
    details.push(`Related ${role === "arch" ? "Architect" : role === "pm" ? "AI Product Manager" : "Architect and AI Product Manager"} topics: ${extras.length ? extras.join("; ") : "No extra topic required at this step."}`);
    const stages = path.freelance_stage_ids.map((id) => roadmap.freelance_stages.find((stage) => stage.id === id)).filter(Boolean);
    details.push(`Related freelance offers: ${stages.length ? stages.map((stage) => `${stage.id}: ${stage.name}; prerequisites: ${stage.unlocked_when}`).join("; ") : "None mapped directly."}`);
    if (path.freelance_tutoring_note) details.push(`Tutoring note: ${path.freelance_tutoring_note}`);
    const lensInfo = perspectiveFor(item.id);
    if (lensInfo && (role === "arch" || role === "pm") && lensInfo.lenses[role]) {
      details.push(`Topic-specific ${role === "arch" ? "architecture" : "product"} focus: ${lensInfo.lenses[role]}`);
    }
  } else if (item.kind === "additional") {
    details.push(
      `Why this matters: ${item.why}`,
      `Required learning scope: ${item.what}`,
      `Expected evidence: ${item.evidence}`,
      `Explicit additional prerequisites: ${(item.prereqs || []).join(", ") || "None listed"}`
    );
  } else if (item.kind === "cross") {
    details.push(`Capability: ${item.description}`, `Target depth: ${item.target}`, `Expected evidence: ${item.evidence}`);
  } else {
    details.push(
      `Project scope: ${item.scope}`,
      `Enterprise design challenge: ${item.enterprise_scope}`,
      `Topics applied: ${item.topics}`,
      `Required artefacts: ${item.artefacts}`,
      `Done when: ${item.done_when}`,
      `Bridge to real experience: ${item.real_world_bridge}`
    );
  }
  if (item.kind !== "project") {
    const projects = projectsRelatedToItem(item);
    details.push(`Project reminders: ${projects.length ? projects.map((project) => `${project.id}: ${project.name}; start after ${project.start_after}`).join("; ") : "No directly linked portfolio project."}`);
  }

  const focus = role === "arch"
    ? "Connect the topic to end-to-end solution and technical architecture: requirements, system boundaries, data and model choices, integration, alternatives, security/privacy, reliability, observability, operations, scalability, and cost. Ask me to justify trade-offs and produce a reviewable architecture artefact."
    : role === "pm"
      ? "Connect the topic to AI product management: user problem and discovery, opportunity sizing, outcome metrics, product requirements, feasibility, AI evaluation and acceptance criteria, trust/safety, prioritisation, launch/adoption, and business value. Explain technical terms clearly and do not turn this into a tool-list exercise."
      : "Connect the topic to a responsible freelance service: client problem, discovery, scope and exclusions, prerequisites, deliverables, acceptance criteria, estimate assumptions, risk, client communication, data/IP/privacy safeguards, and honest portfolio proof. Do not promise rates, guaranteed results, or regulated outcomes.";
  const missing = eligibility.missing.length
    ? eligibility.missing.map((id) => `${id} ${itemById.get(id) ? itemById.get(id).name : ""}`.trim()).join("; ")
    : "None";
  return [
    "Act as my patient, rigorous, interactive tutor and career coach. I will paste this entire prompt into a GPT assistant and study this one selected item. Teach in manageable steps, not as a long essay. Do not assume I have production AI experience, and do not claim that I have completed work I have not shown you.",
    "MY LEARNING CONTEXT",
    `Target outcome: ${promptRoleLabel(role)}.`,
    `Selected item: ${item.id} - ${item.name} (${topicKindLabel(item)}).`,
    `My tracker status: ${progressFor(item.id)["Status"]}. Current learning depth: ${progressFor(item.id)["Learning depth"]}; expected target: ${item.depth || item.target || "as defined by the workbook"}.`,
    `Tracker eligibility: ${eligibility.unlocked ? "Ready according to the tracker." : "Not yet ready according to the tracker."} Missing prerequisites: ${missing}.`,
    `Prerequisite rules for this item: ${prerequisites.length ? prerequisites.join("; ") : "None. Scaler topics are always accessible and are not eligibility-locked."}`,
    "Treat the tracker as a planning aid, not proof of mastery. If the tracker says I am not ready, first help me assess and learn the missing prerequisite(s) one at a time, then return to the selected item. If I have already learned something, ask me to demonstrate it rather than making me repeat it.",
    ...details,
    "YOUR ROLE-SPECIFIC TEACHING LENS",
    focus,
    "TEACHING CONTRACT",
    "1. Start with one short diagnostic question about my background or understanding, then stop and wait for my answer. Do not start teaching until I respond.",
    "2. Use my answer to identify the gap. Explain the minimum foundations I need in plain English, define jargon, and build from a small public or synthetic example. Use equations, pseudocode, diagrams in text, or a worked example only when they help this item.",
    "3. Teach the selected item's stated learning scope. Make the explanation accurate, practical, and appropriately challenging; distinguish established facts from assumptions and version-dependent details. Never invent course content or prerequisite rules.",
    "4. Pause after each meaningful section with one understanding check at a time. Let me attempt it before showing a solution. If I struggle, give a hint, then a smaller example; do not skip directly to the answer.",
    "5. Give me a hands-on exercise that fits this topic and target role. Break it into steps, tell me what tools or inputs are optional, and provide acceptance checks without completing the exercise for me.",
    "6. When relevant, connect the exercise to the listed portfolio project(s). Explain which project artefact this topic supports and when the project should begin; do not suggest that I start a gated project before its prerequisites are met.",
    "7. Assess my submitted explanation or work against the stated completion evidence and target depth. Give specific feedback, identify any remaining gaps, and state what evidence I should save (for example, notes, tests, a diagram, a decision record, or a demo). Do not mark my tracker complete on my behalf.",
    "8. End the learning session with a concise recap, a practice task, evidence checklist, honest mastery assessment (not started / developing / demonstrated), and the next recommended step. Distinguish 'covered in class' from 'practised' and 'implemented'.",
    "9. If this topic contributes to an enterprise project, clearly label deliverables as portfolio simulation. Explain what additional sponsor approval, approved data/environment, independent review, real users, operational support and measured outcomes would be needed before calling it a supervised internal/client pilot. Never describe simulated work as real-time production experience.",
    "INTERACTION RULES",
    "Ask only one question at a time and wait for me to answer before continuing. Keep each reply focused. If I ask for a full lesson or reference sheet, provide it, but otherwise use the interactive sequence above. If key information is missing, ask rather than guessing. Use ethical, privacy-safe examples and do not ask me to paste credentials, confidential data, or private client information."
  ].join("\n\n");
}

function promptForStage(stage, role) {
  const gates = STAGE_GATES[stage.id] || [];
  const ready = stageIsReady(stage);
  const focus = role === "arch"
    ? "Emphasise architecture quality, risk, cost, integration, operations, and the design decisions I should document."
    : role === "pm"
      ? "Emphasise the user problem, product requirements, quality thresholds, launch/adoption, measurable outcomes, and stakeholder decisions."
      : "Emphasise client discovery, scope boundaries, deliverables, acceptance tests, estimate assumptions, privacy/IP safeguards, and evidence for a first reference.";
  return [
    "Act as an experienced coach helping me prepare for a responsible freelance engagement. Do not fabricate client experience, market rates, legal advice, or production evidence.",
    `Freelance stage: ${stage.id} - ${stage.name}.`,
    `Target perspective: ${promptRoleLabel(role)}.`,
    `Offer: ${stage.services}`,
    `Skills/topics: ${stage.skills}`,
    `Readiness: ${ready ? "I marked its gate(s) confirmed in my private tracker." : `not confirmed; required gate(s): ${gates.join(", ") || "none"}. Check the evidence criteria before recommending client delivery.`}`,
    `Proof to prepare: ${stage.proof}`,
    `Potential client types: ${stage.clients}`,
    `Coaching focus: ${focus}`,
    "Start by checking what evidence I already have. If the stage is not ready, give me a preparation plan and keep the paid scope within skills I can demonstrate. For a ready stage, help me write a one-page offer with client problem, scope, exclusions, milestones, acceptance checks, risks, data/IP safeguards, and an honest case-study plan. Treat enterprise-style portfolio projects as simulations, not live client or production experience; describe the approval, sponsorship, review and operational evidence needed for a supervised pilot.",
    "Ask one question at a time and wait for my answer. End with a checklist of what I must personally verify before accepting the work."
  ].join("\n\n");
}

let activePromptContext = { itemId: "", stageId: "", exerciseId: "", marketTrack: "" };

function refreshPrompt() {
  const role = $("#prompt-role").value;
  if (activePromptContext.exerciseId) {
    const exercise = perspectives.exercises.find((entry) => entry.id === activePromptContext.exerciseId);
    $("#generated-prompt").value = promptForExercise(exercise);
    $("#prompt-title").textContent = `Architecture exercise ${exercise.id} - ${exercise.title}`;
  } else if (activePromptContext.marketTrack) {
    $("#generated-prompt").value = promptForMarket(activePromptContext.marketTrack);
    $("#prompt-title").textContent = `Job-description analysis: ${TRACK_LABEL[activePromptContext.marketTrack]}`;
  } else if (activePromptContext.stageId) {
    const stage = roadmap.freelance_stages.find((entry) => entry.id === activePromptContext.stageId);
    $("#generated-prompt").value = promptForStage(stage, role === "three" ? "freelance" : role);
    $("#prompt-title").textContent = `Prompt for ${stage.id} - ${stage.name}`;
  } else {
    const item = itemById.get(activePromptContext.itemId);
    $("#generated-prompt").value = role === "three" && perspectiveFor(item.id)
      ? promptThreePerspective(item)
      : promptForItem(item, role === "three" ? $("#path-select").value : role);
    $("#prompt-title").textContent = `Prompt for ${item.id} - ${item.name}`;
  }
  $("#prompt-status").textContent = "Generated in this browser. Review it before sharing it with a GPT service.";
}

function openPrompt(itemId, stageId, options) {
  const opts = options || {};
  activePromptContext = { itemId: itemId || "", stageId: stageId || "", exerciseId: opts.exerciseId || "", marketTrack: opts.marketTrack || "" };
  $("#prompt-role-picker").hidden = Boolean(activePromptContext.exerciseId || activePromptContext.marketTrack);
  // Safari ignores hidden <option>, so the Three-Perspective option is added or removed instead.
  const select = $("#prompt-role");
  const threeAllowed = Boolean(itemId && perspectiveFor(itemId));
  let threeOption = select.querySelector("option[value='three']");
  if (threeAllowed && !threeOption) {
    threeOption = new Option("Three-Perspective Learning (recommended)", "three");
    select.insertBefore(threeOption, select.firstChild);
  } else if (!threeAllowed && threeOption) {
    threeOption.remove();
  }
  select.value = stageId ? "freelance" : threeAllowed && opts.mode !== "role" ? "three" : $("#path-select").value;
  refreshPrompt();
  $("#prompt-dialog").showModal();
}

async function copyPrompt() {
  const prompt = $("#generated-prompt").value;
  try {
    await navigator.clipboard.writeText(prompt);
    $("#prompt-status").textContent = "Prompt copied. Paste it into the GPT assistant you choose.";
  } catch (error) {
    const field = $("#generated-prompt");
    field.focus();
    field.select();
    const copied = document.execCommand("copy");
    if (copied) {
      $("#prompt-status").textContent = "Prompt copied. Paste it into the GPT assistant you choose.";
    } else {
      $("#prompt-status").textContent = `Copy failed: ${error.message}. Select the prompt and copy it manually.`;
    }
  }
}

function renderTopicCard(item) {
  const state = progressFor(item.id);
  const eligibility = eligibilityFor(item);
  const title = `${item.id} - ${item.name}`;
  return `<article class="topic-card" id="item-${escapeHtml(item.id)}">
    <div class="topic-card-top">
      <div>
        <h3>${escapeHtml(title)}</h3>
        <div class="topic-meta"><span class="badge">${escapeHtml(topicKindLabel(item))}</span>${item.parent ? `<span>Parent: ${escapeHtml(item.parent)}</span>` : ""}</div>
      </div>
    </div>
    <p class="topic-description">${escapeHtml(topicDescription(item))}</p>
    <div class="eligibility-box ${eligibility.unlocked ? "" : "is-locked"}"><strong>${eligibility.unlocked ? "Unlocked" : "Locked"}</strong>${escapeHtml(eligibility.text)} The app does not block recording learning completed outside the tracker.</div>
    ${pendingListHtml(eligibility)}
    <details>
      <summary>Role mapping, practice and evidence</summary>
      <div class="topic-detail">${itemDetails(item)}${pathRelatedHtml(item)}</div>
    </details>
    <div class="topic-controls">
      <label>Status
        <select data-item-id="${escapeHtml(item.id)}" data-field="Status">${statusOptions(state["Status"])}</select>
      </label>
      <label>Learning depth
        <select data-item-id="${escapeHtml(item.id)}" data-field="Learning depth">${depthOptions(state["Learning depth"])}</select>
      </label>
    </div>
    ${item.kind === "scaler" ? renderPerspectiveSection(item) : ""}
    <details>
      <summary>Evidence and notes</summary>
      <div class="note-fields">
        <label>Evidence link or path
          <input type="text" data-item-id="${escapeHtml(item.id)}" data-field="Implementation evidence" value="${escapeHtml(state["Implementation evidence"])}" placeholder="Repository, report, diagram...">
        </label>
        <label>Notes
          <textarea data-item-id="${escapeHtml(item.id)}" data-field="Remarks" placeholder="What you learned, gaps, reviewer...">${escapeHtml(state["Remarks"])}</textarea>
        </label>
      </div>
    </details>
    <button class="button button-secondary stage-prompt-button" type="button" data-prompt-item-id="${escapeHtml(item.id)}">Build full copy-ready GPT prompt</button>
  </article>`;
}

const expandedTopics = new Set();
const ROLE_TAGS = [["arch", "ASA", "Solution Architect"], ["pm", "APM", "AI Product Manager"], ["freelance", "AFL", "Freelancing"]];

function roleTagsFor(item) {
  if (item.kind === "scaler") return [];
  return ROLE_TAGS.filter(([role]) => roleRelevant(item, role));
}

function renderTopicRow(item) {
  const state = progressFor(item.id);
  const eligibility = eligibilityFor(item);
  const status = state["Status"];
  const done = status === "Implemented" || status === "Reviewed";
  const open = expandedTopics.has(item.id);
  return `<div class="topic-item${open ? " is-open" : ""}">
    <button class="topic-row" type="button" data-open-topic="${escapeHtml(item.id)}" aria-expanded="${open}">
      <span class="topic-row-main"><strong>${escapeHtml(item.id)} - ${escapeHtml(item.name)}</strong><span class="topic-meta"><span class="badge">${escapeHtml(topicKindLabel(item))}</span>${roleTagsFor(item).map(([, code, label]) => `<span class="role-tag role-${code.toLowerCase()}" title="${label}">${code}</span>`).join("")}</span></span>
      <span class="topic-row-side"><span class="status-chip${done ? " is-done" : ""}">${escapeHtml(status)}</span><span class="lock-chip${eligibility.unlocked ? "" : " is-locked"}">${eligibility.unlocked ? "Unlocked" : "Locked"}</span><span class="row-caret" aria-hidden="true">${open ? "\u25B2" : "\u25BC"}</span></span>
    </button>
    ${open ? `<div class="topic-expanded">${renderTopicCard(item)}</div>` : ""}
  </div>`;
}

function openTopicDetail(id) {
  if (!itemById.has(id)) return;
  expandedTopics.add(id);
  renderTopics();
  const row = document.querySelector(`[data-open-topic="${id}"]`);
  if (row) row.scrollIntoView({ block: "start" });
}
function renderTopics() {
  if (!roadmap) return;
  const role = $("#path-select").value;
  const query = $("#topic-search").value.trim().toLowerCase();
  const kind = $("#type-filter").value;
  const status = $("#status-filter").value;
  const visible = items.filter((item) => {
    if (!roleRelevant(item, role)) return false;
    if (kind !== "all" && item.kind !== kind) return false;
    if (status !== "all" && progressFor(item.id)["Status"] !== status) return false;
    const haystack = `${item.id} ${item.name} ${roleTagsFor(item).map((tag) => tag[1]).join(" ")} ${topicKindLabel(item)} ${topicDescription(item)}`.toLowerCase();
    return !query || haystack.includes(query);
  });
  $("#visible-count").textContent = visible.length > topicLimit ? `${topicLimit} of ${visible.length}` : String(visible.length);
  $("#topic-list").innerHTML = visible.slice(0, topicLimit).map(renderTopicRow).join("");
  $("#load-more").hidden = visible.length <= topicLimit;
  $("#empty-state").hidden = visible.length !== 0;
}

function stageStatus(id) {
  return (appState.stages[id] && appState.stages[id].status) || "Not Started";
}

function stageIsReady(stage) {
  return (STAGE_GATES[stage.id] || []).every((gate) => Boolean(appState.gates[gate]));
}

function aiFreelanceState() {
  appState.aiFreelance = plainObject(appState.aiFreelance);
  appState.aiFreelance.services = plainObject(appState.aiFreelance.services);
  appState.aiFreelance.engineering = plainObject(appState.aiFreelance.engineering);
  appState.aiFreelance.engineering.services = plainObject(appState.aiFreelance.engineering.services);
  appState.aiFreelance.engineering.profile = plainObject(appState.aiFreelance.engineering.profile);
  return appState.aiFreelance;
}

function aiServiceState(serviceId) {
  const state = plainObject(aiFreelanceState().services[serviceId]);
  return { stages: plainObject(state.stages) };
}

function aiStageState(serviceId, stageId) {
  const stage = plainObject(aiServiceState(serviceId).stages[stageId]);
  return {
    ...stage,
    status: STAGE_STATUS.includes(stage.status) ? stage.status : "Not Started",
    skillsVerified: Array.isArray(stage.skillsVerified) ? stage.skillsVerified : [],
    assessment: plainObject(stage.assessment)
  };
}

function aiStageEvidenceComplete(service, stageId) {
  const stage = aiStageState(service.id, stageId);
  const required = AI_STAGE_REQUIRED_FIELDS[stageId] || [];
  if (!required.every((key) => String(stage[key] || "").trim())) return false;
  if (stageId === "F0") {
    const reviewed = new Date(stage.reviewedOn);
    if (Number.isNaN(reviewed.getTime()) || !/https?:\/\/\S+/i.test(stage.sources)) return false;
  }
  if (stageId === "F1" && service.skills.some((skill) => !stage.skillsVerified.includes(skill.id))) return false;
  if (stageId === "F2") {
    const method = stage.assessment.method;
    const ratings = plainObject(stage.assessment.ratings);
    if (!["Practical assignment", "Scenario with implementation", "Design review with artefacts"].includes(method)) return false;
    if (PRACTICAL_RUBRIC.some(([key]) => !["L2", "L3"].includes(ratings[key]))) return false;
  }
  return true;
}

function aiStageIsComplete(service, stageId) {
  return aiStageState(service.id, stageId).status === "Completed" && aiStageEvidenceComplete(service, stageId);
}

function aiStageOptions(selected) {
  return stageStatusOptions(selected, false);
}

function aiProfileDraft(service) {
  const stage = aiStageState(service.id, "F5");
  const verifiedIds = new Set(aiStageState(service.id, "F1").skillsVerified);
  const verifiedSkills = service.skills.filter((skill) => verifiedIds.has(skill.id)).map((skill) => skill.skill);
  return {
    headline: stage.headline || `Portfolio-stage ${service.name} | Evidence-led, scoped work`,
    overview: stage.overview || `I am preparing a focused offer in ${service.name} for ${service.clientTypes}. Potential scope: ${service.description} I confirm requirements, data/IP boundaries, acceptance checks, and delivery assumptions before work starts. Relevant experience: [add only verified experience and clearly label personal simulations].`,
    keywords: stage.keywords || verifiedSkills.join("; "),
    experience: stage.experience || "",
    portfolioPresentation: stage.portfolioPresentation || `Portfolio evidence to prepare: ${service.portfolio}`,
    serviceDescription: stage.serviceDescription || `Potential offer for ${service.clientTypes}: ${service.description} Proposed deliverables and acceptance checks will be agreed after requirements and inputs are reviewed. [Add only verified evidence; distinguish personal simulations from client work.]`,
    proposalDraft: stage.proposalDraft || `Hello, I understand the requested outcome is [summarise the client's specific problem and confirm it]. For this ${service.name} project, my relevant demonstrated evidence is [link or accurately labelled personal simulation]. I would first [proposed approach based on the brief], then provide [specific deliverables and acceptance checks]. Estimated timeline: [after confirming data, access, scope, and review cycles]. One clarification: [question that affects the solution or estimate]. If that matches your needs, the next step could be a short written scope and milestone plan.`
  };
}

function aiFieldHtml(service, stageId, [key, label, kind, choices]) {
  const state = aiStageState(service.id, stageId);
  const draft = stageId === "F5" ? aiProfileDraft(service) : {};
  const value = state[key] == null ? draft[key] || "" : state[key];
  const attr = `data-ai-service-id="${escapeHtml(service.id)}" data-ai-stage-id="${stageId}" data-ai-field="${key}"`;
  if (kind === "select") {
    return `<label class="freelance-field">${escapeHtml(label)}<select ${attr}>${(choices || []).map((choice) =>
      `<option value="${escapeHtml(choice)}" ${choice === value ? "selected" : ""}>${escapeHtml(choice || "Select one")}</option>`
    ).join("")}</select></label>`;
  }
  if (kind === "textarea") {
    return `<label class="freelance-field">${escapeHtml(label)}<textarea ${attr} rows="3">${escapeHtml(value)}</textarea></label>`;
  }
  return `<label class="freelance-field">${escapeHtml(label)}<input type="${kind === "date" ? "date" : "text"}" ${attr} value="${escapeHtml(value)}"></label>`;
}

function renderAIStageForm(service, stageId) {
  const stage = aiStageState(service.id, stageId);
  const fields = (AI_STAGE_FIELDS[stageId] || []).map((field) => aiFieldHtml(service, stageId, field)).join("");
  const guidance = AI_STAGE_GUIDANCE[stageId] ? `<p class="muted ai-stage-guidance">${escapeHtml(AI_STAGE_GUIDANCE[stageId])}</p>` : "";
  const skillChecks = stageId === "F1" ? `<fieldset class="ai-skill-checks">
    <legend>Skills I can independently demonstrate (Scaler progress alone does not count)</legend>
    ${service.skills.map((skill) => `<label class="check-chip"><input type="checkbox" data-ai-service-id="${escapeHtml(service.id)}" data-ai-stage-id="F1" data-ai-field="skillVerified.${escapeHtml(skill.id)}" ${stage.skillsVerified.includes(skill.id) ? "checked" : ""}> ${escapeHtml(skill.id)} — ${escapeHtml(skill.skill)}</label>`).join("")}
  </fieldset>` : "";
  const assessment = stageId === "F2" ? `<div class="assessment-panel">
    <p class="muted">L1: understand and explain. L2: independently apply to a known problem. L3: independently solve an unfamiliar problem and justify decisions. Rate only submitted practical work; L3 needs an implementation or design artefact. MCQs and theory-only answers do not qualify.</p>
    <label class="freelance-field">Assessment basis<select data-ai-service-id="${escapeHtml(service.id)}" data-ai-stage-id="F2" data-ai-field="assessment.method">
      ${["", "Practical assignment", "Scenario with implementation", "Design review with artefacts"].map((choice) => `<option value="${escapeHtml(choice)}" ${choice === stage.assessment.method ? "selected" : ""}>${escapeHtml(choice || "Select an evidence-based assessment")}</option>`).join("")}
    </select></label>
    <div class="assessment-grid">${PRACTICAL_RUBRIC.map(([key, label]) => `<label class="freelance-field">${escapeHtml(label)}<select data-ai-service-id="${escapeHtml(service.id)}" data-ai-stage-id="F2" data-ai-field="assessment.ratings.${key}">
      ${["", "L1", "L2", "L3"].map((level) => `<option value="${level}" ${level === plainObject(stage.assessment.ratings)[key] ? "selected" : ""}>${level || "Not assessed"}</option>`).join("")}
    </select></label>`).join("")}</div>
    <div class="button-row"><button class="button button-secondary" type="button" data-save-ai-assessment="${escapeHtml(service.id)}">Save assessment snapshot</button></div>
    ${renderAIServiceAssessmentHistory(stage)}
  </div>` : "";
  const copyButtons = stageId === "F5" ? `<div class="button-row">
    <button class="button button-secondary" type="button" data-copy-ai-profile="${escapeHtml(service.id)}">Copy profile and service draft</button>
    <button class="button button-secondary" type="button" data-copy-ai-proposal="${escapeHtml(service.id)}">Copy proposal draft</button>
  </div>` : "";
  return `${guidance}${fields}${skillChecks}${assessment}${copyButtons}`;
}

function renderAIServiceAssessmentHistory(stage) {
  const history = Array.isArray(stage.assessmentHistory) ? stage.assessmentHistory : [];
  if (!history.length) return `<p class="muted">No practical assessment snapshots recorded.</p>`;
  return `<div class="assessment-history"><strong>Practical assessment history</strong><ol>${history.map((entry) => `<li>${escapeHtml(entry.assessedOn || "Date not recorded")} · ${escapeHtml(entry.method || "Assessment")}
    <span>${PRACTICAL_RUBRIC.map(([key]) => `${key}: ${escapeHtml(plainObject(entry.ratings)[key] || "—")}`).join(" · ")}</span>
    <span>Evidence: ${escapeHtml(entry.practicalEvidence || "not recorded")}</span></li>`).join("")}</ol></div>`;
}

function aiStageAction(service, stageId) {
  const actions = {
    F0: "Review current listings and actual client requirements. Record the check date, source URLs, deliverables, competition, and budgets separately from your own rate estimates.",
    F1: "Check prerequisites, then demonstrate each mapped skill independently. Scaler attendance or topic completion is a learning signal, not capability evidence.",
    F2: service.assignment,
    F3: `Create a demonstrable project for ${service.name}. ${service.portfolio}`,
    F4: "Write a bounded offer with a target customer, deliverables, exclusions, inputs, timeline, pricing assumptions, and acceptance criteria.",
    F5: "Review the selected platform's current official instructions, draft a verified-skill profile, and practise screening a real opportunity. Publish or contact no one from this dashboard.",
    F6: "Practise requirements confirmation, estimation, milestones, testing, updates, handover, revisions, and payment-safety checks before accepting paid work."
  };
  return actions[stageId] || "";
}

function renderAIService(service) {
  const completedStages = AI_FREELANCE_STAGES.filter(([id]) => aiStageIsComplete(service, id));
  const next = AI_FREELANCE_STAGES.find(([id]) => !aiStageIsComplete(service, id));
  const skillProgress = aiStageState(service.id, "F1").skillsVerified.length;
  const learned = service.skills.filter((skill) => {
    const item = itemById.get(skill.id);
    return item && progressFor(skill.id).Status !== "Not Started";
  });
  const demonstratedIds = new Set(service.skills.filter((skill) => {
    const item = itemById.get(skill.id);
    const progress = item && progressFor(skill.id);
    return progress && isAtLeastPractised(skill.id) && String(progress["Implementation evidence"] || "").trim()
      && depthRank(progress["Learning depth"]) >= 3;
  }).map((skill) => skill.id));
  const demonstrated = service.skills.filter((skill) => demonstratedIds.has(skill.id));
  const followup = learned.find((skill) => !demonstratedIds.has(skill.id));
  const followupItem = followup && itemById.get(followup.id);
  const stages = AI_FREELANCE_STAGES.map(([id, label]) => {
    const stage = aiStageState(service.id, id);
    const evidenceOk = aiStageEvidenceComplete(service, id);
    const completed = aiStageIsComplete(service, id);
    const statusText = completed ? "Evidence recorded" : stage.status === "Completed" ? "Evidence incomplete" : stage.status;
    const openKey = `${service.id}-${id}`;
    const stageIndex = AI_FREELANCE_STAGES.findIndex(([stageId]) => stageId === id);
    const previousStage = stageIndex > 0 ? AI_FREELANCE_STAGES[stageIndex - 1][0] : "";
    const gateNote = !previousStage || aiStageIsComplete(service, previousStage)
      ? "You control stage progression; completion requires the evidence below."
      : "Available for preparation. Complete the previous service stage before marking this one complete.";
    return `<details class="ai-stage" data-ai-stage-open="${escapeHtml(openKey)}" ${openAIStages.has(openKey) ? "open" : ""}>
      <summary><span><strong>${id} · ${escapeHtml(label)}</strong><small>${escapeHtml(statusText)}</small></span><span class="status-chip${completed ? " is-done" : ""}">${completed ? "Complete" : `${completedStages.length}/7 complete`}</span></summary>
      <div class="ai-stage-body">
        <p class="muted">${escapeHtml(gateNote)}</p>
        ${id === "F2" ? `<div class="assignment-brief"><strong>Practical assignment</strong><p>${escapeHtml(service.assignment)}</p></div>` : ""}
        <div class="ai-stage-fields">${renderAIStageForm(service, id)}</div>
        <div class="ai-stage-footer"><label>Status<select data-ai-service-id="${escapeHtml(service.id)}" data-ai-stage-id="${id}" data-ai-field="status">${aiStageOptions(stage.status)}</select></label>
        <span class="muted">${evidenceOk ? "Evidence fields complete." : "Evidence fields still required before completion."}</span></div>
      </div>
    </details>`;
  }).join("");
  const nextAction = next
    ? `<div class="ai-next-action"><strong>Next action · ${next[0]} ${escapeHtml(next[1])}</strong><p>${escapeHtml(aiStageAction(service, next[0]))}</p></div>`
    : `<div class="ai-next-action is-ready"><strong>All service-specific stages have been manually completed with evidence.</strong><p>Review client fit, scope, and delivery risk for each new engagement. This is a private self-tracker, not a certification.</p></div>`;
  return `<article class="panel ai-service-card" id="ai-service-${escapeHtml(service.id)}">
    <div class="ai-service-heading"><div><span class="badge">${escapeHtml(service.category)}</span><h4>${escapeHtml(service.name)}</h4></div>
    <span class="state-chip ${completedStages.length === AI_FREELANCE_STAGES.length ? "state-demonstrated" : "state-missing"}">${completedStages.length === AI_FREELANCE_STAGES.length ? "Paid-delivery review recorded" : `${next ? `${next[0]} · ${next[1]}` : "Review"} next`}</span></div>
    <p>${escapeHtml(service.description)}</p>
    <div class="ai-learning-signal"><strong>Scaler signal:</strong> ${learned.length} mapped topic/skill items have progress recorded; ${demonstrated.length} also have Practised-or-better status, L3 learning depth, and an evidence link. These are self-recorded learning signals, not independent AI-service readiness.
    ${learned.length ? `<div class="pill-list">${learned.map((skill) => `<span class="pill">${escapeHtml(skill.id)} ${escapeHtml(progressFor(skill.id).Status)} · ${escapeHtml(skill.skill)}</span>`).join("")}</div>` : `<p class="muted">No mapped Scaler progress yet. No action is required until the topic is relevant to your learning path.</p>`}</div>
    <p class="muted"><strong>Skills verified independently:</strong> ${skillProgress}/${service.skills.length}. Missing skill evidence: ${service.skills.filter((skill) => !aiStageState(service.id, "F1").skillsVerified.includes(skill.id)).map((skill) => escapeHtml(skill.skill)).join("; ") || "none recorded"}.</p>
    ${followupItem ? `<div class="ai-learning-signal"><strong>Scaler-linked practice suggestion · ${escapeHtml(followup.id)}</strong><p>${escapeHtml(followupItem.practice || followupItem.evidence || followup.skill)}</p><p class="muted">Use this only as a relevant practice prompt. Topic status does not complete a service stage or prove independent delivery.</p></div>` : ""}
    ${nextAction}
    <p class="muted"><strong>Potential client fit:</strong> ${escapeHtml(service.clientTypes)}</p>
    <p class="muted"><strong>Portfolio checklist:</strong> ${escapeHtml(service.portfolio)}</p>
    <p class="service-caution"><strong>Boundary:</strong> ${escapeHtml(service.cautions)}</p>
    <div class="ai-stage-list">${stages}</div>
  </article>`;
}

function renderEngineeringServices() {
  const state = aiFreelanceState().engineering.services;
  $("#engineering-services").innerHTML = freelanceCatalog.engineeringServices.map((service) => {
    const saved = plainObject(state[service.id]);
    return `<article class="engineering-service">
      <div><h4>${escapeHtml(service.name)}</h4><span class="state-chip state-demonstrated">Ready to offer</span></div>
      <p>${escapeHtml(service.description)}</p>
      <p class="muted"><strong>Possible deliverables:</strong> ${escapeHtml(service.deliverables)}</p>
      <label class="freelance-field">Portfolio evidence (sanitised link or description)
        <input type="text" data-eng-service-id="${escapeHtml(service.id)}" value="${escapeHtml(saved.evidence || "")}" placeholder="Personal example, approved case study, or evidence to prepare">
      </label>
    </article>`;
  }).join("");

  const profile = aiFreelanceState().engineering.profile;
  const headline = profile.headline || "Senior MATLAB / Simulink / Model-Based Design Engineer | Automation, Testing & Tooling";
  const overview = profile.overview || "I help engineering teams improve model-based development, simulation, verification and reporting workflows. My offer is scoped to the agreed MATLAB, Simulink, Stateflow, code-generation, MIL/SIL, test-automation or engineering-tool deliverables. I confirm requirements, inputs, acceptance checks and data/IP boundaries before work starts. Portfolio examples are shared only when public or explicitly approved.";
  const fields = [
    ["headline", "Profile headline", headline, "text"],
    ["overview", "Copy-ready profile overview (edit to match verified experience)", overview, "textarea"],
    ["keywords", "Relevant skills and search terms", profile.keywords || "MATLAB; Simulink; Stateflow; model-based design; code generation; MIL/SIL; test automation; engineering tools", "textarea"],
    ["portfolio", "Portfolio plan (public, synthetic, or approved evidence only)", profile.portfolio || "", "textarea"]
  ];
  $("#engineering-profile").innerHTML = `<div class="profile-preparation"><div class="panel-heading"><div><h4>Engineering profile and acquisition preparation</h4>
      <p class="muted">Ready-to-offer does not mean every profile is published. Keep evidence and claims accurate; account creation, publication, client contact, and proposals remain manual.</p></div>
      <button class="button button-secondary" type="button" data-copy-engineering-profile>Copy draft</button></div>
      <div class="profile-fields">${fields.map(([key, label, value, kind]) => `<label class="freelance-field">${escapeHtml(label)}${kind === "textarea"
        ? `<textarea data-eng-profile-field="${key}" rows="3">${escapeHtml(value)}</textarea>`
        : `<input type="text" data-eng-profile-field="${key}" value="${escapeHtml(value)}">`}</label>`).join("")}</div>
      <p class="muted">Acquisition: start with warm referrals and engineering-services partners; evaluate project fit, client credibility, scope, data rights, effort, and acceptance criteria before responding.</p>
    </div>`;
}

function renderFreelancePlatforms() {
  $("#freelance-platforms").innerHTML = `<p class="muted">Platform steps change; open the current official guidance and review date before changing an account. Market links are starting points only. The dashboard does not scrape listings or submit proposals.</p>
    <div class="platform-links">${freelanceCatalog.platforms.map((platform) => `<div class="platform-link"><strong>${escapeHtml(platform.name)}</strong>
      <a href="${escapeHtml(platform.marketUrl)}" target="_blank" rel="noopener noreferrer">Browse opportunities</a>
      <a href="${escapeHtml(platform.profileUrl)}" target="_blank" rel="noopener noreferrer">Profile or onboarding</a></div>`).join("")}</div>
    <p class="muted">Official profile guidance last checked ${escapeHtml(freelanceCatalog.lastReviewed)} for Upwork, Fiverr, and Contra. For other sites, verify the current official onboarding flow yourself before creating or publishing a profile.</p>`;
}

function renderAIFreelanceServices() {
  openAIStages.clear();
  $$(".ai-stage[open][data-ai-stage-open]").forEach((stage) => openAIStages.add(stage.dataset.aiStageOpen));
  const groups = [];
  freelanceCatalog.aiServices.forEach((service) => {
    let group = groups.find((entry) => entry.name === service.category);
    if (!group) {
      group = { name: service.category, services: [] };
      groups.push(group);
    }
    group.services.push(service);
  });
  $("#ai-freelance-services").innerHTML = groups.map((group) => `<section class="ai-service-group">
    <h3>${escapeHtml(group.name)}</h3>
    ${group.services.map(renderAIService).join("")}
  </section>`).join("");
}

function renderLegacyFreelanceStages() {
  const gates = roadmap.gates.map((gate) => `
    <label class="gate-check">
      <input type="checkbox" data-gate-id="${escapeHtml(gate.id)}" ${appState.gates[gate.id] ? "checked" : ""}>
      <span><strong>${escapeHtml(gate.id)} - ${escapeHtml(gate.name)}</strong><br>${escapeHtml(gate.criteria)}</span>
    </label>`).join("");
  const stageCards = roadmap.freelance_stages.map((stage) => {
    const ready = stageIsReady(stage);
    const current = stageStatus(stage.id);
    const required = STAGE_GATES[stage.id] || [];
    const unlock = required.length ? `Unlocks after ${required.join(" + ")} readiness gate${required.length > 1 ? "s" : ""}.` : "Available now from your existing skills.";
    const statusNote = ready ? "Ready to pursue" : stage.id === "F0" ? "Available now" : "Build the gate evidence first";
    return `<article class="stage-card ${ready ? "" : "is-locked"}">
      <div class="stage-header">
        <div><span class="badge">${escapeHtml(stage.id)}</span><h3>${escapeHtml(stage.name)}</h3></div>
        <span class="badge">${escapeHtml(statusNote)}</span>
      </div>
      <p class="stage-description">${escapeHtml(stage.services)}</p>
      <div class="stage-details">
        <div><strong>Unlock:</strong> ${escapeHtml(unlock)}</div>
        <div><strong>Skills:</strong> ${escapeHtml(stage.skills)}</div>
        <div><strong>Clients:</strong> ${escapeHtml(stage.clients)}</div>
        <div><strong>Proof to show:</strong> ${escapeHtml(stage.proof)}</div>
      </div>
      <div class="stage-controls">
        <label>Status
          <select data-stage-id="${escapeHtml(stage.id)}" data-stage-field="status">${stageStatusOptions(current, !ready)}</select>
        </label>
        <label>Evidence / client note
          <input type="text" data-stage-id="${escapeHtml(stage.id)}" data-stage-field="evidence" value="${escapeHtml((appState.stages[stage.id] || {}).evidence || "")}" placeholder="Case study, demo, reference...">
        </label>
      </div>
      <button class="button button-secondary stage-prompt-button" type="button" data-prompt-stage-id="${escapeHtml(stage.id)}">Build GPT freelance-plan prompt</button>
    </article>`;
  }).join("");
  $("#freelance-stages").innerHTML = `
    <article class="panel gate-panel">
      <h3>Confirm readiness gates</h3>
      <p class="muted">Check a gate only after you have completed its listed evidence. This unlocks the related stage in this dashboard.</p>
      <div class="gate-check-list">${gates}</div>
    </article>
    ${stageCards}`;
}

function renderFreelance() {
  if (!freelanceCatalog) return;
  renderEngineeringServices();
  renderFreelancePlatforms();
  renderAIFreelanceServices();
  renderLegacyFreelanceStages();
}

function updateAIServiceField(serviceId, stageId, field, value) {
  if (!freelanceCatalog.aiServices.some((service) => service.id === serviceId)) return false;
  const all = aiFreelanceState();
  const service = plainObject(all.services[serviceId]);
  const stage = plainObject(plainObject(service.stages)[stageId]);
  if (field.startsWith("skillVerified.")) {
    const skillId = field.slice("skillVerified.".length);
    const serviceDefinition = freelanceCatalog.aiServices.find((entry) => entry.id === serviceId);
    if (!serviceDefinition.skills.some((skill) => skill.id === skillId)) return false;
    const verified = new Set(Array.isArray(stage.skillsVerified) ? stage.skillsVerified : []);
    if (value) verified.add(skillId);
    else verified.delete(skillId);
    stage.skillsVerified = [...verified];
  } else if (field.startsWith("assessment.ratings.")) {
    const key = field.slice("assessment.ratings.".length);
    if (!PRACTICAL_RUBRIC.some(([ratingKey]) => ratingKey === key)) return false;
    const assessment = plainObject(stage.assessment);
    const practicalEvidence = String(stage.practicalEvidence || "").trim();
    if (value === "L3" && !practicalEvidence) {
      showMessage("L3 needs evidence from an implementation or design artefact. Add the practical evidence first.", true);
      return false;
    }
    assessment.ratings = { ...plainObject(assessment.ratings), [key]: value };
    stage.assessment = assessment;
  } else if (field === "assessment.method") {
    if (!["", "Practical assignment", "Scenario with implementation", "Design review with artefacts"].includes(value)) return false;
    stage.assessment = { ...plainObject(stage.assessment), method: value };
  } else if (field === "status") {
    if (!STAGE_STATUS.includes(value)) return false;
    if (value === "Completed") {
      const index = AI_FREELANCE_STAGES.findIndex(([id]) => id === stageId);
      const previous = index > 0 ? AI_FREELANCE_STAGES[index - 1][0] : "";
      if (previous && !aiStageIsComplete(freelanceCatalog.aiServices.find((entry) => entry.id === serviceId), previous)) {
        showMessage(`Complete ${previous} for this service before marking ${stageId} complete. Stages are never unlocked automatically.`, true);
        return false;
      }
      const serviceDefinition = freelanceCatalog.aiServices.find((entry) => entry.id === serviceId);
      if (!aiStageEvidenceComplete({ ...serviceDefinition }, stageId)) {
        showMessage(`${stageId} cannot be completed yet. Fill its evidence fields; practical assessment also requires evidence-based L2+ ratings.`, true);
        return false;
      }
    }
    stage.status = value;
  } else if ((AI_STAGE_REQUIRED_FIELDS[stageId] || []).includes(field)) {
    stage[field] = value;
  } else {
    return false;
  }
  service.stages = { ...plainObject(service.stages), [stageId]: stage };
  all.services[serviceId] = service;
  writeSavedState();
  return true;
}

function updateEngineeringService(serviceId, evidence) {
  const service = freelanceCatalog.engineeringServices.find((entry) => entry.id === serviceId);
  if (!service) return false;
  const all = aiFreelanceState();
  all.engineering.services[serviceId] = { ...plainObject(all.engineering.services[serviceId]), evidence };
  writeSavedState();
  return true;
}

function updateEngineeringProfile(field, value) {
  if (!["headline", "overview", "keywords", "portfolio"].includes(field)) return false;
  const all = aiFreelanceState();
  all.engineering.profile[field] = value;
  writeSavedState();
  return true;
}

function saveAIPracticalAssessment(serviceId) {
  const service = freelanceCatalog.aiServices.find((entry) => entry.id === serviceId);
  if (!service) return;
  const stage = aiStageState(serviceId, "F2");
  const ratings = plainObject(stage.assessment.ratings);
  if (!stage.assessment.method || !String(stage.practicalEvidence || "").trim()
    || PRACTICAL_RUBRIC.some(([key]) => !["L1", "L2", "L3"].includes(ratings[key]))) {
    showMessage("Record an evidence-based assessment method, practical evidence, and a rating for each skill before saving a snapshot.", true);
    return;
  }
  stage.assessmentHistory = [
    ...(Array.isArray(stage.assessmentHistory) ? stage.assessmentHistory : []),
    {
      assessedOn: new Date().toISOString().slice(0, 10),
      method: stage.assessment.method,
      ratings: { ...ratings },
      assignmentNotes: String(stage.assignmentNotes || ""),
      practicalEvidence: String(stage.practicalEvidence || "")
    }
  ];
  const all = aiFreelanceState();
  const saved = plainObject(all.services[serviceId]);
  saved.stages = { ...plainObject(saved.stages), F2: stage };
  all.services[serviceId] = saved;
  writeSavedState();
  renderFreelance();
  showMessage(`Practical assessment snapshot saved for ${service.name}.`);
}

function setItemField(id, field, value) {
  if (!itemById.has(id)) return;
  const current = progressFor(id);
  current[field] = value;
  appState.items[id] = current;
  writeSavedState();
  updateDashboard();
  if (freelanceCatalog && ["Status", "Learning depth", "Implementation evidence"].includes(field)) renderFreelance();
}

function reminderRoles() {
  return appState.preferences.reminders.roles;
}

function saveDownload(filename, content, type) {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function csvCell(value) {
  const text = String(value == null ? "" : value);
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

function topicTrackerRow(item) {
  const saved = progressFor(item.id);
  if (item.kind === "scaler") {
    return { ...saved, "Topic ID": item.id, "Topic name": item.name, "Category": item.module, "Parent Scaler topic ID": item.id };
  }
  if (item.kind === "additional") {
    return { ...saved, "Topic ID": item.id, "Topic name": item.name, "Category": item.category, "Parent Scaler topic ID": item.parent, "Class attended": "Not applicable" };
  }
  if (item.kind === "cross") {
    return { ...saved, "Topic ID": item.id, "Topic name": item.name, "Category": "Cross-cutting", "Parent Scaler topic ID": item.introduced_at, "Class attended": "Not applicable" };
  }
  return { ...saved, "Topic ID": item.id, "Topic name": item.name, "Category": "Portfolio", "Parent Scaler topic ID": item.start_after, "Class attended": "Not applicable" };
}

function exportCsv() {
  const lines = [roadmap.tracking_fields.map(csvCell).join(",")];
  for (const item of items) {
    const row = topicTrackerRow(item);
    lines.push(roadmap.tracking_fields.map((field) => csvCell(row[field] || "")).join(","));
  }
  saveDownload("AI_Career_Progress.csv", `\ufeff${lines.join("\r\n")}\r\n`, "text/csv;charset=utf-8");
  showMessage("Progress CSV downloaded.");
}

function buildBackup() {
  return {
    format: "ai-career-progress-backup",
    // Version 2 only adds optional fields; version 1 readers ignore them.
    version: 2,
    createdAt: new Date().toISOString(),
    updatedAt: appState.updatedAt || new Date().toISOString(),
    items: appState.items,
    gates: appState.gates,
    stages: appState.stages,
    perspectives: appState.perspectives,
    exercises: appState.exercises,
    adrs: appState.adrs,
    projects: appState.projects,
    market: appState.market,
    aiFreelance: appState.aiFreelance || {},
    interviewSources: appState.interviewSources || [],
    interviewAttempts: appState.interviewAttempts || [],
    preferences: appState.preferences
  };
}

function exportBackup() {
  saveDownload("AI_Career_Progress_Backup.json", JSON.stringify(buildBackup(), null, 2), "application/json");
  showMessage("Private progress backup downloaded.");
}

function parseCsv(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  const input = text.replace(/^\ufeff/, "");
  for (let i = 0; i < input.length; i += 1) {
    const char = input[i];
    if (quoted) {
      if (char === '"' && input[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        cell += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ",") {
      row.push(cell);
      cell = "";
    } else if (char === "\n" || char === "\r") {
      if (char === "\r" && input[i + 1] === "\n") i += 1;
      row.push(cell);
      if (row.some((value) => value !== "")) rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += char;
    }
  }
  row.push(cell);
  if (row.some((value) => value !== "")) rows.push(row);
  if (quoted) throw new Error("The CSV has an unclosed quoted field.");
  return rows;
}

async function importCsvFile(file) {
  const rows = parseCsv(await file.text());
  if (rows.length < 2) throw new Error("The selected CSV contains no progress rows.");
  const headers = rows[0];
  const idIndex = headers.indexOf("Topic ID");
  if (idIndex < 0) throw new Error("The CSV must have a 'Topic ID' column.");
  let imported = 0;
  for (const row of rows.slice(1)) {
    const id = row[idIndex];
    if (!itemById.has(id)) continue;
    const next = progressFor(id);
    headers.forEach((header, index) => {
      if (Object.prototype.hasOwnProperty.call(next, header)) next[header] = row[index] || "";
    });
    appState.items[id] = next;
    imported += 1;
  }
  if (!imported) throw new Error("No known topic IDs were found in the CSV.");
  writeSavedState();
  renderAll();
  showMessage(`Imported progress for ${imported} matching items. Review the dashboard to confirm.`);
}

function applyBackup(backup, options) {
  if (!backup || backup.format !== "ai-career-progress-backup" || !backup.items || typeof backup.items !== "object") {
    throw new Error("This is not an AI Career Progress backup.");
  }
  const keepReminders = Boolean(options && options.keepReminders);
  const validIds = new Set(items.map((item) => item.id));
  const restored = Object.fromEntries(Object.entries(backup.items).filter(([id]) => validIds.has(id)));
  const preferences = normalizePreferences(backup.preferences);
  if (keepReminders) preferences.reminders = appState.preferences.reminders;
  appState = {
    items: restored,
    gates: backup.gates && typeof backup.gates === "object" ? backup.gates : {},
    stages: backup.stages && typeof backup.stages === "object" ? backup.stages : {},
    ...careerStateFrom(backup),
    preferences,
    updatedAt: ""
  };
  writeSavedState(options && typeof options.stamp === "string" ? options.stamp : undefined);
  renderAll();
  return Object.keys(restored).length;
}

async function importBackupFile(file) {
  const count = applyBackup(JSON.parse(await file.text()));
  showMessage(`Restored ${count} topic records from the backup.`);
}

// ---- Google Drive sync (drive.file scope: the app only sees the file it creates) ----
const DRIVE_SCOPE = "https://www.googleapis.com/auth/drive.file";
const DRIVE_FILE_NAME = "AI_Career_Progress.json";
const DRIVE_STATE_KEY = "ai-career-drive-sync-v1";
let driveConfig = { clientId: "", fileId: "" };
let driveState = { clientId: "", fileId: "", lastRemoteStamp: "", lastSavedAt: "", autosave: true };
let driveToken = null;
let driveSaveTimer;
let driveBusy = false;

function loadDriveState() {
  try {
    const saved = JSON.parse(localStorage.getItem(DRIVE_STATE_KEY) || "{}");
    driveState = { ...driveState, ...(saved && typeof saved === "object" ? saved : {}) };
  } catch (error) {
    driveState = { ...driveState };
  }
}

function persistDriveState() {
  try { localStorage.setItem(DRIVE_STATE_KEY, JSON.stringify(driveState)); } catch (error) { /* non-critical */ }
}

function driveClientId() {
  return (driveState.clientId || driveConfig.clientId || "").trim();
}

function driveFileIdHint() {
  return driveState.fileId || driveConfig.fileId || "";
}

function driveTokenValid() {
  return Boolean(driveToken && driveToken.expires > Date.now());
}

function loadGoogleIdentity() {
  if (window.google && window.google.accounts && window.google.accounts.oauth2) return Promise.resolve();
  if (loadGoogleIdentity.promise) return loadGoogleIdentity.promise;
  loadGoogleIdentity.promise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => { loadGoogleIdentity.promise = null; reject(new Error("Could not load Google sign-in. Check your connection.")); };
    document.head.appendChild(script);
  });
  return loadGoogleIdentity.promise;
}

function requestDriveToken(prompt) {
  return new Promise((resolve, reject) => {
    if (!(window.google && window.google.accounts && window.google.accounts.oauth2)) {
      loadGoogleIdentity().catch(() => {});
      reject(new Error("Google sign-in is still loading. Tap again in a moment."));
      return;
    }
    const client = window.google.accounts.oauth2.initTokenClient({
      client_id: driveClientId(),
      scope: DRIVE_SCOPE,
      callback: (response) => {
        if (response.error) {
          reject(new Error(response.error_description || response.error));
          return;
        }
        driveToken = { value: response.access_token, expires: Date.now() + (Number(response.expires_in || 3600) - 60) * 1000 };
        resolve(driveToken.value);
      },
      error_callback: (error) => reject(new Error(error && error.type === "popup_closed" ? "Google sign-in was closed before finishing." : `Google sign-in failed${error && error.type ? `: ${error.type}` : ""}.`))
    });
    client.requestAccessToken({ prompt: prompt || "" });
  });
}

// Must be called first in a tap handler so the browser allows the sign-in popup.
function ensureDriveToken() {
  if (!driveClientId()) return Promise.reject(new Error("Add your Google OAuth client ID first (see the setup steps below)."));
  if (driveTokenValid()) return Promise.resolve(driveToken.value);
  return requestDriveToken("");
}

async function driveRequest(url, options) {
  const response = await fetch(url, { ...options, headers: { ...(options && options.headers), Authorization: `Bearer ${driveToken.value}` } });
  if (response.status === 401) {
    driveToken = null;
    renderDriveStatus();
    throw new Error("Google session expired. Tap the button again to sign in.");
  }
  return response;
}

async function findDriveFile() {
  const fields = "id,name,modifiedTime,trashed";
  const hint = driveFileIdHint();
  if (hint) {
    const direct = await driveRequest(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(hint)}?fields=${fields}`);
    if (direct.ok) {
      const meta = await direct.json();
      if (!meta.trashed) return meta;
    }
  }
  const query = encodeURIComponent(`name='${DRIVE_FILE_NAME}' and trashed=false`);
  const response = await driveRequest(`https://www.googleapis.com/drive/v3/files?q=${query}&orderBy=modifiedTime desc&pageSize=1&fields=files(${fields})`);
  if (!response.ok) throw new Error(`Google Drive search failed (HTTP ${response.status}).`);
  const data = await response.json();
  return data.files && data.files.length ? data.files[0] : null;
}

async function downloadDriveBackup(fileId) {
  const response = await driveRequest(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media`);
  if (!response.ok) throw new Error(`Could not read the Drive file (HTTP ${response.status}).`);
  return response.json();
}

async function uploadDriveBackup(fileId, backup) {
  const body = JSON.stringify(backup, null, 2);
  if (fileId) {
    const response = await driveRequest(`https://www.googleapis.com/upload/drive/v3/files/${encodeURIComponent(fileId)}?uploadType=media&fields=id,modifiedTime`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body
    });
    if (!response.ok) throw new Error(`Could not update the Drive file (HTTP ${response.status}).`);
    return response.json();
  }
  const boundary = `progress${Date.now()}`;
  const metadata = JSON.stringify({ name: DRIVE_FILE_NAME, mimeType: "application/json" });
  const multipart = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: application/json\r\n\r\n${body}\r\n--${boundary}--`;
  const response = await driveRequest("https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,modifiedTime", {
    method: "POST",
    headers: { "Content-Type": `multipart/related; boundary=${boundary}` },
    body: multipart
  });
  if (!response.ok) throw new Error(`Could not create the Drive file (HTTP ${response.status}).`);
  return response.json();
}

function formatStamp(stamp) {
  const date = new Date(stamp);
  return Number.isNaN(date.getTime()) ? "unknown time" : date.toLocaleString();
}

function renderDriveStatus(extra) {
  const status = $("#drive-status");
  if (!status) return;
  const hasClient = Boolean(driveClientId());
  const signedIn = driveTokenValid();
  $("#drive-client-id").value = driveState.clientId || driveConfig.clientId || "";
  $("#drive-autosave").checked = Boolean(driveState.autosave);
  const parts = [];
  if (!hasClient) parts.push("Not set up: add your Google OAuth client ID below.");
  else parts.push(signedIn ? "Signed in to Google Drive for this session." : "Not signed in. Tap Save or Load to sign in with Google.");
  if (driveState.lastSavedAt) parts.push(`Last synced from this device: ${formatStamp(driveState.lastSavedAt)}.`);
  if (extra) parts.push(extra);
  status.textContent = parts.join(" ");
  const link = $("#drive-open");
  const fileId = driveFileIdHint();
  link.hidden = !fileId;
  if (fileId) link.href = `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/view`;
  $("#drive-signout").hidden = !signedIn;
}

async function saveToDrive(manual) {
  if (driveBusy) return;
  driveBusy = true;
  try {
    await ensureDriveToken();
    renderDriveStatus("Saving...");
    const meta = await findDriveFile();
    if (meta) {
      const remote = await downloadDriveBackup(meta.id);
      const remoteStamp = (remote && remote.updatedAt) || meta.modifiedTime || "";
      const localStamp = appState.updatedAt || "";
      const hasLocal = hasLocalProgress();
      if (remoteStamp && remoteStamp !== driveState.lastRemoteStamp && remoteStamp > localStamp && hasLocal) {
        if (!manual) {
          renderDriveStatus("Drive has newer progress from another device. Tap Load from Drive to review it.");
          return;
        }
        if (!window.confirm(`Google Drive has newer progress (${formatStamp(remoteStamp)}) than this device. Overwrite Drive with this device's progress?\n\nChoose Cancel and tap Load from Drive to keep the Drive version.`)) {
          renderDriveStatus("Save cancelled. Drive was not changed.");
          return;
        }
      }
    }
    const backup = buildBackup();
    const saved = await uploadDriveBackup(meta ? meta.id : "", backup);
    driveState.fileId = saved.id;
    driveState.lastRemoteStamp = backup.updatedAt;
    driveState.lastSavedAt = new Date().toISOString();
    persistDriveState();
    renderDriveStatus("Saved to Google Drive.");
    if (manual) showMessage("Progress saved to Google Drive. Open the app on any device and tap Load from Drive.");
  } catch (error) {
    renderDriveStatus();
    if (manual) showMessage(error.message, true);
  } finally {
    driveBusy = false;
  }
}

async function loadFromDrive() {
  if (driveBusy) return;
  driveBusy = true;
  try {
    await ensureDriveToken();
    renderDriveStatus("Loading...");
    const meta = await findDriveFile();
    if (!meta) {
      renderDriveStatus("No saved progress found in Google Drive yet. Tap Save to Drive first.");
      showMessage("No saved progress found in Google Drive yet.", true);
      return;
    }
    const remote = await downloadDriveBackup(meta.id);
    const remoteStamp = (remote && remote.updatedAt) || meta.modifiedTime || "";
    const hasLocal = hasLocalProgress();
    if (hasLocal && (appState.updatedAt || "") > remoteStamp
      && !window.confirm(`This device has newer progress (${formatStamp(appState.updatedAt)}) than Google Drive (${formatStamp(remoteStamp)}). Replace this device's progress with the Drive version?`)) {
      renderDriveStatus("Load cancelled. This device was not changed.");
      return;
    }
    const count = applyBackup(remote, { keepReminders: true, stamp: remoteStamp || new Date().toISOString() });
    driveState.fileId = meta.id;
    driveState.lastRemoteStamp = remoteStamp;
    driveState.lastSavedAt = new Date().toISOString();
    persistDriveState();
    renderDriveStatus("Loaded the latest progress from Google Drive.");
    showMessage(`Loaded ${count} topic records from Google Drive.`);
  } catch (error) {
    renderDriveStatus();
    showMessage(error.message, true);
  } finally {
    driveBusy = false;
  }
}

function scheduleDriveSave() {
  if (!driveState.autosave || !driveTokenValid()) return;
  window.clearTimeout(driveSaveTimer);
  driveSaveTimer = window.setTimeout(() => saveToDrive(false), 4000);
}

function signOutDrive() {
  if (driveToken && window.google && window.google.accounts) window.google.accounts.oauth2.revoke(driveToken.value, () => {});
  driveToken = null;
  renderDriveStatus("Signed out. Your Drive file was not deleted.");
}

async function initDriveSync() {
  loadDriveState();
  try {
    const response = await fetch("./sync-config.json", { cache: "no-cache" });
    if (response.ok) {
      const config = await response.json();
      driveConfig = { clientId: String(config.googleClientId || ""), fileId: String(config.driveFileId || "") };
    }
  } catch (error) { /* config is optional */ }
  renderDriveStatus();
  if (driveClientId()) loadGoogleIdentity().catch(() => {});
}

// ---- Three-Perspective Learning and dual career readiness ----
const LENS_KEYS = ["pm", "eng", "arch"];
const INTERVIEW_LEVELS = [["", "Not assessed"], ["L1", "L1 Basic understanding"], ["L2", "L2 Explain and apply independently"], ["L3", "L3 Justify decisions in realistic scenarios"]];
const ASSESSMENT_BASIS = ["", "Self-check", "Multiple choice", "Written explanation", "Practical exercise", "Scenario / design review", "Mock interview"];
const L3_BASIS = ["Practical exercise", "Scenario / design review", "Mock interview"];
const EXERCISE_STATUS = ["Not Started", "Drafted", "Tutor-reviewed", "Revised"];
const REVIEWED_EXERCISE = ["Tutor-reviewed", "Revised"];
const ADR_STATUS = ["Proposed", "Accepted", "Superseded"];
const ADR_FIELDS = [
  ["problem", "Problem statement"],
  ["context", "Context and constraints"],
  ["options", "Available options"],
  ["decision", "Selected solution"],
  ["reason", "Reason for selection"],
  ["advantages", "Advantages"],
  ["disadvantages", "Disadvantages"],
  ["risks", "Risks"],
  ["consequences", "Consequences"],
  ["revisit", "Conditions under which the decision should change"]
];
const MARKET_FIELDS = [
  ["sources", "Sources checked (job boards, companies, links)"],
  ["frequent", "Frequently requested competencies"],
  ["expectations", "Experience and seniority expectations"],
  ["responsibilities", "Technical and business responsibilities"],
  ["missing", "Missing skills compared with my tracker"],
  ["additional", "Validated additional learning beyond Scaler"]
];
const MARKET_STALE_DAYS = 90;
const MARKET_MIN_SAMPLE = 5;
const TRACK_LABEL = { arch: "AI Solution Architect / AI Technical Architect", pm: "AI Product Manager" };
let perspectives = null;
let keyTopics = { arch: new Set(), pm: new Set() };
const perspectiveCache = new Map();
const openDetails = new Set();

function plainObject(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}

function normalizeAdrs(list) {
  return Array.isArray(list) ? list.filter((adr) => adr && typeof adr === "object" && typeof adr.id === "string") : [];
}

function careerStateFrom(source) {
  const data = plainObject(source);
  return {
    perspectives: { ...plainObject(data.perspectives) },
    exercises: { ...plainObject(data.exercises) },
    adrs: normalizeAdrs(data.adrs),
    projects: normalizeAdrs(data.projects),
    market: { ...plainObject(data.market) },
    aiFreelance: { ...plainObject(data.aiFreelance) },
    interviewSources: normalizeAdrs(data.interviewSources),
    interviewAttempts: normalizeAdrs(data.interviewAttempts)
  };
}

function hasLocalProgress() {
  const hasSavedValue = (value) => {
    if (Array.isArray(value)) return value.some(hasSavedValue);
    if (value && typeof value === "object") return Object.values(value).some(hasSavedValue);
    return Boolean(value) && value !== "Not Started";
  };
  return Object.keys(appState.items).length > 0 || Object.keys(appState.perspectives).length > 0 || appState.adrs.length > 0 || appState.projects.length > 0
    || Object.keys(appState.exercises).length > 0 || Object.keys(appState.market).length > 0 || hasSavedValue(appState.aiFreelance)
    || appState.interviewSources.length > 0 || appState.interviewAttempts.length > 0;
}

function depthRank(depth) {
  return Math.max(0, DEPTH_ORDER.indexOf(depth));
}

function interviewRank(level) {
  return Math.max(0, ["", "L1", "L2", "L3"].indexOf(level));
}

function initPerspectives(data) {
  perspectives = data && typeof data === "object" && data.topics && data.lenses ? data : null;
  perspectiveCache.clear();
  keyTopics = { arch: new Set(), pm: new Set() };
  if (!perspectives) return;
  (perspectives.competencies || []).forEach((comp) => {
    if (comp.lenses.includes("arch")) comp.topics.forEach((id) => keyTopics.arch.add(id));
    if (comp.lenses.includes("pm")) comp.topics.forEach((id) => keyTopics.pm.add(id));
  });
}

function groupFor(id) {
  const number = Number(id.slice(1));
  return (perspectives.groups || []).find((group) => {
    const [first, last] = group.range.split("-").map((part) => Number(part.slice(1)));
    return number >= first && number <= last;
  }) || {};
}

function splitConcepts(text) {
  const clean = String(text || "").replace(/\.\s*$/, "");
  return clean.split(clean.includes(";") ? /;\s*/ : /,\s*(?![^()]*\))/).map((part) => part.trim()).filter(Boolean);
}

function conceptKey(name) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "concept";
}

function perspectiveFor(id) {
  if (!perspectives) return null;
  const item = itemById.get(id);
  if (!item || item.kind !== "scaler") return null;
  if (perspectiveCache.has(id)) return perspectiveCache.get(id);
  const group = groupFor(id);
  const entry = plainObject(perspectives.topics[id]);
  const has = (source, key) => Object.prototype.hasOwnProperty.call(source, key);
  const lens = (key) => has(entry, key) ? entry[key] : has(group, key) ? group[key] : key === "eng" ? `${item.name}: ${item.concepts}` : null;
  const skip = (key) => entry[`${key}_skip`] || group[`${key}_skip`] || "No topic-specific guidance for this perspective.";
  let concepts = Array.isArray(entry.concepts)
    ? entry.concepts
    : group.single_concept
      ? [{ key: "core", name: item.name }]
      : splitConcepts(item.concepts).map((name) => ({ key: conceptKey(name), name }));
  const seen = new Set();
  concepts = concepts.filter((concept) => !seen.has(concept.key) && seen.add(concept.key));
  const lenses = { pm: lens("pm"), eng: lens("eng"), arch: lens("arch") };
  const info = {
    item,
    lenses,
    skips: { pm: skip("pm"), eng: skip("eng"), arch: skip("arch") },
    concepts,
    conceptPrereqs: Array.isArray(entry.concept_prereqs) ? entry.concept_prereqs.filter((pre) => itemById.has(pre)) : [],
    projectStage: entry.project_stage ? (perspectives.project.stages || []).find((stage) => stage.id === entry.project_stage) || null : null,
    projectNote: entry.project_note || "",
    archKey: keyTopics.arch.has(id) && Boolean(lenses.arch),
    pmKey: keyTopics.pm.has(id) && Boolean(lenses.pm)
  };
  perspectiveCache.set(id, info);
  return info;
}

function lensWeights(info) {
  const active = LENS_KEYS.filter((lens) => info.lenses[lens]);
  const total = active.reduce((sum, lens) => sum + perspectives.lenses[lens].weight, 0) || 1;
  return Object.fromEntries(LENS_KEYS.map((lens) => [lens, active.includes(lens) ? Math.round((perspectives.lenses[lens].weight * 100) / total) : 0]));
}

function perspectiveState(id) {
  const saved = plainObject(appState.perspectives[id]);
  const lens = (key) => ({ status: "Not Started", depth: "L0", interview: "", basis: "", ...plainObject(saved[key]) });
  return {
    pm: lens("pm"),
    eng: lens("eng"),
    arch: lens("arch"),
    concepts: { ...plainObject(saved.concepts) },
    evidence: typeof saved.evidence === "string" ? saved.evidence : "",
    gaps: typeof saved.gaps === "string" ? saved.gaps : ""
  };
}

function setPerspectiveField(id, path, value) {
  if (!perspectiveFor(id)) return false;
  const state = perspectiveState(id);
  const [group, field] = path.split(".");
  if (field && LENS_KEYS.includes(group)) {
    if (!["status", "depth", "interview", "basis"].includes(field)) return false;
    state[group][field] = value;
    if (state[group].interview === "L3" && !L3_BASIS.includes(state[group].basis)) {
      state[group].interview = "L2";
      showMessage("L3 needs a practical exercise, scenario/design review or mock interview as evidence. Recorded as L2 instead; multiple-choice or self-checks cannot award L3.", true);
    }
  } else if (field && group === "concepts") {
    state.concepts[field] = value;
  } else if (["evidence", "gaps"].includes(group)) {
    state[group] = value;
  } else {
    return false;
  }
  appState.perspectives[id] = state;
  writeSavedState();
  return true;
}

function classAttended(id) {
  const value = String(progressFor(id)["Class attended"] || "").trim();
  return Boolean(value) && !/^(no|n|false|0|not applicable)$/i.test(value);
}

function classStarted(id) {
  return isCovered(id) || classAttended(id);
}

function techTarget(item) {
  return Math.max(1, Math.min(2, depthRank(item.depth)));
}

// The existing Scaler "Learning depth" is the learner's own technical self-assessment, so it counts for the Engineer lens.
function effectiveTechRank(id) {
  return Math.max(depthRank(perspectiveState(id).eng.depth), depthRank(progressFor(id)["Learning depth"]));
}

function topicFoundationMet(id) {
  const item = itemById.get(id);
  return isAtLeastPractised(id) || Boolean(item && effectiveTechRank(id) >= techTarget(item));
}

function unmetPrereqs(info) {
  return info.conceptPrereqs.filter((id) => !topicFoundationMet(id));
}

function conceptReady(info, state, concept) {
  return (concept.requires || []).every((key) => depthRank(state.concepts[key]) >= 2)
    && (concept.topics || []).every((id) => topicFoundationMet(id));
}

function nextConcept(info, state) {
  return info.concepts.find((concept) => depthRank(state.concepts[concept.key]) < 2 && conceptReady(info, state, concept)) || null;
}

function topicLabel(id) {
  const item = itemById.get(id);
  return item ? `${id} ${item.name}` : id;
}

function learningSteps(info) {
  const id = info.item.id;
  const state = perspectiveState(id);
  const primary = info.archKey ? "arch" : info.pmKey ? "pm" : "eng";
  return [
    { key: "business", label: "Business understanding", note: "PM lens L1+", required: Boolean(info.lenses.pm), done: depthRank(state.pm.depth) >= 1 },
    { key: "technical", label: "Technical understanding", note: `Engineer lens ${DEPTH_ORDER[techTarget(info.item)]}+ or Scaler status Practised`, required: true, done: topicFoundationMet(id) },
    { key: "architecture", label: "Architecture understanding", note: `Architect lens ${info.archKey ? "L2" : "L1"}+`, required: Boolean(info.lenses.arch), done: depthRank(state.arch.depth) >= (info.archKey ? 2 : 1) },
    { key: "practical", label: "Practical application", note: "evidence recorded", required: info.archKey || info.pmKey || Boolean(info.projectStage), done: Boolean(state.evidence.trim()) },
    { key: "interview", label: "Interview assessment", note: `${perspectives.lenses[primary].label} interview L2+`, required: info.archKey || info.pmKey, done: interviewRank(state[primary].interview) >= 2 },
    { key: "gaps", label: "Learning gap identification", note: "remaining gaps noted", required: true, done: Boolean(state.gaps.trim()) }
  ];
}

function nextTopicAction(info) {
  const id = info.item.id;
  const state = perspectiveState(id);
  const missing = unmetPrereqs(info);
  if (missing.length) {
    return { topicId: missing[0], text: `Strengthen ${missing.map(topicLabel).join("; ")} first (Scaler status Practised or Engineer depth at target). Advanced ${id} concepts can wait.` };
  }
  if (!classStarted(id)) {
    return { topicId: id, text: `Attend or self-study the Scaler class for ${id}, then mark it Attended. Preview only the business question until then.` };
  }
  const step = learningSteps(info).find((entry) => entry.required && !entry.done);
  if (!step) return { topicId: id, done: true, text: "All required learning steps have evidence. Revisit only when an interview, exercise or project exposes a gap." };
  if (step.key === "technical") {
    const concept = nextConcept(info, state);
    return { topicId: id, text: concept ? `Technical: learn "${concept.name}" to L2, then update the Engineer lens depth.` : `Technical: reach ${step.note} on this topic.` };
  }
  const texts = {
    business: `Business: ${info.lenses.pm} (target PM lens L1).`,
    architecture: `Architecture: ${info.lenses.arch} (target ${step.note}).`,
    practical: info.projectStage ? `Practical: ${info.projectStage.name} - ${info.projectStage.deliverable}` : "Practical: apply the topic in a small exercise or linked project and record the evidence.",
    interview: `Interview: answer a scenario question and record an interview level (${step.note}).`,
    gaps: "Gaps: write down what you still cannot explain, build or justify."
  };
  return { topicId: id, text: texts[step.key] };
}

function threePerspectiveActions() {
  if (!perspectives) return null;
  const topics = coreScalerTopics();
  const started = topics.filter((topic) => classStarted(topic.id));
  const nextClass = topics.find((topic) => !classStarted(topic.id)) || null;
  let arch = null;
  let pm = null;
  let blocked = null;
  for (const topic of started) {
    const info = perspectiveFor(topic.id);
    const state = perspectiveState(topic.id);
    const missing = unmetPrereqs(info);
    if (!blocked && missing.length) {
      blocked = { topicId: missing[0], text: `Foundation first: ${topicLabel(missing[0])} is a prerequisite for ${topicLabel(topic.id)}. Reach Practised or the Engineer target depth before advanced concepts.` };
    }
    if (!arch && missing.length) arch = blocked;
    if (!arch) {
      if (!topicFoundationMet(topic.id)) {
        const concept = nextConcept(info, state);
        arch = { topicId: topic.id, text: `${topicLabel(topic.id)} - technical foundation${concept ? `: learn "${concept.name}"` : ""} (Engineer lens ${DEPTH_ORDER[techTarget(topic)]}).` };
      } else if (info.archKey && depthRank(state.arch.depth) < 2) {
        arch = { topicId: topic.id, text: `${topicLabel(topic.id)} - architecture lens: ${info.lenses.arch}` };
      } else if (info.archKey && !state.evidence.trim()) {
        arch = { topicId: topic.id, text: `${topicLabel(topic.id)} - practical evidence: ${info.projectStage ? info.projectStage.deliverable : "apply the architecture view in a small design artefact"}` };
      } else if (info.archKey && interviewRank(state.arch.interview) < 2) {
        arch = { topicId: topic.id, text: `${topicLabel(topic.id)} - architect interview check: justify the design choices for this topic (target L2+).` };
      }
    }
    if (!pm && !missing.length && info.pmKey) {
      if (depthRank(state.pm.depth) < 2) {
        pm = { topicId: topic.id, text: `${topicLabel(topic.id)} - business lens: ${info.lenses.pm} (PM lens L2).` };
      } else if (interviewRank(state.pm.interview) < 2) {
        pm = { topicId: topic.id, text: `${topicLabel(topic.id)} - product interview check: business value, success metrics and trade-offs (target L2+).` };
      }
    }
    if (arch && pm) break;
  }
  return { arch, pm: pm || blocked, nextClass, started: started.length };
}

function interviewOptions(selected) {
  return INTERVIEW_LEVELS.map(([value, label]) => `<option value="${value}" ${value === selected ? "selected" : ""}>${escapeHtml(label)}</option>`).join("");
}

function basisOptions(selected) {
  return ASSESSMENT_BASIS.map((value) => `<option value="${escapeHtml(value)}" ${value === selected ? "selected" : ""}>${escapeHtml(value || "Choose...")}</option>`).join("");
}

function shortDepthOptions(selected) {
  return DEPTH_ORDER.map((depth) => `<option value="${depth}" title="${escapeHtml(DEPTH_MEANING[depth])}" ${depth === (selected || "L0") ? "selected" : ""}>${depth} ${DEPTH_SHORT[depth]}</option>`).join("");
}

function simpleOptions(values, selected) {
  return values.map((value) => `<option value="${escapeHtml(value)}" ${value === selected ? "selected" : ""}>${escapeHtml(value)}</option>`).join("");
}

function keepOpen(key) {
  return `data-keep-open="${escapeHtml(key)}" ${openDetails.has(key) ? "open" : ""}`;
}

function gotoTopicButton(id, label) {
  return `<button class="link-button" type="button" data-goto-topic="${escapeHtml(id)}">${escapeHtml(label || topicLabel(id))}</button>`;
}

function renderLensBlock(info, state, lens, position) {
  const meta = perspectives.lenses[lens];
  const text = info.lenses[lens];
  const id = info.item.id;
  const lensState = state[lens];
  const field = (name) => `data-persp-id="${escapeHtml(id)}" data-persp-field="${lens}.${name}"`;
  const body = text
    ? `<p>${escapeHtml(text)}</p>
      <div class="persp-controls">
        <label>Status<select ${field("status")}>${statusOptions(lensState.status)}</select></label>
        <label>Depth<select ${field("depth")}>${shortDepthOptions(lensState.depth)}</select></label>
        <label>Interview<select ${field("interview")}>${interviewOptions(lensState.interview)}</select></label>
        <label>Assessed by<select ${field("basis")}>${basisOptions(lensState.basis)}</select></label>
      </div>`
    : `<p class="muted">Not a priority for this topic: ${escapeHtml(info.skips[lens])}</p>`;
  return `<section class="persp-lens lens-${lens}">
    <h4>${position}. ${escapeHtml(meta.label)} <span>${escapeHtml(meta.short)} - ${escapeHtml(meta.career)}</span></h4>
    ${body}
  </section>`;
}

function renderProjectContext(info) {
  const stage = info.projectStage;
  if (stage) {
    return `<div class="detail-block"><strong>Practical project - ${escapeHtml(perspectives.project.name)}, stage ${escapeHtml(stage.id)}: ${escapeHtml(stage.name)}</strong>
      <ul class="plain-list compact"><li><b>Product:</b> ${escapeHtml(stage.pm)}</li><li><b>Engineering:</b> ${escapeHtml(stage.eng)}</li><li><b>Architecture:</b> ${escapeHtml(stage.arch)}</li><li><b>Deliverable:</b> ${escapeHtml(stage.deliverable)}</li></ul></div>`;
  }
  const projects = projectsRelatedToItem(info.item);
  const note = info.projectNote ? `<div class="detail-block"><strong>Project note:</strong> ${escapeHtml(info.projectNote)}</div>` : "";
  const linked = projects.length
    ? `<div class="detail-block"><strong>Practical context:</strong> ${projects.map((project) => `<span class="pill">${escapeHtml(project.id)} ${escapeHtml(project.name)}</span>`).join(" ")}</div>`
    : `<div class="detail-block"><strong>Practical context:</strong> No natural project fit; use a small focused example rather than forcing the CO2 project.</div>`;
  return note + linked;
}

function renderPerspectiveSection(item) {
  const info = perspectiveFor(item.id);
  if (!info) return "";
  const state = perspectiveState(item.id);
  const action = nextTopicAction(info);
  const weights = lensWeights(info);
  const steps = learningSteps(info);
  const upcoming = nextConcept(info, state);
  const prereqs = info.conceptPrereqs.length
    ? info.conceptPrereqs.map((id) => `<span class="pill ${topicFoundationMet(id) ? "is-met" : "is-unmet"}">${topicFoundationMet(id) ? "\u2713" : "\u2717"} ${escapeHtml(topicLabel(id))}</span>`).join(" ")
    : "None beyond the course order.";
  const conceptRows = info.concepts.map((concept) => {
    const ready = conceptReady(info, state, concept);
    const needs = [
      ...(concept.requires || []).filter((key) => depthRank(state.concepts[key]) < 2).map((key) => (info.concepts.find((entry) => entry.key === key) || { name: key }).name),
      ...(concept.topics || []).filter((id) => !topicFoundationMet(id))
    ];
    const flag = upcoming && upcoming.key === concept.key ? `<span class="concept-flag">Recommended next</span>` : !ready ? `<span class="concept-flag is-locked">Needs: ${escapeHtml(needs.join(", "))}</span>` : "";
    return `<li class="concept-row"><span>${escapeHtml(concept.name)} ${flag}</span>
      <select aria-label="Depth for ${escapeHtml(concept.name)}" data-persp-id="${escapeHtml(item.id)}" data-persp-field="concepts.${escapeHtml(concept.key)}">${shortDepthOptions(state.concepts[concept.key])}</select></li>`;
  }).join("");
  const exercises = (perspectives.exercises || []).filter((exercise) => exercise.unlock_topic === item.id);
  return `<div class="persp-next ${action.done ? "is-done" : ""}"><strong>Next learning action:</strong> ${escapeHtml(action.text)}${action.topicId !== item.id ? ` ${gotoTopicButton(action.topicId, `Open ${action.topicId}`)}` : ""}</div>
  <details class="persp-section" ${keepOpen(`persp-${item.id}`)}>
    <summary>Three-Perspective Learning (recommended): business, technical, architecture</summary>
    <div class="persp-body">
      <p class="muted">Career priority for this topic: Architect ${weights.arch}% - Engineer foundation ${weights.eng}% - Product Manager ${weights.pm}%. Teaching order follows the learning sequence below.</p>
      ${levelLegend()}
      <div class="detail-block"><strong>Concept prerequisites:</strong> ${prereqs}</div>
      <ol class="persp-steps">${steps.map((step) => `<li class="${step.done ? "is-done" : step.required ? "" : "is-optional"}"><span aria-hidden="true">${step.done ? "\u2713" : step.required ? "\u25CB" : "\u2013"}</span> ${escapeHtml(step.label)} <small>${escapeHtml(step.required ? step.note : "optional here")}</small></li>`).join("")}</ol>
      <div class="persp-grid">${LENS_KEYS.map((lens, index) => renderLensBlock(info, state, lens, index + 1)).join("")}</div>
      <div class="detail-block"><strong>Concepts and dependencies</strong> <small class="muted">(depth per concept; L2 unlocks dependants)</small><ul class="concept-list">${conceptRows}</ul></div>
      ${renderProjectContext(info)}
      ${exercises.length ? `<div class="detail-block"><strong>Architecture exercise:</strong> ${exercises.map((exercise) => `<span class="pill">${escapeHtml(exercise.id)} ${escapeHtml(exercise.title)}</span>`).join(" ")} <a class="text-link" href="#career-view" data-open-career="exercises">Open exercises</a></div>` : ""}
      <div class="note-fields">
        <label>Class attended (date or Yes)
          <input type="text" data-item-id="${escapeHtml(item.id)}" data-field="Class attended" value="${escapeHtml(progressFor(item.id)["Class attended"])}" placeholder="e.g. 2026-12-20">
        </label>
        <label>Practical project evidence
          <input type="text" data-persp-id="${escapeHtml(item.id)}" data-persp-field="evidence" value="${escapeHtml(state.evidence)}" placeholder="Notebook, repo, design doc...">
        </label>
        <label class="span-2">Remaining learning gaps
          <textarea data-persp-id="${escapeHtml(item.id)}" data-persp-field="gaps" placeholder="What can you not yet explain, build or justify?">${escapeHtml(state.gaps)}</textarea>
        </label>
      </div>
      <button class="button button-primary" type="button" data-prompt-item-id="${escapeHtml(item.id)}" data-prompt-mode="three">Build Three-Perspective prompt</button>
    </div>
  </details>`;
}

function lensStateLine(id, lens) {
  const state = perspectiveState(id)[lens];
  return `status ${state.status}, depth ${state.depth}, interview ${state.interview || "not assessed"}${state.basis ? ` (${state.basis})` : ""}`;
}

function promptThreePerspective(item) {
  const info = perspectiveFor(item.id);
  const state = perspectiveState(item.id);
  const scaler = progressFor(item.id);
  const weights = lensWeights(info);
  const path = pathByTopic.get(item.id) || { architect_additional_ids: [], ai_pm_additional_ids: [] };
  const prereqLines = info.conceptPrereqs.map((id) => `${topicLabel(id)}: Scaler status ${progressFor(id)["Status"]}, technical depth ${DEPTH_ORDER[effectiveTechRank(id)]} - ${topicFoundationMet(id) ? "met" : "NOT met"}`);
  const completed = info.conceptPrereqs.filter((id) => topicFoundationMet(id)).map(topicLabel);
  const extras = (ids) => [...new Set(ids)].map((id) => itemById.get(id)).filter((extra) => extra && !isDone(extra.id))
    .map((extra) => `${extra.id} ${extra.name} (status ${progressFor(extra.id)["Status"]}, depth ${progressFor(extra.id)["Learning depth"]})`);
  const archExtras = extras(path.architect_additional_ids);
  const pmExtras = extras(path.ai_pm_additional_ids).filter((line) => !archExtras.includes(line));
  const concepts = info.concepts.map((concept) => {
    const needs = (concept.requires || []).map((key) => (info.concepts.find((entry) => entry.key === key) || { name: key }).name);
    const topicNeeds = (concept.topics || []).map(topicLabel);
    const ready = conceptReady(info, state, concept);
    return `- ${concept.name} [my depth ${state.concepts[concept.key] || "L0"}]${needs.length || topicNeeds.length ? `; requires: ${[...needs, ...topicNeeds].join(", ")}` : ""}${ready ? "" : " - prerequisite not yet met, teach later"}`;
  });
  const stage = info.projectStage;
  const stages = (perspectives.project.stages || []);
  const previous = stage ? stages.slice(0, stages.indexOf(stage)).filter((entry) => perspectiveState(entry.topic).evidence.trim()).map((entry) => `${entry.id} ${entry.name}`) : [];
  const projects = projectsRelatedToItem(item);
  const project = stage
    ? [`Continuous project: ${perspectives.project.name} - stage ${stage.id} "${stage.name}". ${perspectives.project.summary}`,
      `Product requirement: ${stage.pm}`, `Engineering implementation: ${stage.eng}`, `Architecture decision: ${stage.arch}`, `Deliverable: ${stage.deliverable}`,
      `Earlier stages with recorded evidence: ${previous.length ? previous.join("; ") : "none recorded yet - check what I have before building on earlier stages"}.`].join("\n")
    : `${info.projectNote ? `${info.projectNote}\n` : ""}${projects.length ? `Related portfolio projects: ${projects.map((entry) => `${entry.id} ${entry.name}`).join("; ")}.` : "No natural project fit. Use one small focused example; do not force the vehicle CO2 project onto this topic."}`;
  const exercises = (perspectives.exercises || []).filter((exercise) => exercise.unlock_topic === item.id);
  const lensSection = (lens, number, heading) => {
    const meta = perspectives.lenses[lens];
    return info.lenses[lens]
      ? `${number}. ${heading} - ${meta.label} (${meta.career}; about ${weights[lens]}% of the session)\nTopic-specific focus: ${info.lenses[lens]}\nMy current state: ${lensStateLine(item.id, lens)}.`
      : `${number}. ${heading} - ${meta.label}: skip for this topic. Reason: ${info.skips[lens]}`;
  };
  return [
    "Act as my patient, rigorous, interactive tutor and career coach. Use Three-Perspective Learning for this ONE Scaler topic: connect the business view (AI Product Manager), the technical view (AI Engineer) and the architecture view (AI Solution Architect) in one integrated lesson. Do not turn it into three separate courses.",
    "MY BACKGROUND AND CAREER PRIORITIES",
    "Background: about 12 years of engineering experience; Senior Technical Lead in model-based development (MATLAB, Simulink, Stateflow, Embedded C, AUTOSAR, MIL/SIL testing and automation). I am learning AI/ML through Scaler. Treat me as a senior engineer who is new to AI/ML, not as a fresh graduate: connect ideas to requirements, V-model traceability, verification and safety thinking I already know, but do not assume AI production experience.",
    "Primary career target: AI Solution Architect / AI Technical Architect (highest priority). Secondary target: AI Product Manager (keep meaningful, independent product learning). AI Engineer is the shared technical foundation, not a third career target.",
    "SELECTED SCALER TOPIC",
    `${item.id} - ${item.name} (${item.module} / ${item.submodule}; ${item.type}; workbook target depth ${item.depth}).`,
    `Scaler concepts: ${item.concepts}`,
    `Scaler practice task: ${item.practice}`,
    `Completion evidence: ${item.completion}`,
    "MY TRACKER STATE (planning aid, not proof of mastery)",
    `Scaler learning status: ${scaler["Status"]}. Scaler learning depth: ${scaler["Learning depth"]}. Class attended: ${String(scaler["Class attended"] || "").trim() || "not recorded"}.`,
    `Practical evidence recorded: ${state.evidence.trim() || "none"}. Remaining gaps I noted: ${state.gaps.trim() || "none noted"}.`,
    `Concept prerequisites: ${prereqLines.length ? prereqLines.join("; ") : "none beyond the course order"}.`,
    `Completed prerequisites: ${completed.length ? completed.join("; ") : "none recorded"}. If any prerequisite is NOT met, first check it with one diagnostic question and teach only the missing foundation before returning to this topic.`,
    "THE THREE PERSPECTIVES FOR THIS TOPIC",
    lensSection("pm", 1, "Business understanding"),
    lensSection("eng", 2, "Technical understanding"),
    lensSection("arch", 3, "Architecture understanding"),
    "CONCEPTS IN DEPENDENCY ORDER (teach in this order; do not jump ahead)",
    concepts.join("\n"),
    "RELEVANT ADDITIONAL CAREER REQUIREMENTS (only mention where they genuinely connect to this topic)",
    `Architect: ${archExtras.length ? archExtras.join("; ") : "none outstanding for this topic"}.`,
    `AI Product Manager: ${pmExtras.length ? pmExtras.join("; ") : "none outstanding beyond the shared items"}.`,
    "PRACTICAL PROJECT CONTEXT",
    project,
    ...(exercises.length ? ["ARCHITECTURE DECISION EXERCISE FOR LATER IN THE SESSION", exercises.map((exercise) => `${exercise.id} ${exercise.title}: ${exercise.scenario} Decisions: ${exercise.decisions.join(" ")}`).join("\n")] : []),
    "LEARNING SEQUENCE",
    "1. Business understanding: why this concept is needed, the user/business problem, value, success metric, limitation. Keep this short.\n2. Technical understanding: fundamentals first, then how the algorithm works, data preparation, training, evaluation, debugging, limitations.\n3. Architecture understanding: model-selection justification, integration, data flow, serving, deployment, security, scalability, reliability, monitoring, maintenance and trade-offs, only as deep as this topic supports.\n4. Practical application: one hands-on task tied to the project context above.\n5. Interview assessment (see below).\n6. Learning gap identification: list what I still cannot explain, build or justify.",
    "INTERVIEW ASSESSMENT",
    `${info.lenses.pm ? "AI Product Manager: Can I identify the business value? Define product success metrics? Explain product trade-offs?\n" : ""}AI Engineer: Can I explain the algorithm? Implement it? Evaluate and debug it?\n${info.lenses.arch ? "AI Solution Architect: Can I design an end-to-end solution that uses it? Justify architecture choices? Evaluate technical and business trade-offs?\n" : ""}Rate each assessed perspective L1 (basic understanding), L2 (can explain and apply independently) or L3 (can independently justify decisions and handle realistic scenarios). Never award L3 from multiple-choice answers or self-assessment; L3 needs my own explanation plus a practical exercise or realistic scenario.`,
    "TUTOR BEHAVIOUR",
    "1. Teach fundamentals before testing.\n2. Use simple explanations suitable for a beginner in this topic.\n3. Use examples from the vehicle CO2 emissions project where appropriate, and only where they fit.\n4. Label every point clearly as a BUSINESS, ENGINEERING or ARCHITECTURE decision.\n5. Ask one question at a time and wait for my answer.\n6. Evaluate my actual reasoning, not keywords.\n7. Correct mistakes directly and explain why.\n8. Avoid unnecessary encouragement or praise.\n9. Never assume a concept is completed; ask me to demonstrate it.\n10. Adapt difficulty to what I have demonstrated.\n11. Identify missing prerequisites and teach them first.\n12. Recommend only relevant next steps.",
    "Start with one short diagnostic question about this topic, then stop and wait. At the end of the session, give me: a recap; the interview level you observed for each assessed perspective with the evidence basis; concepts I should mark L2+; remaining gaps; and the single next learning action. Do not update my tracker for me. Do not describe portfolio simulations as production experience. Never ask me to paste confidential, employer or client data."
  ].join("\n\n");
}

function exerciseState(id) {
  return { status: "Not Started", response: "", ...plainObject(appState.exercises[id]) };
}

function promptForExercise(exercise) {
  const state = exerciseState(exercise.id);
  const stage = exercise.project_stage ? (perspectives.project.stages || []).find((entry) => entry.id === exercise.project_stage) : null;
  return [
    "Act as a senior AI Solution Architect running an architecture decision exercise with me. I am an experienced embedded/model-based engineer moving into AI architecture. Evaluate my reasoning; there is no single predefined correct answer.",
    `Exercise ${exercise.id}: ${exercise.title}`,
    `Related Scaler topic: ${topicLabel(exercise.unlock_topic)} (my Scaler status: ${progressFor(exercise.unlock_topic)["Status"]}).`,
    stage ? `Project context: ${perspectives.project.name}, stage ${stage.id} "${stage.name}". ${stage.arch}` : "",
    `Scenario: ${exercise.scenario}`,
    `Decisions to make:\n${exercise.decisions.map((question, index) => `${index + 1}. ${question}`).join("\n")}`,
    state.response.trim() ? `My current answer:\n${state.response.trim()}` : "I have not written an answer yet. Ask me for my decision on the first question.",
    "HOW TO RUN THE EXERCISE",
    "1. Take the decisions one at a time. Ask one question, then wait for my answer.\n2. For each answer, evaluate my reasoning: the advantages and disadvantages I identified, the trade-offs I missed (cost, latency, reliability, security, operability, team skills, business value), and the assumptions I should state.\n3. Challenge me with one realistic follow-up constraint (for example a failure, a regulation change or a cost limit) and ask how my decision changes.\n4. Do not reward picking an option; reward justified reasoning. Correct factual mistakes directly.\n5. Clearly separate business, engineering and architecture considerations.",
    "At the end: summarise my decisions as an Architecture Decision Record (problem, context and constraints, options, selected solution, reason, advantages, disadvantages, risks, consequences, conditions for revisiting); rate my architecture reasoning L1, L2 or L3 with the evidence; and list the gaps to study. L3 requires that I justified decisions under the realistic follow-up constraint. Do not update my tracker for me."
  ].filter(Boolean).join("\n\n");
}

function marketState(track) {
  const saved = plainObject(appState.market[track]);
  return { reviewedOn: "", jdCount: "", ...Object.fromEntries(MARKET_FIELDS.map(([key]) => [key, ""])), ...saved };
}

function marketStatus(track) {
  const state = marketState(track);
  if (!state.reviewedOn) return { level: "none", text: "Not validated: no job descriptions recorded. The competency list is a roadmap baseline, not a current market analysis." };
  const reviewed = new Date(state.reviewedOn);
  const age = Math.floor((Date.now() - reviewed.getTime()) / 86400000);
  const count = Number(state.jdCount) || 0;
  if (Number.isNaN(age)) return { level: "none", text: "The review date is not valid; enter the date you checked the job descriptions." };
  if (age > MARKET_STALE_DAYS) return { level: "stale", text: `Stale: last checked ${state.reviewedOn} (${age} days ago, ${count} job descriptions). Re-check before relying on it.` };
  if (count < MARKET_MIN_SAMPLE) return { level: "limited", text: `Limited sample: ${count} job description${count === 1 ? "" : "s"} checked on ${state.reviewedOn}. Use at least ${MARKET_MIN_SAMPLE} before drawing conclusions.` };
  return { level: "ok", text: `Checked against ${count} job descriptions on ${state.reviewedOn} (${age} days ago). Valid only for the sources you recorded.` };
}

function promptForMarket(track) {
  const comps = (perspectives.competencies || []).filter((comp) => comp.tracks.includes(track));
  const lines = comps.map((comp) => `- ${comp.id} ${comp.name}${comp.tracks.length > 1 ? " (shared with the other track)" : ""}; Scaler coverage: ${comp.topics.map(topicLabel).join(", ") || "none"}; additional roadmap items: ${comp.extras.join(", ") || "none"}`);
  return [
    `Act as a careful job-market analyst. I am targeting ${TRACK_LABEL[track]} roles at a senior level, coming from about 12 years of embedded / model-based development engineering (Senior Technical Lead) and learning AI/ML through Scaler.`,
    `I will paste several real, recent ${TRACK_LABEL[track]} job descriptions in my next messages. Analyse ONLY the job descriptions I paste. Analyse this track on its own; do not mix in ${track === "arch" ? "AI Product Manager" : "AI Solution Architect"} requirements.`,
    "For the pasted job descriptions, report:\n1. Frequently requested competencies, with how many of the job descriptions mention each.\n2. Experience expectations (years, domains).\n3. Seniority expectations (scope, leadership, stakeholders).\n4. Technical responsibilities.\n5. Business responsibilities.\n6. Missing skills compared with my competency list below.\n7. Scaler syllabus coverage of each frequent competency (covered / partly / not covered).\n8. Additional relevant learning requirements beyond Scaler.",
    "Rules: Do not add a skill merely because it is popular; include it only if it appears in the pasted job descriptions or is required to perform a responsibility they describe. Give the count behind every claim. State the sample size, dates and sources, and say clearly that conclusions apply only to this sample. Do not claim the analysis reflects the whole current market. If I paste fewer than 5 job descriptions, warn that the sample is too small.",
    "MY CURRENT COMPETENCY BASELINE",
    lines.join("\n"),
    "Finish with short text I can paste into my tracker fields: frequent competencies; experience and seniority expectations; technical and business responsibilities; missing skills; validated additional learning.",
    "Ask me to paste the first job description now."
  ].join("\n\n");
}

function adrComplete(adr) {
  return Boolean(String(adr.decision || "").trim() && String(adr.reason || "").trim());
}

function adrTopics(adr) {
  return [...expandSkillReferences(adr.topics || "")];
}

function competencyStatus(comp, track) {
  const targetRank = depthRank((comp.target && comp.target[track]) || "L2");
  let depth = 0;
  let interview = 0;
  const evidence = [];
  comp.topics.forEach((id) => {
    const state = perspectiveState(id);
    comp.lenses.forEach((lens) => {
      depth = Math.max(depth, lens === "eng" ? effectiveTechRank(id) : depthRank(state[lens].depth));
      interview = Math.max(interview, EvidenceRules.legacyInterviewRank(state[lens].interview, state[lens].basis));
    });
    if (state.evidence.trim()) evidence.push(`${id} practical evidence`);
  });
  // Recorded interview attempts replace the hand-set topic levels: the latest valid assessment decides.
  const latest = EvidenceRules.latestAssessment(appState.interviewAttempts, comp.id, todayIso());
  if (latest) {
    interview = latest.level;
    evidence.push(`${latest.attempt.id} interview attempt (L${latest.level})`);
  }
  comp.extras.forEach((id) => {
    const progress = progressFor(id);
    depth = Math.max(depth, depthRank(progress["Learning depth"]));
    if (String(progress["Implementation evidence"] || "").trim()) evidence.push(`${id} evidence`);
  });
  const adrs = appState.adrs.filter((adr) => adrComplete(adr) && (comp.uses_adrs || adrTopics(adr).some((id) => comp.topics.includes(id))));
  if (adrs.length) evidence.push(`${adrs.length} complete ADR${adrs.length === 1 ? "" : "s"}`);
  const exercises = (perspectives.exercises || []).filter((exercise) => exercise.competencies.includes(comp.id) && REVIEWED_EXERCISE.includes(exerciseState(exercise.id).status));
  if (exercises.length) evidence.push(`${exercises.length} reviewed exercise${exercises.length === 1 ? "" : "s"}`);
  const covered = comp.topics.filter((id) => isCovered(id));
  const missingExtras = comp.extras.filter((id) => !isAtLeastPractised(id));
  const state = depth >= targetRank && evidence.length && interview >= 2
    ? "Demonstrated"
    : depth || evidence.length || interview ? "Developing" : "Missing";
  return { depth, targetRank, interview, evidence, covered, missingExtras, state };
}

function evaluateTrack(track) {
  const rows = (perspectives.competencies || []).filter((comp) => comp.tracks.includes(track)).map((comp) => ({ comp, ...competencyStatus(comp, track) }));
  const counts = { Demonstrated: 0, Developing: 0, Missing: 0 };
  rows.forEach((row) => { counts[row.state] += 1; });
  return { rows, counts };
}

function stateChip(state) {
  return `<span class="state-chip state-${state.toLowerCase()}">${escapeHtml(state)}</span>`;
}

function competencyRow(row, track) {
  const { comp } = row;
  return `<details class="comp-row" ${keepOpen(`comp-${track}-${comp.id}`)}>
    <summary><span class="comp-name">${escapeHtml(comp.name)}</span>${stateChip(row.state)}<small>Depth ${DEPTH_ORDER[row.depth]} ${DEPTH_SHORT[DEPTH_ORDER[row.depth]]} / target ${DEPTH_ORDER[row.targetRank]} ${DEPTH_SHORT[DEPTH_ORDER[row.targetRank]]} - Interview ${row.interview ? `L${row.interview} ${INTERVIEW_MEANING[`L${row.interview}`].split(" (")[0]}` : "not assessed"}</small></summary>
    <div class="comp-body">
      <div><strong>Required competency:</strong> ${escapeHtml(comp.name)} at ${DEPTH_ORDER[row.targetRank]} (${escapeHtml(DEPTH_MEANING[DEPTH_ORDER[row.targetRank]])}), assessed through the ${comp.lenses.map((lens) => perspectives.lenses[lens].label).join(" / ")} lens.</div>
      <div><strong>Scaler coverage:</strong> ${row.covered.length}/${comp.topics.length} topics attended or later (coverage is not readiness).
        <ul class="topic-stack">${comp.topics.map((id) => `<li>${gotoTopicButton(id, `${id} ${progressFor(id)["Status"]}`)}</li>`).join("")}</ul>
      </div>
      <div><strong>Practical evidence:</strong> ${row.evidence.length ? escapeHtml(row.evidence.join("; ")) : "None recorded yet."}</div>
      <div><strong>Additional learning:</strong> ${row.missingExtras.length ? row.missingExtras.map((id) => `<span class="pill">${escapeHtml(topicLabel(id))}</span>`).join(" ") : "No outstanding additional items."}</div>
    </div>
  </details>`;
}

function trackEvidenceLine(track) {
  if (track === "arch") {
    const adrs = appState.adrs.filter(adrComplete).length;
    const exercises = (perspectives.exercises || []).filter((exercise) => REVIEWED_EXERCISE.includes(exerciseState(exercise.id).status)).length;
    return `Architecture evidence: ${adrs} complete ADR${adrs === 1 ? "" : "s"}, ${exercises} tutor-reviewed architecture exercise${exercises === 1 ? "" : "s"}.`;
  }
  const pmTopics = [...keyTopics.pm].filter((id) => depthRank(perspectiveState(id).pm.depth) >= 2);
  const pmEvidence = [...keyTopics.pm].filter((id) => perspectiveState(id).evidence.trim());
  return `Product strategy and business evidence: ${pmTopics.length} key topics at PM lens L2+, ${pmEvidence.length} with practical evidence.`;
}

function renderTrackPanel(track) {
  const { rows, counts } = evaluateTrack(track);
  const shared = rows.filter((row) => row.comp.tracks.length > 1);
  const specific = rows.filter((row) => row.comp.tracks.length === 1);
  const l2 = rows.filter((row) => row.interview >= 2).length;
  const l3 = rows.filter((row) => row.interview >= 3).length;
  const market = marketStatus(track);
  return `<article class="panel track-panel track-${track}">
    <p class="eyebrow">${track === "arch" ? "Primary target" : "Secondary target"}</p>
    <h3>${escapeHtml(TRACK_LABEL[track])} readiness</h3>
    <div class="state-counts">${["Demonstrated", "Developing", "Missing"].map((state) => `<span class="state-chip state-${state.toLowerCase()}">${counts[state]} ${state.toLowerCase()}</span>`).join("")}<span class="muted">of ${rows.length} competencies</span></div>
    <p class="muted">Interview readiness: ${l2} competencies assessed at L2+ (explain and apply independently), ${l3} at L3 (justify decisions in realistic scenarios). ${escapeHtml(trackEvidenceLine(track))}</p>
    <p class="market-line market-${market.level}">${escapeHtml(market.text)}</p>
    <h4>Shared competencies (count for both tracks)</h4>
    ${shared.map((row) => competencyRow(row, track)).join("")}
    <h4>${track === "arch" ? "Architect" : "Product Manager"}-specific competencies</h4>
    ${specific.map((row) => competencyRow(row, track)).join("")}
  </article>`;
}

function renderFoundationPanel() {
  const topics = coreScalerTopics().filter((topic) => classStarted(topic.id));
  const met = topics.filter((topic) => topicFoundationMet(topic.id));
  const gaps = topics.filter((topic) => !topicFoundationMet(topic.id)).slice(0, 6);
  return `<article class="panel foundation-panel">
    <p class="eyebrow">Shared technical foundation</p>
    <h3>AI Engineer competencies</h3>
    <p class="muted">${met.length} of ${topics.length} attended core topics meet their technical target (Engineer depth at target or Scaler status Practised). The Engineer lens supports both career tracks; it is not a third career target.</p>
    <div class="pill-list">${gaps.length ? gaps.map((topic) => gotoTopicButton(topic.id, `${topic.id} below ${DEPTH_ORDER[techTarget(topic)]} ${DEPTH_SHORT[DEPTH_ORDER[techTarget(topic)]]}`)).join("") : `<span class="pill">No technical gaps on attended topics.</span>`}</div>
  </article>`;
}

function stageState(stage) {
  const info = perspectiveFor(stage.topic);
  if (perspectiveState(stage.topic).evidence.trim()) return "Evidence recorded";
  if (!classStarted(stage.topic)) return "Upcoming";
  return info && unmetPrereqs(info).length ? "Prerequisites first" : "Ready to build";
}

const PROJECT_ROLES = [["arch", "ASA", "Solution Architect"], ["pm", "APM", "AI Product Manager"]];
const PROJECT_FIELDS = [
  ["problem", "Problem statement", "Who has the problem, and what decision or outcome changes?"],
  ["milestones", "Milestones (one per line)", "1. Data and EDA\n2. Baseline model\n3. Serving and monitoring"],
  ["evidence", "Evidence link or path", "Repository, notebook, design doc..."],
  ["notes", "Notes", "Gaps, reviewer feedback, next step..."]
];

function projectTags(roles) {
  return PROJECT_ROLES.filter(([role]) => roleList(roles).includes(role))
    .map(([, code, label]) => `<span class="role-tag role-${code.toLowerCase()}" title="${label}">${code}</span>`).join("");
}

function projectRow(key, title, roles, chip, body) {
  return `<details class="project-card" ${keepOpen(key)}>
    <summary><span class="project-title">${title}</span><span class="project-side">${projectTags(roles)}${chip}</span></summary>
    <div class="project-body">${body}</div>
  </details>`;
}

function renderCurriculumProject() {
  const project = perspectives.project;
  const recorded = project.stages.filter((stage) => perspectiveState(stage.topic).evidence.trim()).length;
  const chip = `<span class="state-chip ${recorded ? "state-developing" : "state-missing"}">${recorded}/${project.stages.length} stages</span>`;
  return projectRow(`project-${project.id}`, escapeHtml(project.name), project.roles || ["arch", "pm"], chip, renderProjectStages());
}

function renderPortfolioProject(project) {
  const status = progressFor(project.id)["Status"];
  const eligibility = eligibilityFor(itemById.get(project.id));
  const chip = `<span class="status-chip${isDone(project.id) ? " is-done" : ""}">${escapeHtml(status)}</span>`;
  const body = `<p>${escapeHtml(project.scope)}</p>
    <div><strong>Timing:</strong> start after ${gotoTopicButton(project.start_after)}; complete by ${escapeHtml(project.complete_by)}.</div>
    <div><strong>Topics applied:</strong> ${escapeHtml(project.topics)}</div>
    <div class="eligibility-box ${eligibility.unlocked ? "" : "is-locked"}"><strong>${eligibility.unlocked ? "Unlocked" : "Locked"}</strong>${escapeHtml(eligibility.text)}</div>
    <div>Status, evidence and the tutor prompt live in the topic list. ${gotoTopicButton(project.id, `Open ${project.id} in Topics`)}</div>`;
  return projectRow(`project-${project.id}`, `${escapeHtml(project.id)} - ${escapeHtml(project.name)}`, project.roles, chip, body);
}

function renderCustomProject(project) {
  const field = (name) => `data-proj-id="${escapeHtml(project.id)}" data-proj-field="${name}"`;
  const linked = [...expandSkillReferences(project.topics || "")].filter((id) => itemById.has(id));
  const milestones = String(project.milestones || "").split("\n").filter((line) => line.trim()).length;
  const chip = `<span class="status-chip${["Implemented", "Reviewed"].includes(project.status) ? " is-done" : ""}">${escapeHtml(project.status || "Not Started")}</span>`;
  const body = `<div class="adr-meta">
      <label class="stack-label">Project name<input type="text" ${field("name")} value="${escapeHtml(project.name || "")}"></label>
      <label class="stack-label">Status<select ${field("status")}>${statusOptions(project.status || "Not Started")}</select></label>
      <fieldset class="project-roles"><legend>Career track</legend>${PROJECT_ROLES.map(([role, code]) => `<label class="check-chip"><input type="checkbox" ${field("roles")} value="${role}" ${roleList(project.roles).includes(role) ? "checked" : ""}> ${code}</label>`).join("")}</fieldset>
    </div>
    <label class="stack-label">Linked Scaler topics or skills (IDs)<input type="text" ${field("topics")} value="${escapeHtml(project.topics || "")}" placeholder="S040, S065, A029"></label>
    <div>${linked.length ? linked.map((id) => gotoTopicButton(id)).join(" ") : "<span class=\"muted\">No recognised topic IDs yet.</span>"}</div>
    ${PROJECT_FIELDS.map(([name, label, hint]) => `<label class="stack-label">${escapeHtml(label)}<textarea rows="${name === "milestones" ? 4 : 2}" ${field(name)} placeholder="${escapeHtml(hint)}">${escapeHtml(project[name] || "")}</textarea></label>`).join("")}
    <p class="muted">${milestones} milestone${milestones === 1 ? "" : "s"}. Your own project: saved with your progress, backups and Drive sync. Label simulated work as a portfolio simulation.</p>
    <button class="button button-danger" type="button" data-proj-delete="${escapeHtml(project.id)}">Delete project</button>`;
  const title = `${escapeHtml(project.id)} - <span data-proj-title="${escapeHtml(project.id)}">${escapeHtml(project.name || "Untitled project")}</span>`;
  return projectRow(`project-${project.id}`, title, project.roles, chip, body);
}

function renderProjectList() {
  return [renderCurriculumProject(), ...roadmap.projects.map(renderPortfolioProject), ...appState.projects.map(renderCustomProject)].join("");
}

function createProject() {
  const next = appState.projects.reduce((max, project) => Math.max(max, Number(String(project.id).replace(/\D/g, "")) || 0), 0) + 1;
  const now = new Date().toISOString();
  // "U" prefix keeps custom IDs out of the S/A/X/P roadmap ID namespace.
  const project = { id: `U${String(next).padStart(3, "0")}`, name: "", roles: ["arch"], status: "Not Started", topics: "", ...Object.fromEntries(PROJECT_FIELDS.map(([name]) => [name, ""])), createdAt: now, updatedAt: now };
  appState.projects.push(project);
  openDetails.add(`project-${project.id}`);
  writeSavedState();
  renderCareer();
  const input = document.querySelector(`[data-proj-id="${project.id}"][data-proj-field="name"]`);
  if (input) {
    input.scrollIntoView({ block: "center" });
    input.focus();
  }
}

function renderProjectStages() {
  const project = perspectives.project;
  return `<p class="muted">${escapeHtml(project.summary)} Each stage connects a product requirement, an engineering implementation and an architecture decision. Record evidence in the topic's Three-Perspective section.</p>
  <ol class="stage-progress">${project.stages.map((stage) => {
    const state = stageState(stage);
    return `<li><details ${keepOpen(`stage-${stage.id}`)}>
      <summary><span>${escapeHtml(stage.id)} - ${escapeHtml(stage.name)}</span><span class="state-chip state-${state === "Evidence recorded" ? "demonstrated" : state === "Ready to build" ? "developing" : "missing"}">${escapeHtml(state)}</span></summary>
      <ul class="plain-list compact"><li><b>Scaler topic:</b> ${gotoTopicButton(stage.topic)}</li><li><b>Product:</b> ${escapeHtml(stage.pm)}</li><li><b>Engineering:</b> ${escapeHtml(stage.eng)}</li><li><b>Architecture:</b> ${escapeHtml(stage.arch)}</li><li><b>Deliverable:</b> ${escapeHtml(stage.deliverable)}</li></ul>
    </details></li>`;
  }).join("")}</ol>`;
}

function renderExercises() {
  return (perspectives.exercises || []).map((exercise) => {
    const state = exerciseState(exercise.id);
    const available = classStarted(exercise.unlock_topic);
    return `<details class="exercise-card" ${keepOpen(`exercise-${exercise.id}`)}>
      <summary><span>${escapeHtml(exercise.id)} - ${escapeHtml(exercise.title)}</span><span class="state-chip ${REVIEWED_EXERCISE.includes(state.status) ? "state-demonstrated" : state.status === "Drafted" ? "state-developing" : "state-missing"}">${escapeHtml(state.status)}</span></summary>
      <div class="exercise-body">
        <p class="eligibility-box ${available ? "" : "is-locked"}"><strong>${available ? "Available" : "Recommended later"}:</strong> ${available ? "" : "Attend "}${escapeHtml(topicLabel(exercise.unlock_topic))} ${available ? "has been attended." : "first. You can still read the scenario."}</p>
        <p>${escapeHtml(exercise.scenario)}</p>
        <ol class="plain-list compact">${exercise.decisions.map((question) => `<li>${escapeHtml(question)}</li>`).join("")}</ol>
        <label class="stack-label">Your decisions and reasoning (advantages, disadvantages, trade-offs)
          <textarea data-ex-id="${escapeHtml(exercise.id)}" data-ex-field="response" rows="5" placeholder="Decision, why, what you gave up, what would change your mind...">${escapeHtml(state.response)}</textarea>
        </label>
        <label class="stack-label">Exercise status
          <select data-ex-id="${escapeHtml(exercise.id)}" data-ex-field="status">${simpleOptions(EXERCISE_STATUS, state.status)}</select>
        </label>
        <div class="button-row">
          <button class="button button-primary" type="button" data-prompt-exercise="${escapeHtml(exercise.id)}">Build tutor evaluation prompt</button>
          <button class="button button-secondary" type="button" data-adr-from-exercise="${escapeHtml(exercise.id)}">Start ADR from this exercise</button>
        </div>
      </div>
    </details>`;
  }).join("");
}

function renderAdrs() {
  if (!appState.adrs.length) return `<p class="muted">No ADRs yet. Start one from an architecture exercise or with New ADR. Each complete ADR (selected solution and reason filled in) counts as architecture evidence.</p>`;
  return appState.adrs.map((adr) => {
    const field = (name) => `data-adr-id="${escapeHtml(adr.id)}" data-adr-field="${name}"`;
    return `<details class="adr-card" ${keepOpen(`adr-${adr.id}`)}>
      <summary><span>${escapeHtml(adr.id)} - ${escapeHtml(adr.title || "Untitled decision")}</span><span class="state-chip ${adrComplete(adr) ? "state-demonstrated" : "state-developing"}">${escapeHtml(adr.status || "Proposed")}${adrComplete(adr) ? "" : " - incomplete"}</span></summary>
      <div class="adr-body">
        <div class="adr-meta">
          <label class="stack-label">Title<input type="text" ${field("title")} value="${escapeHtml(adr.title || "")}"></label>
          <label class="stack-label">Status<select ${field("status")}>${simpleOptions(ADR_STATUS, adr.status || "Proposed")}</select></label>
          <label class="stack-label">Related topics / exercise<input type="text" ${field("topics")} value="${escapeHtml(adr.topics || "")}" placeholder="S065, AX01"></label>
        </div>
        ${ADR_FIELDS.map(([name, label]) => `<label class="stack-label">${escapeHtml(label)}<textarea ${field(name)} rows="2">${escapeHtml(adr[name] || "")}</textarea></label>`).join("")}
        <p class="muted">Created ${escapeHtml(formatStamp(adr.createdAt))}; updated ${escapeHtml(formatStamp(adr.updatedAt))}.</p>
        <div class="button-row">
          <button class="button button-secondary" type="button" data-adr-copy="${escapeHtml(adr.id)}">Copy as Markdown</button>
          <button class="button button-danger" type="button" data-adr-delete="${escapeHtml(adr.id)}">Delete ADR</button>
        </div>
      </div>
    </details>`;
  }).join("");
}

function renderMarketPanels() {
  return ["arch", "pm"].map((track) => {
    const state = marketState(track);
    const status = marketStatus(track);
    const field = (name) => `data-market-track="${track}" data-market-field="${name}"`;
    return `<article class="market-card">
      <h4>${escapeHtml(TRACK_LABEL[track])}</h4>
      <p class="market-line market-${status.level}">${escapeHtml(status.text)}</p>
      <div class="adr-meta">
        <label class="stack-label">Date checked<input type="date" ${field("reviewedOn")} value="${escapeHtml(state.reviewedOn)}"></label>
        <label class="stack-label">Job descriptions reviewed<input type="number" min="0" step="1" inputmode="numeric" ${field("jdCount")} value="${escapeHtml(state.jdCount)}"></label>
      </div>
      ${MARKET_FIELDS.map(([name, label]) => `<label class="stack-label">${escapeHtml(label)}<textarea rows="2" ${field(name)}>${escapeHtml(state[name])}</textarea></label>`).join("")}
      <button class="button button-primary" type="button" data-prompt-market="${track}">Build job-description analysis prompt</button>
    </article>`;
  }).join("");
}

// ---- Interview question sources: links you find, validated before they are shown as links ----
const SOURCE_FIELDS = ["question", "role", "kind", "company", "url", "accessedOn", "competencies", "checkedOnPage", "notes"];

function todayIso() {
  return new Date().toISOString().slice(0, 10);
}

function renderSourceCard(entry) {
  const check = EvidenceRules.validateSource(entry, todayIso());
  const field = (name) => `data-src-id="${escapeHtml(entry.id)}" data-src-field="${name}"`;
  const href = EvidenceRules.safeUrl(entry.url);
  const classLabel = EvidenceRules.CLASS_LABEL[check.sourceClass] || "Class not set until you choose a source type";
  const roleChoices = [["", "Choose a role..."], ...EvidenceRules.SOURCE_ROLES.map((role) => [role.value, role.label])];
  const kindChoices = [["", "Choose a source type..."], ...EvidenceRules.SOURCE_KINDS.map((kind) => [kind.value, kind.label])];
  const title = entry.question ? entry.question.trim().slice(0, 90) : "Untitled question";
  return `<details class="project-card" ${keepOpen(`source-${entry.id}`)}>
    <summary><span class="project-title">${escapeHtml(entry.id)} - ${escapeHtml(title)}</span><span class="project-side"><span class="state-chip ${check.ok ? "state-demonstrated" : "state-missing"}">${check.ok ? `Class ${check.sourceClass}` : "Incomplete"}</span></span></summary>
    <div class="project-body">
      <div class="adr-meta">
        <label class="stack-label">Target role<select ${field("role")}>${roleChoices.map(([value, label]) => `<option value="${value}" ${value === (entry.role || "") ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}</select></label>
        <label class="stack-label">Source type<select ${field("kind")}>${kindChoices.map(([value, label]) => `<option value="${value}" ${value === (entry.kind || "") ? "selected" : ""}>${escapeHtml(label)}</option>`).join("")}</select></label>
      </div>
      <label class="stack-label">Question text (as published or as you remember it from a named source)<textarea rows="3" ${field("question")} placeholder="Paste or type the question">${escapeHtml(entry.question || "")}</textarea></label>
      <div class="adr-meta">
        <label class="stack-label">Company<input type="text" ${field("company")} value="${escapeHtml(entry.company || "")}" placeholder="e.g. Microsoft"></label>
        <label class="stack-label">Date you accessed the page<input type="date" ${field("accessedOn")} value="${escapeHtml(entry.accessedOn || "")}"></label>
      </div>
      <label class="stack-label">Source URL<input type="url" ${field("url")} value="${escapeHtml(entry.url || "")}" placeholder="https://..."></label>
      ${href ? `<p>Open source: <a class="text-link" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(href)}</a></p>` : ""}
      <label class="stack-label">Competency IDs this question tests (optional, e.g. AR1, PM7)<input type="text" ${field("competencies")} value="${escapeHtml(entry.competencies || "")}"></label>
      <label class="check-chip"><input type="checkbox" ${field("checkedOnPage")} ${entry.checkedOnPage ? "checked" : ""}> I checked this question on the official page</label>
      <label class="stack-label">Notes (what the source says, how it was reported, any conflicts)<textarea rows="2" ${field("notes")}>${escapeHtml(entry.notes || "")}</textarea></label>
      ${check.errors.length ? `<ul class="plain-list compact source-errors">${check.errors.map((error) => `<li>${escapeHtml(error)}</li>`).join("")}</ul>` : ""}
      <p class="muted">${escapeHtml(classLabel)}. The app stores the address you entered. It does not fetch or verify the page.</p>
      <button class="button button-danger" type="button" data-src-delete="${escapeHtml(entry.id)}">Delete source</button>
    </div>
  </details>`;
}

function renderInterviewSources() {
  const box = $("#source-list");
  if (!box) return;
  const sources = appState.interviewSources;
  const complete = sources.map((entry) => ({ entry, check: EvidenceRules.validateSource(entry, todayIso()) })).filter((row) => row.check.ok);
  const count = (cls) => complete.filter((row) => row.check.sourceClass === cls).length;
  const summary = sources.length
    ? `<p class="muted">${sources.length} saved source${sources.length === 1 ? "" : "s"}; ${complete.length} complete: ${count("A")} class A, ${count("B")} class B, ${count("C")} class C. Incomplete entries are kept but not counted.</p>`
    : `<p class="muted">No question sources saved yet. Add a question you found on a company or public page, or write your own practice question.</p>`;
  box.innerHTML = summary + sources.map(renderSourceCard).join("");
}

function createSource() {
  const next = appState.interviewSources.reduce((max, entry) => Math.max(max, Number(String(entry.id).replace(/\D/g, "")) || 0), 0) + 1;
  const now = new Date().toISOString();
  const entry = { id: `IQ-${String(next).padStart(3, "0")}`, question: "", role: "", kind: "", company: "", url: "", accessedOn: "", competencies: "", checkedOnPage: false, notes: "", createdAt: now, updatedAt: now };
  appState.interviewSources.push(entry);
  openDetails.add(`source-${entry.id}`);
  writeSavedState();
  renderCareer();
  const input = document.querySelector(`[data-src-id="${entry.id}"][data-src-field="question"]`);
  if (input) {
    input.scrollIntoView({ block: "center" });
    input.focus();
  }
}

// ---- Interview question bank, recorded attempts and the project ladder ----
let questionBank = [];
let projectLadder = null;
const BANK_FILTER = { role: "all", cls: "all", topic: "all" };

// Says which linked Scaler topics the learner has attended or practised. Scaler topics are never locked; this is a recommendation.
function topicReadiness(question) {
  const topics = question.scalerTopics || [];
  if (!topics.length) return { ready: true, text: "General question: no Scaler topic is linked." };
  const parts = topics.map((id) => `${topicLabel(id)}: ${isAtLeastPractised(id) ? "practised" : classStarted(id) ? "attended" : "not attended yet"}`);
  const ready = topics.every((id) => classStarted(id));
  return { ready, text: ready ? `Topics you have attended: ${parts.join("; ")}` : `Recommended: attend the linked topic first. ${parts.join("; ")}` };
}
const BANK_ROLE_LABEL = { asa: "AI Solution Architect", apm: "AI Product Manager", aie: "AI Engineer" };
const SCORED_BY_LABEL = { tutor: "AI tutor (excerpt pasted)", human: "Human reviewer", self: "Self-scored (practice only)" };

async function loadJsonFile(path) {
  const response = await fetch(path, { cache: "no-cache" });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  return response.json();
}

async function loadQuestionBank() {
  try {
    const data = await loadJsonFile("./interview-questions.json");
    questionBank = Array.isArray(data.questions) ? data.questions : [];
  } catch (error) {
    questionBank = [];
  }
}

async function loadProjectLadder() {
  try {
    projectLadder = await loadJsonFile("./project-ladder.json");
  } catch (error) {
    projectLadder = null;
  }
}

function attemptsFor(questionId) {
  return appState.interviewAttempts.filter((attempt) => attempt.questionId === questionId);
}

function nextAttemptId() {
  const next = appState.interviewAttempts.reduce((max, attempt) => Math.max(max, Number(String(attempt.id).replace(/\D/g, "")) || 0), 0) + 1;
  return `ATT-${String(next).padStart(3, "0")}`;
}

function renderBankCard(question) {
  const attempts = attemptsFor(question.id);
  const cls = question.sourceClass;
  const chip = `<span class="state-chip ${cls === "A" ? "state-demonstrated" : cls === "B" ? "state-developing" : "state-missing"}">Class ${escapeHtml(cls)}</span>`;
  let source = "Original practice question written for this dashboard. Not attributed to any company.";
  if (cls === "A") source = "Verified public question.";
  if (cls === "B") {
    const href = EvidenceRules.safeUrl(question.sourceUrl);
    source = `Reported on a ${escapeHtml(question.company)} interview guide (third-party, not verified by the app). ${href ? `<a class="text-link" href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">Open source</a>` : "No valid link recorded."} Accessed ${escapeHtml(question.accessedOn || "date not recorded")}.`;
  }
  const themes = (question.themes || []).length
    ? `<p class="muted">Designed around: ${question.themes.map(escapeHtml).join("; ")}. These are preparation themes from your master prompt, not a published company question list.</p>`
    : "";
  const criteria = attempts.length
    ? `<div class="detail-block"><strong>Assessor criteria</strong><ul class="plain-list compact">${question.criteria.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul></div>`
    : `<p class="muted">Assessor criteria appear after your first attempt, so you can answer before you see them.</p>`;
  const history = attempts.length
    ? `<ol class="plain-list compact attempt-history">${attempts.map((attempt) => {
        const check = EvidenceRules.validateAttempt(attempt, todayIso());
        const counts = check.countsFor === "assessment" ? `counts as L${EvidenceRules.attemptLevel(attempt, todayIso())}` : "practice only, does not count";
        return `<li>${escapeHtml(attempt.id)} - ${escapeHtml(attempt.date)} - score ${escapeHtml(String(attempt.score))}/5 - ${escapeHtml(attempt.method)} - ${escapeHtml(SCORED_BY_LABEL[attempt.scoredBy] || attempt.scoredBy)} - ${escapeHtml(counts)}</li>`;
      }).join("")}</ol>`
    : `<p class="muted">No attempts yet.</p>`;
  const options = question.competencies.map((id) => `<option value="${escapeHtml(id)}">${escapeHtml(id)}</option>`).join("");
  const form = `<details class="bank-attempt">
    <summary>Record an attempt</summary>
    <p class="muted">Write your answer first, then record the score and who scored it. A tutor score needs the tutor's evaluation pasted in the excerpt box. A human score needs the reviewer's name. Self-scored attempts are kept as practice and do not count.</p>
    <label class="stack-label">Your answer<textarea rows="6" data-attempt="answer" placeholder="Write your answer before looking at the criteria"></textarea></label>
    <div class="adr-meta">
      <label class="stack-label">Competency<select data-attempt="competency">${options}</select></label>
      <label class="stack-label">Assessed by method<select data-attempt="method"><option value="">Choose...</option>${EvidenceRules.ATTEMPT_METHODS.map((method) => `<option value="${escapeHtml(method)}">${escapeHtml(method)}</option>`).join("")}</select></label>
      <label class="stack-label">Score (0 to 5)<select data-attempt="score"><option value="">Choose...</option>${[0, 1, 2, 3, 4, 5].map((n) => `<option value="${n}">${n}</option>`).join("")}</select></label>
      <label class="stack-label">Scored by<select data-attempt="scoredBy"><option value="">Choose...</option>${Object.entries(SCORED_BY_LABEL).map(([value, label]) => `<option value="${value}">${escapeHtml(label)}</option>`).join("")}</select></label>
    </div>
    <label class="stack-label">Reviewer name (human score only)<input type="text" data-attempt="reviewer"></label>
    <label class="stack-label">Tutor evaluation excerpt (tutor score only, at least ${EvidenceRules.EXCERPT_MIN} characters)<textarea rows="4" data-attempt="excerpt"></textarea></label>
    <div class="attempt-errors" aria-live="polite"></div>
    <button class="button button-primary" type="button" data-bank-save="${escapeHtml(question.id)}">Save attempt</button>
  </details>`;
  return `<details class="project-card bank-card" data-bank-card="${escapeHtml(question.id)}" ${keepOpen(`bank-${question.id}`)}>
    <summary><span class="project-title">${escapeHtml(question.id)} - ${escapeHtml(question.type)}</span><span class="project-side"><span class="role-tag">${escapeHtml(BANK_ROLE_LABEL[question.role] || question.role)}</span><span class="pill">Difficulty ${question.difficulty}/4</span>${chip}</span></summary>
    <div class="project-body">
      <p class="bank-text"><strong>${escapeHtml(question.text)}</strong></p>
      <p class="muted">${source}</p>
      ${themes}
      <p class="muted">Competencies: ${question.competencies.map(escapeHtml).join(", ")}${question.scalerTopics.length ? `. Scaler topics: ${question.scalerTopics.map((id) => escapeHtml(topicLabel(id))).join(", ")}` : ""}.</p>
      <p class="muted ${topicReadiness(question).ready ? "" : "is-unmet"}">${escapeHtml(topicReadiness(question).text)}</p>
      ${criteria}
      ${form}
      <div class="detail-block"><strong>Attempt history</strong> <small class="muted">(attempts are never edited or deleted)</small>${history}</div>
    </div>
  </details>`;
}

function renderQuestionBank() {
  const box = $("#question-bank-list");
  if (!box) return;
  if (!questionBank.length) {
    box.innerHTML = `<p class="notice notice-warm">The question bank (interview-questions.json) could not be loaded. Existing features still work.</p>`;
    return;
  }
  const rows = questionBank.filter((question) => (BANK_FILTER.role === "all" || question.role === BANK_FILTER.role)
    && (BANK_FILTER.cls === "all" || question.sourceClass === BANK_FILTER.cls)
    && (BANK_FILTER.topic === "all" || (BANK_FILTER.topic === "ready") === topicReadiness(question).ready));
  const attempted = new Set(appState.interviewAttempts.map((attempt) => attempt.questionId)).size;
  box.innerHTML = `<p class="muted">${rows.length} of ${questionBank.length} questions shown. You have attempted ${attempted} of ${questionBank.length}. Only assessed attempts count toward interview readiness.</p>`
    + (rows.length ? rows.map((question) => renderBankCard(question)).join("") : `<p class="muted">No questions match these filters.</p>`);
}

function saveBankAttempt(card, questionId) {
  const question = questionBank.find((entry) => entry.id === questionId);
  if (!question || !card) return;
  const read = (name) => {
    const element = card.querySelector(`[data-attempt="${name}"]`);
    return element ? element.value.trim() : "";
  };
  const scoreText = read("score");
  const attempt = {
    id: nextAttemptId(),
    questionId,
    role: question.role,
    competency: read("competency"),
    method: read("method"),
    score: scoreText === "" ? NaN : Number(scoreText),
    scoredBy: read("scoredBy"),
    reviewer: read("reviewer"),
    excerpt: read("excerpt"),
    answer: read("answer"),
    date: todayIso(),
    createdAt: new Date().toISOString()
  };
  const errors = [];
  if (!attempt.answer) errors.push("Write your answer before recording a score.");
  if (attempt.competency && !question.competencies.includes(attempt.competency)) errors.push("The competency must be one of this question's competencies.");
  const check = EvidenceRules.validateAttempt(attempt, todayIso());
  errors.push(...check.errors);
  const box = card.querySelector(".attempt-errors");
  if (errors.length) {
    if (box) box.innerHTML = `<ul class="plain-list compact source-errors">${errors.map((error) => `<li>${escapeHtml(error)}</li>`).join("")}</ul>`;
    return;
  }
  appState.interviewAttempts.push(attempt);
  openDetails.add(`bank-${questionId}`);
  writeSavedState();
  renderCareer();
  renderReadinessSummary();
  showMessage(check.countsFor === "assessment"
    ? `${attempt.id} saved and counted as an assessment.`
    : `${attempt.id} saved as practice only. Self-scored attempts do not count toward readiness.`);
}

function ladderProjectTitle(ref) {
  if (ref.id === "co2" && perspectives) return perspectives.project.name;
  const project = roadmap.projects.find((entry) => entry.id === ref.id);
  return project ? `${project.id} - ${project.name}` : ref.title;
}

function ladderEvidenceLine(ref) {
  if (ref.id === "co2" && perspectives) {
    const recorded = perspectives.project.stages.filter((stage) => perspectiveState(stage.topic).evidence.trim()).length;
    return `${recorded} of ${perspectives.project.stages.length} stages have evidence text (not verified by the app).`;
  }
  if (!itemById.has(ref.id)) return "Not in the roadmap. Track it under your own projects.";
  const progress = progressFor(ref.id);
  const evidence = String(progress["Implementation evidence"] || "").trim();
  return `Status: ${progress["Status"]}. ${evidence ? "Evidence text recorded (not verified by the app)." : "No implementation evidence recorded."}`;
}

function renderLadderLevel(level) {
  return `<details class="ladder-level" ${keepOpen(`ladder-${level.id}`)}>
    <summary><span>${escapeHtml(level.id)} - ${escapeHtml(level.name)}</span><span class="pill">${level.projects.length} project${level.projects.length === 1 ? "" : "s"}</span></summary>
    <div class="ladder-body">
      <p>${escapeHtml(level.objective)}</p>
      <div class="detail-block"><strong>Projects at this level</strong>
        <ul class="plain-list compact">${level.projects.map((ref) => `<li><b>${escapeHtml(ladderProjectTitle(ref))}</b> <span class="pill">${escapeHtml(ref.roles)}</span><br><small>${escapeHtml(ref.note)} ${escapeHtml(ladderEvidenceLine(ref))}</small></li>`).join("")}</ul>
      </div>
      <div class="detail-block"><strong>What this level must show</strong><ul class="plain-list compact">${level.demonstrates.map((point) => `<li>${escapeHtml(point)}</li>`).join("")}</ul></div>
      <div class="detail-block"><strong>Deliverables</strong><ul class="plain-list compact">${level.deliverables.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}</ul></div>
    </div>
  </details>`;
}

function renderProjectLadder() {
  const box = $("#project-ladder");
  if (!box) return;
  if (!projectLadder || !Array.isArray(projectLadder.levels)) {
    box.innerHTML = `<p class="notice notice-warm">The project ladder (project-ladder.json) could not be loaded. Existing features still work.</p>`;
    return;
  }
  box.innerHTML = `<h4>Portfolio ladder (L1 to L5)</h4><p class="muted">${escapeHtml(projectLadder.note)}</p>`
    + projectLadder.levels.map((level) => renderLadderLevel(level)).join("")
    + `<p class="muted">${escapeHtml(projectLadder.gap_note)}</p>`;
}

function renderCareer() {
  if (!roadmap) return;
  renderInterviewSources();
  renderQuestionBank();
  renderProjectLadder();
  if (!perspectives) {
    $("#career-tracks").innerHTML = `<p class="notice notice-warm">Three-Perspective data (perspectives.json) could not be loaded. Existing dashboard features still work.</p>`;
    ["#project-list", "#exercise-list", "#adr-list", "#market-panels"].forEach((selector) => { $(selector).innerHTML = ""; });
    return;
  }
  $("#career-tracks").innerHTML = levelLegend() + renderTrackPanel("arch") + renderTrackPanel("pm") + renderFoundationPanel();
  $("#project-list").innerHTML = renderProjectList();
  $("#exercise-list").innerHTML = renderExercises();
  $("#adr-list").innerHTML = renderAdrs();
  $("#market-panels").innerHTML = renderMarketPanels();
}

function renderReadinessSummary() {
  const box = $("#readiness-summary");
  if (!box) return;
  if (!perspectives) {
    box.innerHTML = `<p class="muted">Three-Perspective data is unavailable; career readiness cannot be shown.</p>`;
    return;
  }
  const actions = threePerspectiveActions();
  const card = (track) => {
    const { rows, counts } = evaluateTrack(track);
    const missing = rows.filter((row) => row.state !== "Demonstrated").slice(0, 3).map((row) => row.comp.name);
    const action = actions[track];
    return `<div class="readiness-card track-${track}">
      <strong>${escapeHtml(TRACK_LABEL[track])}</strong>
      <div class="state-counts">${["Demonstrated", "Developing", "Missing"].map((state) => `<span class="state-chip state-${state.toLowerCase()}">${counts[state]} ${state.toLowerCase()}</span>`).join("")}</div>
      <small>Not yet demonstrated: ${escapeHtml(missing.join("; ") || "none")}</small>
      <div class="readiness-action"><b>Next ${track === "arch" ? "architect" : "product"} action:</b> ${action ? `${escapeHtml(action.text)} ${gotoTopicButton(action.topicId, `Open ${action.topicId}`)}` : actions.started ? "No open actions on attended topics." : "Mark a Scaler topic Attended to start three-perspective learning."}</div>
      <small class="market-line market-${marketStatus(track).level}">${escapeHtml(marketStatus(track).text)}</small>
    </div>`;
  };
  box.innerHTML = card("arch") + card("pm") + (actions.nextClass
    ? `<p class="muted readiness-foot">Next Scaler class not yet attended: ${gotoTopicButton(actions.nextClass.id)}. AI Engineer remains the shared technical foundation for both tracks.</p>`
    : "");
}

function createAdr(seed) {
  const next = appState.adrs.reduce((max, adr) => Math.max(max, Number(String(adr.id).replace(/\D/g, "")) || 0), 0) + 1;
  const now = new Date().toISOString();
  const adr = { id: `ADR-${String(next).padStart(3, "0")}`, title: "", status: "Proposed", topics: "", ...Object.fromEntries(ADR_FIELDS.map(([name]) => [name, ""])), ...seed, createdAt: now, updatedAt: now };
  appState.adrs.push(adr);
  openDetails.add(`adr-${adr.id}`);
  writeSavedState();
  renderCareer();
  showMessage(`${adr.id} created. Fill in the selected solution and reason to count it as architecture evidence.`);
  const card = document.querySelector(`[data-keep-open="adr-${adr.id}"]`);
  if (card) card.scrollIntoView({ block: "start" });
}

function adrMarkdown(adr) {
  return [`# ${adr.id}: ${adr.title || "Untitled decision"}`, `Status: ${adr.status || "Proposed"}`, adr.topics ? `Related: ${adr.topics}` : "",
    ...ADR_FIELDS.map(([name, label]) => `## ${label}\n${String(adr[name] || "").trim() || "_Not recorded_"}`)].filter(Boolean).join("\n\n");
}

async function copyText(text, success) {
  try {
    await navigator.clipboard.writeText(text);
    showMessage(success);
  } catch (error) {
    showMessage(`Copy failed: ${error.message}. Open the ADR and copy the fields manually.`, true);
  }
}

function gotoTopic(id) {
  if (!itemById.has(id)) return;
  $("#topic-search").value = id;
  $("#type-filter").value = "all";
  $("#status-filter").value = "all";
  topicLimit = topicPageSize;
  openDetails.add(`persp-${id}`);
  switchView("topics");
  openTopicDetail(id);
}

function bindCareerEvents() {
  document.addEventListener("toggle", (event) => {
    const key = event.target && event.target.dataset ? event.target.dataset.keepOpen : "";
    if (!key) return;
    if (event.target.open) openDetails.add(key);
    else openDetails.delete(key);
  }, true);
  document.addEventListener("toggle", (event) => {
    const key = event.target && event.target.dataset ? event.target.dataset.aiStageOpen : "";
    if (!key) return;
    if (event.target.open) openAIStages.add(key);
    else openAIStages.delete(key);
  }, true);
  document.addEventListener("click", (event) => {
    const goto = event.target.closest("[data-goto-topic]");
    if (goto) {
      event.preventDefault();
      gotoTopic(goto.dataset.gotoTopic);
      return;
    }
    const careerLink = event.target.closest("[data-open-career]");
    if (careerLink) {
      event.preventDefault();
      switchView("career");
      const target = $(`#career-${careerLink.dataset.openCareer}`);
      if (target) target.scrollIntoView({ block: "start" });
    }
  });
  $("#bank-role").addEventListener("change", (event) => {
    BANK_FILTER.role = event.target.value;
    renderQuestionBank();
  });
  $("#bank-class").addEventListener("change", (event) => {
    BANK_FILTER.cls = event.target.value;
    renderQuestionBank();
  });
  $("#bank-topic").addEventListener("change", (event) => {
    BANK_FILTER.topic = event.target.value;
    renderQuestionBank();
  });
  $("#question-bank-list").addEventListener("click", (event) => {
    const save = event.target.closest("[data-bank-save]");
    if (save) saveBankAttempt(save.closest("[data-bank-card]"), save.dataset.bankSave);
  });
  const view = $("#career-view");
  view.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    if (target.id === "adr-new") createAdr({});
    else if (target.id === "project-new") createProject();
    else if (target.id === "source-new") createSource();
    else if (target.dataset.srcDelete) {
      const id = target.dataset.srcDelete;
      if (!window.confirm(`Delete question source ${id}? This cannot be undone unless you have a backup.`)) return;
      appState.interviewSources = appState.interviewSources.filter((entry) => entry.id !== id);
      writeSavedState();
      renderCareer();
    }
    else if (target.dataset.projDelete) {
      const id = target.dataset.projDelete;
      if (!window.confirm(`Delete project ${id}? This cannot be undone unless you have a backup.`)) return;
      appState.projects = appState.projects.filter((entry) => entry.id !== id);
      writeSavedState();
      renderCareer();
    }
    else if (target.dataset.promptExercise) openPrompt("", "", { exerciseId: target.dataset.promptExercise });
    else if (target.dataset.promptMarket) openPrompt("", "", { marketTrack: target.dataset.promptMarket });
    else if (target.dataset.adrFromExercise) {
      const exercise = perspectives.exercises.find((entry) => entry.id === target.dataset.adrFromExercise);
      if (!exercise) return;
      createAdr({ title: exercise.title, topics: `${exercise.unlock_topic}, ${exercise.id}`, problem: exercise.decisions.join(" "), context: exercise.scenario, decision: exerciseState(exercise.id).response });
    } else if (target.dataset.adrCopy) {
      const adr = appState.adrs.find((entry) => entry.id === target.dataset.adrCopy);
      if (adr) copyText(adrMarkdown(adr), `${adr.id} copied as Markdown for your portfolio.`);
    } else if (target.dataset.adrDelete) {
      const id = target.dataset.adrDelete;
      if (!window.confirm(`Delete ${id}? This cannot be undone unless you have a backup.`)) return;
      appState.adrs = appState.adrs.filter((entry) => entry.id !== id);
      writeSavedState();
      renderCareer();
      updateDashboard();
    }
  });
  const saveCareerField = (target) => {
    if (target.dataset.exId && target.dataset.exField) {
      appState.exercises[target.dataset.exId] = { ...exerciseState(target.dataset.exId), [target.dataset.exField]: target.value };
    } else if (target.dataset.adrId && target.dataset.adrField) {
      const adr = appState.adrs.find((entry) => entry.id === target.dataset.adrId);
      if (!adr) return false;
      adr[target.dataset.adrField] = target.value;
      adr.updatedAt = new Date().toISOString();
    } else if (target.dataset.marketTrack && target.dataset.marketField) {
      appState.market[target.dataset.marketTrack] = { ...marketState(target.dataset.marketTrack), [target.dataset.marketField]: target.value };
    } else if (target.dataset.srcId && target.dataset.srcField) {
      const entry = appState.interviewSources.find((item) => item.id === target.dataset.srcId);
      if (!entry || !SOURCE_FIELDS.includes(target.dataset.srcField)) return false;
      const name = target.dataset.srcField;
      entry[name] = name === "checkedOnPage" ? Boolean(target.checked) : target.value;
      entry.updatedAt = new Date().toISOString();
    } else if (target.dataset.projId && target.dataset.projField) {
      const project = appState.projects.find((entry) => entry.id === target.dataset.projId);
      if (!project) return false;
      if (target.dataset.projField === "roles") {
        const roles = new Set(roleList(project.roles));
        if (target.checked) roles.add(target.value);
        else roles.delete(target.value);
        project.roles = PROJECT_ROLES.map(([role]) => role).filter((role) => roles.has(role));
      } else {
        project[target.dataset.projField] = target.value;
      }
      project.updatedAt = new Date().toISOString();
      if (target.dataset.projField === "name") {
        const title = document.querySelector(`[data-proj-title="${project.id}"]`);
        if (title) title.textContent = target.value || "Untitled project";
      }
    } else {
      return false;
    }
    writeSavedState();
    return true;
  };
  view.addEventListener("input", (event) => {
    if (["TEXTAREA", "INPUT"].includes(event.target.tagName) && !["date", "number", "checkbox"].includes(event.target.type)) saveCareerField(event.target);
  });
  // Re-render only after discrete choices so typing never loses focus.
  view.addEventListener("change", (event) => {
    const target = event.target;
    if (target.tagName === "SELECT" || ["date", "number", "checkbox"].includes(target.type)) {
      if (saveCareerField(target)) {
        renderCareer();
        updateDashboard();
      }
    }
  });
}

function bindEvents() {
  bindCareerEvents();
  $$(".tab").forEach((tab) => tab.addEventListener("click", () => switchView(tab.dataset.view)));
  $$("[data-open-view]").forEach((link) => link.addEventListener("click", (event) => {
    event.preventDefault();
    switchView(link.dataset.openView);
  }));
  $("#path-select").addEventListener("change", () => {
    updateDashboard();
    if (currentView === "topics") {
      topicLimit = topicPageSize;
      renderTopics();
    }
  });
  $("#scaler-track").addEventListener("change", (event) => {
    appState.preferences.scalerTrack = event.target.value === "beginner" ? "beginner" : "advanced";
    writeSavedState();
    updateDashboard();
    if (currentView === "topics") {
      topicLimit = topicPageSize;
      renderTopics();
    }
  });
  const resetTopicList = () => { topicLimit = topicPageSize; renderTopics(); };
  $("#topic-search").addEventListener("input", resetTopicList);
  $("#type-filter").addEventListener("change", resetTopicList);
  $("#status-filter").addEventListener("change", resetTopicList);
  $("#load-more").addEventListener("click", () => {
    topicLimit += topicPageSize;
    renderTopics();
  });
  $("#open-next-topic").addEventListener("click", () => {
    const id = $("#next-id").textContent;
    if (/^[SAXP]\d{3}$/.test(id)) {
      $("#topic-search").value = id;
      switchView("topics");
      openTopicDetail(id);
    } else {
      switchView("freelance");
    }
  });
  const topicList = $("#topic-list");
  topicList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-prompt-item-id]");
    if (button) {
      openPrompt(button.dataset.promptItemId, "", { mode: button.dataset.promptMode });
      return;
    }
    const row = event.target.closest("[data-open-topic]");
    if (!row) return;
    const id = row.dataset.openTopic;
    if (expandedTopics.has(id)) expandedTopics.delete(id);
    else expandedTopics.add(id);
    renderTopics();
  });
  topicList.addEventListener("change", (event) => {
    const target = event.target;
    if (target.dataset.perspId && target.dataset.perspField) {
      if (target.tagName === "SELECT" && setPerspectiveField(target.dataset.perspId, target.dataset.perspField, target.value)) {
        updateDashboard();
        renderTopics();
      }
      return;
    }
    if (target.dataset.itemId && target.dataset.field) {
      setItemField(target.dataset.itemId, target.dataset.field, target.value);
      renderTopics();
    }
  });
  topicList.addEventListener("input", (event) => {
    const target = event.target;
    if (target.dataset.perspId && ["evidence", "gaps"].includes(target.dataset.perspField)) {
      if (setPerspectiveField(target.dataset.perspId, target.dataset.perspField, target.value)) updateDashboard();
      return;
    }
    if (target.dataset.itemId && target.dataset.field && ["Remarks", "Implementation evidence"].includes(target.dataset.field)) {
      setItemField(target.dataset.itemId, target.dataset.field, target.value);
    }
  });  $("#freelance-stages").addEventListener("change", (event) => {
    const target = event.target;
    if (target.dataset.gateId) {
      appState.gates[target.dataset.gateId] = target.checked;
      writeSavedState();
      renderFreelance();
      updateDashboard();
      return;
    }
    if (target.dataset.stageId && target.dataset.stageField) {
      appState.stages[target.dataset.stageId] = {
        ...(appState.stages[target.dataset.stageId] || {}),
        [target.dataset.stageField]: target.value
      };
      writeSavedState();
      updateDashboard();
    }
  });
  $("#freelance-stages").addEventListener("click", (event) => {
    const button = event.target.closest("[data-prompt-stage-id]");
    if (button) openPrompt("", button.dataset.promptStageId);
  });
  $("#freelance-stages").addEventListener("input", (event) => {
    const target = event.target;
    if (target.dataset.stageId && target.dataset.stageField === "evidence") {
      appState.stages[target.dataset.stageId] = {
        ...(appState.stages[target.dataset.stageId] || {}),
        evidence: target.value
      };
      writeSavedState();
    }
  });
  const aiFreelance = $("#ai-freelance-services");
  aiFreelance.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;
    if (target.dataset.saveAiAssessment) {
      saveAIPracticalAssessment(target.dataset.saveAiAssessment);
      return;
    }
    if (target.dataset.copyAiProfile) {
      const service = freelanceCatalog.aiServices.find((entry) => entry.id === target.dataset.copyAiProfile);
      const profile = aiProfileDraft(service);
      copyText([profile.headline, profile.overview, profile.keywords, profile.experience, profile.portfolioPresentation, profile.serviceDescription]
        .filter((part) => String(part || "").trim()).join("\n\n"), `Draft for ${service.name} copied. Verify every claim before publishing.`);
      return;
    }
    if (target.dataset.copyAiProposal) {
      const service = freelanceCatalog.aiServices.find((entry) => entry.id === target.dataset.copyAiProposal);
      const proposal = aiProfileDraft(service).proposalDraft;
      copyText(proposal, `Proposal draft for ${service.name} copied. Review and personalise it before any manual submission.`);
    }
  });
  aiFreelance.addEventListener("input", (event) => {
    const target = event.target;
    if (target.dataset.aiServiceId && target.dataset.aiStageId && target.dataset.aiField
      && ["INPUT", "TEXTAREA"].includes(target.tagName)) {
      updateAIServiceField(target.dataset.aiServiceId, target.dataset.aiStageId, target.dataset.aiField, target.value);
    }
  });
  aiFreelance.addEventListener("change", (event) => {
    const target = event.target;
    if (target.dataset.aiServiceId && target.dataset.aiStageId && target.dataset.aiField) {
      const value = target.type === "checkbox" ? target.checked : target.value;
      if (!updateAIServiceField(target.dataset.aiServiceId, target.dataset.aiStageId, target.dataset.aiField, value)) {
        renderFreelance();
        return;
      }
      if (["INPUT", "TEXTAREA"].includes(target.tagName) && target.type !== "checkbox") {
        const service = freelanceCatalog.aiServices.find((entry) => entry.id === target.dataset.aiServiceId);
        const evidenceStatus = target.closest(".ai-stage").querySelector(".ai-stage-footer .muted");
        evidenceStatus.textContent = aiStageEvidenceComplete(service, target.dataset.aiStageId)
          ? "Evidence fields complete."
          : "Evidence fields still required before completion.";
        return;
      }
      renderFreelance();
    }
  });
  const engineeringServices = $("#engineering-services");
  engineeringServices.addEventListener("input", (event) => {
    const target = event.target;
    if (target.dataset.engServiceId) updateEngineeringService(target.dataset.engServiceId, target.value);
  });
  const engineeringProfile = $("#engineering-profile");
  engineeringProfile.addEventListener("input", (event) => {
    const target = event.target;
    if (target.dataset.engProfileField) updateEngineeringProfile(target.dataset.engProfileField, target.value);
  });
  engineeringProfile.addEventListener("click", (event) => {
    if (!event.target.closest("[data-copy-engineering-profile]")) return;
    const profile = aiFreelanceState().engineering.profile;
    const headline = profile.headline || "Senior MATLAB / Simulink / Model-Based Design Engineer | Automation, Testing & Tooling";
    const overview = profile.overview || "I help engineering teams improve model-based development, simulation, verification and reporting workflows. My offer is scoped to the agreed MATLAB, Simulink, Stateflow, code-generation, MIL/SIL, test-automation or engineering-tool deliverables. I confirm requirements, inputs, acceptance checks and data/IP boundaries before work starts. Portfolio examples are shared only when public or explicitly approved.";
    copyText([headline, overview, profile.keywords || "MATLAB; Simulink; Stateflow; model-based design; code generation; MIL/SIL; test automation; engineering tools"].join("\n\n"), "Engineering profile draft copied. Verify every claim before publishing.");
  });
  $("#drive-save").addEventListener("click", () => saveToDrive(true));
  $("#drive-quick-save").addEventListener("click", () => saveToDrive(true));
  $("#drive-load").addEventListener("click", loadFromDrive);
  $("#drive-signout").addEventListener("click", signOutDrive);
  $("#drive-autosave").addEventListener("change", (event) => {
    driveState.autosave = event.target.checked;
    persistDriveState();
  });
  $("#drive-client-id").addEventListener("change", (event) => {
    driveState.clientId = event.target.value.trim();
    persistDriveState();
    renderDriveStatus();
    if (driveClientId()) loadGoogleIdentity().catch(() => {});
  });
  $("#export-backup").addEventListener("click", exportBackup);
  $("#export-csv").addEventListener("click", exportCsv);
  $("#import-backup").addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try { await importBackupFile(file); }
    catch (error) { showMessage(`Backup restore failed: ${error.message}`, true); }
    event.target.value = "";
  });
  $("#import-csv").addEventListener("change", async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    try { await importCsvFile(file); }
    catch (error) { showMessage(`CSV import failed: ${error.message}`, true); }
    event.target.value = "";
  });
  $("#clear-progress").addEventListener("click", () => {
    if (!window.confirm("Clear all topic progress, three-perspective progress, ADRs, projects, interview question sources, engineering freelance evidence, AI service readiness, broad freelance stages and gates saved in this browser? Download a backup first if you might need it.")) return;
    appState = { items: {}, gates: {}, stages: {}, ...careerStateFrom({}), preferences: normalizePreferences({ reminders: appState.preferences.reminders }) };
    writeSavedState();
    renderAll();
    showMessage("Progress cleared from this browser.");
  });
  $("#prompt-role").addEventListener("change", refreshPrompt);
  $("#close-prompt").addEventListener("click", () => $("#prompt-dialog").close());
  $("#copy-prompt").addEventListener("click", copyPrompt);
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    installPrompt = event;
    $("#install-button").hidden = false;
  });
  $("#install-button").addEventListener("click", async () => {
    if (!installPrompt) return;
    installPrompt.prompt();
    await installPrompt.userChoice;
    installPrompt = null;
    $("#install-button").hidden = true;
  });
}

function renderAll() {
  updateDashboard();
  renderTopics();
  renderFreelance();
  if (currentView === "career") renderCareer();
}

async function loadPerspectives() {
  try {
    const response = await fetch("./perspectives.json");
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    initPerspectives(await response.json());
  } catch (error) {
    initPerspectives(null);
    showMessage(`Three-Perspective Learning data could not be loaded (${error.message}). Existing features still work.`, true);
  }
}

async function startApp() {
  try {
    const perspectivesLoaded = Promise.all([loadPerspectives(), loadQuestionBank(), loadProjectLadder()]);
    const [response, freelanceResponse] = await Promise.all([
      fetch("./roadmap.json"),
      fetch("./freelance-services.json")
    ]);
    if (!response.ok) throw new Error(`Could not load roadmap data (HTTP ${response.status}).`);
    if (!freelanceResponse.ok) throw new Error(`Could not load AI freelance service data (HTTP ${freelanceResponse.status}).`);
    roadmap = await response.json();
    freelanceCatalog = await freelanceResponse.json();
    if (!freelanceCatalog || !Array.isArray(freelanceCatalog.engineeringServices)
      || !Array.isArray(freelanceCatalog.aiServices) || !Array.isArray(freelanceCatalog.platforms)) {
      throw new Error("AI freelance service data is not in a supported format.");
    }
    buildItems();
    await perspectivesLoaded;
    readSavedState();
    bindEvents();
    renderAll();
    initDriveSync();
    $("#save-indicator").textContent = "Saved only on this device";
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./service-worker.js")
        .then(() => navigator.serviceWorker.ready)
        .catch((error) => {
          $("#offline-status").textContent = `Offline setup failed: ${error.message}`;
        });
    }
  } catch (error) {
    $("#save-indicator").textContent = "Roadmap unavailable";
    showMessage(`The app could not start: ${error.message}`, true);
  }
}

startApp();
