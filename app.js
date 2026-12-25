const STORAGE_KEY = "ai-career-progress-v1";
const STATUS_ORDER = ["Not Started", "Attended", "In Progress", "Practised", "Implemented", "Reviewed", "On Hold"];
const DEPTH_ORDER = ["L0", "L1", "L2", "L3", "L4"];
const STAGE_STATUS = ["Not Started", "Planning", "Active", "Completed"];
const STAGE_GATES = {
  F0: [],
  F1: ["G1"],
  F2: ["G2", "G3"],
  F3: ["G4"],
  F4: ["G5"],
  F5: ["G6"]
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

const DASHBOARD_URL = "https://buildwithspm.github.io/ai-career-progress-dashboard/";
const ROLE_KEYS = ["arch", "pm", "freelance"];
const DEFAULT_REMINDERS = { roles: ["arch", "pm", "freelance"], days: [1, 2, 3, 4, 5], time: "19:00", minutes: 60, weeks: 4, notify: false, lastNotice: "" };

let roadmap;
let items = [];
let itemById = new Map();
let pathByTopic = new Map();
let simulatedPractised = null;
let appState = { items: {}, gates: {}, stages: {}, preferences: normalizePreferences() };
let currentView = "dashboard";
let installPrompt;
let topicPageSize = 24;
let topicLimit = topicPageSize;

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

function eligibilityFor(item) {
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
  return {
    unlocked: missing.length === 0,
    missing,
    text: missing.length
      ? `Cover ${missing.map((id) => `${id} ${itemById.get(id) ? itemById.get(id).name : ""}`).join("; ")} first. ${thresholdText}`
      : "Prerequisites met. This role item is ready to start."
  };
}

function buildItems() {
  const scaler = roadmap.scaler_topics.map((topic) => ({ ...topic, kind: "scaler" }));
  const additional = roadmap.additional_topics.map((topic) => ({ ...topic, kind: "additional" }));
  const crossCutting = roadmap.cross_cutting.map((topic) => ({ ...topic, kind: "cross" }));
  const projects = roadmap.projects.map((topic) => ({ ...topic, kind: "project" }));
  items = [...scaler, ...additional, ...crossCutting, ...projects];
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
      preferences: normalizePreferences(saved.preferences),
      updatedAt: typeof saved.updatedAt === "string" ? saved.updatedAt : ""
    };
    updateSaveIndicator("Saved on this device");
  } catch (error) {
    appState = { items: {}, gates: {}, stages: {}, preferences: normalizePreferences(), updatedAt: "" };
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
  return DEPTH_ORDER.map((depth) => `<option value="${depth}" ${depth === selected ? "selected" : ""}>${depth}</option>`).join("");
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

function nextFocusItem(role) {
  const coreTopics = coreScalerTopics();
  const nextScaler = coreTopics.find((topic) => !isAtLeastPractised(topic.id));
  const nextScalerIndex = nextScaler ? coreTopics.findIndex((topic) => topic.id === nextScaler.id) : Number.POSITIVE_INFINITY;
  const nextAddon = roadmap.additional_topics
    .map((topic) => itemById.get(topic.id))
    .filter((item) => item && roleRelevant(item, role) && !isAtLeastPractised(item.id) && eligibilityFor(item).unlocked)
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

function nextFreelanceStage() {
  return roadmap.freelance_stages.find((entry) => stageStatus(entry.id) !== "Completed") || null;
}

function renderFocusSummary() {
  const stage = nextFreelanceStage();
  $("#focus-list").innerHTML = ROLE_KEYS.map((role) => {
    const item = nextFocusItem(role);
    const extra = role === "freelance" && stage ? `<small>Freelance stage: ${escapeHtml(stage.id)} ${escapeHtml(stage.name)}</small>` : "";
    return `<li><strong>${escapeHtml(displayRole(role))}</strong><span>${item ? `${escapeHtml(item.id)} - ${escapeHtml(item.name)}` : "Core path complete"}</span>${extra}</li>`;
  }).join("");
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

let activePromptContext = { itemId: "", stageId: "" };

function refreshPrompt() {
  if (activePromptContext.stageId) {
    const stage = roadmap.freelance_stages.find((entry) => entry.id === activePromptContext.stageId);
    $("#generated-prompt").value = promptForStage(stage, $("#prompt-role").value);
    $("#prompt-title").textContent = `Prompt for ${stage.id} - ${stage.name}`;
  } else {
    const item = itemById.get(activePromptContext.itemId);
    $("#generated-prompt").value = promptForItem(item, $("#prompt-role").value);
    $("#prompt-title").textContent = `Prompt for ${item.id} - ${item.name}`;
  }
  $("#prompt-status").textContent = "Generated in this browser. Review it before sharing it with a GPT service.";
}

function openPrompt(itemId, stageId) {
  activePromptContext = { itemId: itemId || "", stageId: stageId || "" };
  $("#prompt-role").value = stageId ? "freelance" : $("#path-select").value;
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
    const haystack = `${item.id} ${item.name} ${topicKindLabel(item)} ${topicDescription(item)}`.toLowerCase();
    return !query || haystack.includes(query);
  });
  $("#visible-count").textContent = visible.length > topicLimit ? `${topicLimit} of ${visible.length}` : String(visible.length);
  $("#topic-list").innerHTML = visible.slice(0, topicLimit).map(renderTopicCard).join("");
  $("#load-more").hidden = visible.length <= topicLimit;
  $("#empty-state").hidden = visible.length !== 0;
}

function stageStatus(id) {
  return (appState.stages[id] && appState.stages[id].status) || "Not Started";
}

function stageIsReady(stage) {
  return (STAGE_GATES[stage.id] || []).every((gate) => Boolean(appState.gates[gate]));
}

function renderFreelance() {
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

function setItemField(id, field, value) {
  if (!itemById.has(id)) return;
  const current = progressFor(id);
  current[field] = value;
  appState.items[id] = current;
  writeSavedState();
  updateDashboard();
  if (field === "Status") notifyFocus(false);
}

function reminderRoles() {
  return appState.preferences.reminders.roles;
}

function focusSignature() {
  return reminderRoles().map((role) => {
    const item = nextFocusItem(role);
    return item ? item.id : "done";
  }).join("|");
}

function focusNotificationBody() {
  const groups = [];
  reminderRoles().forEach((role) => {
    const item = nextFocusItem(role);
    const key = item ? item.id : "done";
    const group = groups.find((entry) => entry.key === key);
    if (group) group.roles.push(role);
    else groups.push({ key, item, roles: [role] });
  });
  const lines = groups.map(({ item, roles }) => `${roles.map(displayRole).join(" + ")}: ${item ? `${item.id} ${item.name}` : "core path complete"}`);
  const project = nextProjectFor(reminderRoles().find((role) => role !== "freelance") || "arch");
  if (project) lines.push(`Project: ${project.id} ${project.name}`);
  return lines.join("\n");
}

function notificationSupportText() {
  if (!("Notification" in window)) {
    return "Notifications are not available here. On iPhone (iOS 16.4+), open the app from its Home Screen icon, not from Safari or the GitHub app.";
  }
  if (Notification.permission === "denied") return "Notifications are blocked. Allow them in iPhone Settings > Notifications > AI Career Progress.";
  if (Notification.permission === "granted" && appState.preferences.reminders.notify) return "On: you get today's focus when you open the app and an update when your next topic changes.";
  return "Off. Tap Enable to get your next-focus notification when you open the app.";
}

async function showFocusNotification(title) {
  const options = { body: focusNotificationBody(), tag: "next-focus", icon: "./icon.svg", data: { url: DASHBOARD_URL } };
  if ("serviceWorker" in navigator) {
    const registration = await navigator.serviceWorker.getRegistration();
    if (registration) {
      await registration.showNotification(title, options);
      return;
    }
  }
  new Notification(title, options);
}

async function notifyFocus(force) {
  const reminders = appState.preferences.reminders;
  if (!reminders.notify || !("Notification" in window) || Notification.permission !== "granted") return;
  const today = icsDate(new Date()).slice(0, 8);
  const signature = focusSignature();
  const [lastDay, lastSignature] = reminders.lastNotice.split("#");
  if (!force && lastDay === today && lastSignature === signature) return;
  const title = !force && lastDay === today ? "Next focus updated" : "Today's AI career focus";
  try {
    await showFocusNotification(title);
    reminders.lastNotice = `${today}#${signature}`;
    writeSavedState();
  } catch (error) {
    showMessage(`Could not show a notification: ${error.message}`, true);
  }
}

async function enableNotifications() {
  if (!("Notification" in window)) {
    renderReminderSettings();
    showMessage(notificationSupportText(), true);
    return;
  }
  const permission = await Notification.requestPermission();
  appState.preferences.reminders.notify = permission === "granted";
  writeSavedState();
  renderReminderSettings();
  if (permission === "granted") {
    await notifyFocus(true);
    showMessage("Notifications are on. A test notification with your next focus was sent.");
  } else {
    showMessage(notificationSupportText(), true);
  }
}

function disableNotifications() {
  appState.preferences.reminders.notify = false;
  writeSavedState();
  renderReminderSettings();
  showMessage("App notifications turned off. Calendar reminders you already added are not changed.");
}

function renderReminderSettings() {
  const reminders = appState.preferences.reminders;
  $$("[data-reminder-role]").forEach((input) => { input.checked = reminders.roles.includes(input.value); });
  $$("[data-reminder-day]").forEach((input) => { input.checked = reminders.days.includes(Number(input.value)); });
  $("#reminder-time").value = reminders.time;
  $("#reminder-minutes").value = String(reminders.minutes);
  $("#reminder-weeks").value = String(reminders.weeks);
  $("#notification-status").textContent = notificationSupportText();
  const on = reminders.notify && "Notification" in window && Notification.permission === "granted";
  $("#enable-notifications").hidden = on;
  $("#disable-notifications").hidden = !on;
}

function readReminderForm() {
  const roles = $$("[data-reminder-role]").filter((input) => input.checked).map((input) => input.value);
  const days = $$("[data-reminder-day]").filter((input) => input.checked).map((input) => Number(input.value));
  appState.preferences = normalizePreferences({
    ...appState.preferences,
    reminders: {
      ...appState.preferences.reminders,
      roles: roles.length ? roles : appState.preferences.reminders.roles,
      days: days.length ? days : appState.preferences.reminders.days,
      time: $("#reminder-time").value,
      minutes: $("#reminder-minutes").value,
      weeks: $("#reminder-weeks").value
    }
  });
  writeSavedState();
  renderReminderSettings();
  updateDashboard();
}

function icsText(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

function icsFold(line) {
  const parts = [];
  let rest = line;
  while (rest.length > 72) {
    parts.push(rest.slice(0, 72));
    rest = ` ${rest.slice(72)}`;
  }
  parts.push(rest);
  return parts.join("\r\n");
}

function icsDate(date) {
  const pad = (number) => String(number).padStart(2, "0");
  return `${date.getFullYear()}${pad(date.getMonth() + 1)}${pad(date.getDate())}T${pad(date.getHours())}${pad(date.getMinutes())}00`;
}

function reminderSessions(now) {
  const reminders = appState.preferences.reminders;
  const [hour, minute] = reminders.time.split(":").map(Number);
  const sessions = [];
  for (let offset = 0; offset < reminders.weeks * 7; offset += 1) {
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() + offset, hour, minute);
    if (start > now && reminders.days.includes(start.getDay())) sessions.push(start);
  }
  return sessions;
}

function buildStudyCalendar() {
  const now = new Date();
  const reminders = appState.preferences.reminders;
  const sessions = reminderSessions(now);
  if (!sessions.length) throw new Error("Choose at least one study day.");
  const plan = upcomingSessions(reminders.roles, sessions.length);
  const stage = nextFreelanceStage();
  const stamp = `${now.toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//BuildwithSPM//AI Career Progress//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:AI Career Study Plan"
  ];
  sessions.forEach((start, index) => {
    const end = new Date(start.getTime() + reminders.minutes * 60000);
    const focus = plan[index] || reminders.roles.map((role) => [role, null]);
    const groups = [];
    focus.forEach(([role, item]) => {
      const key = item ? item.id : "done";
      const group = groups.find((entry) => entry.key === key);
      if (group) group.roles.push(role);
      else groups.push({ key, item, roles: [role] });
    });
    const topics = groups.filter((group) => group.item);
    const summary = topics.length
      ? `Study ${topics.map((group) => `${group.item.id} ${group.item.name}`).join(" + ")}`
      : "AI career study: role extras and projects";
    const details = groups.map(({ item, roles }) => {
      const who = roles.map(displayRole).join(", ");
      if (!item) return `${who}: core path complete - review role extras and projects.`;
      const why = item.kind === "additional" ? item.what : item.practice;
      return `${who}: ${item.id} ${item.name} (${item.kind === "additional" ? "role skill" : "Scaler topic"})${why ? `\n  Practice: ${why}` : ""}`;
    });
    if (reminders.roles.includes("freelance") && stage) details.push(`Freelance stage: ${stage.id} ${stage.name}`);
    const project = nextProjectFor(reminders.roles.find((role) => role !== "freelance") || "arch");
    if (project) details.push(`Enterprise project reminder: ${project.id} ${project.name} (start after ${project.start_after})`);
    details.push("", `After the session, update your status in the dashboard: ${DASHBOARD_URL}`, `Plan generated ${now.toLocaleDateString()} assuming each topic is practised in its session. Re-create this plan if you fall behind or move ahead.`);
    lines.push(
      "BEGIN:VEVENT",
      `UID:${icsDate(start)}-${reminders.roles.join("-")}@ai-career-progress-dashboard`,
      `DTSTAMP:${stamp}`,
      `DTSTART:${icsDate(start)}`,
      `DTEND:${icsDate(end)}`,
      icsFold(`SUMMARY:${icsText(summary)}`),
      icsFold(`DESCRIPTION:${icsText(details.join("\n"))}`),
      `URL:${DASHBOARD_URL}`,
      "BEGIN:VALARM",
      "ACTION:DISPLAY",
      icsFold(`DESCRIPTION:${icsText(summary)}`),
      "TRIGGER:-PT10M",
      "END:VALARM",
      "END:VEVENT"
    );
  });
  lines.push("END:VCALENDAR");
  return { text: `${lines.join("\r\n")}\r\n`, count: sessions.length };
}

async function exportStudyCalendar(share) {
  try {
    const calendar = buildStudyCalendar();
    const filename = "AI_Career_Study_Plan.ics";
    if (share) {
      const file = new File([calendar.text], filename, { type: "text/calendar" });
      if (!navigator.canShare || !navigator.canShare({ files: [file] })) throw new Error("File sharing is not supported in this browser. Use Add to Calendar instead.");
      await navigator.share({ files: [file], title: "AI Career Study Plan" });
    } else {
      saveDownload(filename, calendar.text, "text/calendar;charset=utf-8");
    }
    showMessage(`Created ${calendar.count} study reminders with your next topics. On iPhone, tap Add All to put them in Calendar.`);
  } catch (error) {
    if (error.name !== "AbortError") showMessage(`Could not create calendar reminders: ${error.message}`, true);
  }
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
    version: 1,
    createdAt: new Date().toISOString(),
    updatedAt: appState.updatedAt || new Date().toISOString(),
    items: appState.items,
    gates: appState.gates,
    stages: appState.stages,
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
      const hasLocal = Object.keys(appState.items).length > 0;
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
    const hasLocal = Object.keys(appState.items).length > 0;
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

function bindEvents() {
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
      window.setTimeout(() => {
        const card = $(`#item-${id}`);
        if (card) card.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    } else {
      switchView("freelance");
    }
  });
  $("#topic-list").addEventListener("change", (event) => {
    const target = event.target;
    if (target.dataset.itemId && target.dataset.field) {
      setItemField(target.dataset.itemId, target.dataset.field, target.value);
      if (target.dataset.field === "Status") renderTopics();
    }
  });
  $("#topic-list").addEventListener("click", (event) => {
    const button = event.target.closest("[data-prompt-item-id]");
    if (button) openPrompt(button.dataset.promptItemId, "");
  });
  $("#topic-list").addEventListener("input", (event) => {
    const target = event.target;
    if (target.dataset.itemId && target.dataset.field && ["Remarks", "Implementation evidence"].includes(target.dataset.field)) {
      setItemField(target.dataset.itemId, target.dataset.field, target.value);
    }
  });
  $("#freelance-stages").addEventListener("change", (event) => {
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
    if (!window.confirm("Clear all topic progress, freelance stages and readiness gates saved in this browser? Download a backup first if you might need it.")) return;
    appState = { items: {}, gates: {}, stages: {}, preferences: normalizePreferences({ reminders: appState.preferences.reminders }) };
    writeSavedState();
    renderAll();
    showMessage("Progress cleared from this browser.");
  });
  $("#prompt-role").addEventListener("change", refreshPrompt);
  $("#reminder-form").addEventListener("change", readReminderForm);
  $("#enable-notifications").addEventListener("click", enableNotifications);
  $("#disable-notifications").addEventListener("click", disableNotifications);
  $("#test-notification").addEventListener("click", async () => {
    if (!appState.preferences.reminders.notify || !("Notification" in window) || Notification.permission !== "granted") {
      showMessage("Turn on notifications first. On iPhone, open the app from its Home Screen icon.", true);
      return;
    }
    await notifyFocus(true);
  });
  $("#calendar-download").addEventListener("click", () => exportStudyCalendar(false));
  $("#calendar-share").addEventListener("click", () => exportStudyCalendar(true));
  $("#open-reminders").addEventListener("click", () => {
    switchView("backup");
    window.setTimeout(() => $("#reminders-panel").scrollIntoView({ behavior: "smooth", block: "start" }), 50);
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") notifyFocus(false);
  });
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
  renderReminderSettings();
}

async function startApp() {
  try {
    const response = await fetch("./roadmap.json");
    if (!response.ok) throw new Error(`Could not load roadmap data (HTTP ${response.status}).`);
    roadmap = await response.json();
    buildItems();
    readSavedState();
    bindEvents();
    renderAll();
    initDriveSync();
    $("#save-indicator").textContent = "Saved only on this device";
    if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
      navigator.serviceWorker.register("./service-worker.js")
        .then(() => navigator.serviceWorker.ready)
        .then(() => notifyFocus(false))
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
