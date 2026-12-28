// Pure evidence and source-validation helpers. Loaded before app.js in the browser
// and required directly by the Node unit tests in tests/.
(function (root) {
  const SOURCE_KINDS = [
    { value: "official", label: "Official company page (I checked the question on the page)", cls: "A" },
    { value: "third-party", label: "Third-party guide or aggregator", cls: "B" },
    { value: "candidate", label: "Candidate-reported experience", cls: "B" },
    { value: "own", label: "My own practice question", cls: "C" }
  ];
  const SOURCE_ROLES = [
    { value: "asa", label: "AI Solution Architect" },
    { value: "apm", label: "AI Product Manager" },
    { value: "aie", label: "AI Engineer" }
  ];
  const CLASS_LABEL = {
    A: "Class A: verified public question (you checked it on the official page)",
    B: "Class B: reported experience (not verified by the app)",
    C: "Class C: original practice question"
  };
  const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
  const QUESTION_MAX = 1000;

  // Interview attempts. Methods that can show L2 or L3 are the assessed methods; self-check and multiple choice never count.
  const ATTEMPT_METHODS = ["Written explanation", "Practical exercise", "Scenario / design review", "Mock interview"];
  const L3_METHODS = ["Practical exercise", "Scenario / design review", "Mock interview"];
  const SCORED_BY = ["tutor", "human", "self"];
  const EXCERPT_MIN = 200;

  function sourceClassFor(kind) {
    const entry = SOURCE_KINDS.find((item) => item.value === kind);
    return entry ? entry.cls : "";
  }

  // Accepts only absolute http(s) addresses. Returns the normalised href, or "" when unsafe or invalid.
  function safeUrl(value) {
    const text = String(value == null ? "" : value).trim();
    if (!text) return "";
    try {
      const url = new URL(text);
      return (url.protocol === "https:" || url.protocol === "http:") && url.hostname ? url.href : "";
    } catch (error) {
      return "";
    }
  }

  // Checks one question source. `today` is an ISO date string (YYYY-MM-DD) used to reject future access dates.
  function validateSource(entry, today) {
    const source = entry || {};
    const errors = [];
    const question = String(source.question || "").trim();
    const company = String(source.company || "").trim();
    const url = String(source.url || "").trim();
    const kind = SOURCE_KINDS.find((item) => item.value === source.kind);

    if (!question) errors.push("Question text is required.");
    if (question.length > QUESTION_MAX) errors.push(`Question text must be ${QUESTION_MAX} characters or fewer.`);
    if (!SOURCE_ROLES.some((role) => role.value === source.role)) errors.push("Choose the role this question targets.");
    if (!kind) errors.push("Choose a source type.");

    if (kind && kind.value === "own") {
      if (company) errors.push("A question you wrote cannot name a company. Choose the source type where you found it.");
      if (url && !safeUrl(url)) errors.push("The optional link must start with https:// or http://.");
    } else if (kind) {
      if (!company) errors.push("Company is required for a company-sourced question.");
      if (!url) errors.push("Source URL is required.");
      else if (!safeUrl(url)) errors.push("Source URL must start with https:// or http:// and be a complete address.");
      if (!DATE_PATTERN.test(String(source.accessedOn || ""))) errors.push("Enter the date you accessed the page (YYYY-MM-DD).");
      else if (today && String(source.accessedOn) > today) errors.push("The access date cannot be in the future.");
      if (kind.value === "official" && source.checkedOnPage !== true) {
        errors.push("Tick \"I checked this question on the official page\" to use the official-page class.");
      }
    }

    return { ok: errors.length === 0, errors, sourceClass: kind ? kind.cls : "" };
  }

  // Checks one interview attempt before it is stored. Attempts are never edited; a retry is a new attempt.
  // Self-scored attempts are kept as practice history but do not count toward interview readiness.
  function validateAttempt(attempt, today) {
    const a = attempt || {};
    const errors = [];
    if (!String(a.questionId || "").trim()) errors.push("The attempt is not linked to a question.");
    if (!String(a.competency || "").trim()) errors.push("Choose the competency this answer is assessed against.");
    if (!ATTEMPT_METHODS.includes(a.method)) errors.push("Choose how the answer was assessed (written, exercise, scenario review or mock interview).");
    if (!Number.isInteger(a.score) || a.score < 0 || a.score > 5) errors.push("Score must be a whole number from 0 to 5.");
    if (!DATE_PATTERN.test(String(a.date || ""))) errors.push("The attempt date is missing or invalid.");
    else if (today && String(a.date) > today) errors.push("The attempt date cannot be in the future.");
    if (!SCORED_BY.includes(a.scoredBy)) errors.push("Choose who scored the answer.");
    if (a.scoredBy === "tutor" && String(a.excerpt || "").trim().length < EXCERPT_MIN) {
      errors.push(`A tutor score needs the tutor's evaluation pasted as an excerpt of at least ${EXCERPT_MIN} characters.`);
    }
    if (a.scoredBy === "human" && !String(a.reviewer || "").trim()) errors.push("A human score needs the reviewer's name.");
    const countsFor = a.scoredBy === "self" ? "practice" : "assessment";
    return { ok: errors.length === 0, errors, countsFor };
  }

  // Level from one assessment: L3 needs score 4+ with an L3 method; L2 needs score 3+; score 1-2 is L1.
  // Self-scored attempts return 0 because they are not assessments.
  function attemptLevel(attempt, today) {
    const check = validateAttempt(attempt, today);
    if (!check.ok || check.countsFor !== "assessment") return 0;
    if (attempt.score >= 4 && L3_METHODS.includes(attempt.method)) return 3;
    if (attempt.score >= 3) return 2;
    return attempt.score >= 1 ? 1 : 0;
  }

  // The latest valid assessment for a competency sets its interview level. Earlier attempts stay in history.
  function latestAssessment(attempts, competencyId, today) {
    const valid = (Array.isArray(attempts) ? attempts : [])
      .filter((entry) => entry && entry.competency === competencyId && validateAttempt(entry, today).countsFor === "assessment" && validateAttempt(entry, today).ok)
      .sort((left, right) => String(left.createdAt || left.date).localeCompare(String(right.createdAt || right.date)));
    const last = valid[valid.length - 1];
    return last ? { level: attemptLevel(last, today), attempt: last } : null;
  }

  // Older interview levels (L1-L3 set by hand on a topic) only count when their basis is an assessed method.
  // Returns 0-3 on the same scale as the interview levels L0-L3.
  function legacyInterviewRank(level, basis) {
    if (level === "L3") return L3_METHODS.includes(basis) ? 3 : 0;
    if (level === "L2") return ATTEMPT_METHODS.includes(basis) ? 2 : 0;
    if (level === "L1") return 1;
    return 0;
  }

  // Checks one question from interview-questions.json against the roadmap and perspectives IDs.
  function validateBankQuestion(question, known) {
    const q = question || {};
    const errors = [];
    if (!/^Q-[A-Z]{2,4}-\d{3}$/.test(String(q.id || ""))) errors.push("Question ID must look like Q-ASA-001.");
    if (!SOURCE_ROLES.some((role) => role.value === q.role)) errors.push("Role must be asa, apm or aie.");
    if (!Number.isInteger(q.difficulty) || q.difficulty < 1 || q.difficulty > 4) errors.push("Difficulty must be 1 to 4.");
    if (!String(q.text || "").trim()) errors.push("Question text is missing.");
    if (!Array.isArray(q.criteria) || q.criteria.length < 3) errors.push("Assessor criteria need at least three points.");
    if (!Array.isArray(q.competencies) || !q.competencies.length) errors.push("At least one competency ID is required.");
    (q.competencies || []).forEach((id) => { if (known && known.competencies && !known.competencies.has(id)) errors.push(`Unknown competency ${id}.`); });
    (q.scalerTopics || []).forEach((id) => { if (known && known.topics && !known.topics.has(id)) errors.push(`Unknown Scaler topic ${id}.`); });
    if (q.sourceClass === "B") {
      if (!String(q.company || "").trim()) errors.push("Class B needs the company named in the source.");
      if (!safeUrl(q.sourceUrl)) errors.push("Class B needs a valid source URL.");
      if (!DATE_PATTERN.test(String(q.accessedOn || ""))) errors.push("Class B needs the access date.");
      if (q.sourceKind !== "third-party" && q.sourceKind !== "candidate") errors.push("Class B sourceKind must be third-party or candidate.");
    } else if (q.sourceClass === "C") {
      if (q.company) errors.push("Class C (original) questions cannot name a company.");
    } else {
      errors.push("sourceClass must be A, B or C.");
    }
    return { ok: errors.length === 0, errors };
  }

  const api = {
    SOURCE_KINDS, SOURCE_ROLES, CLASS_LABEL, ATTEMPT_METHODS, L3_METHODS, SCORED_BY, EXCERPT_MIN,
    sourceClassFor, safeUrl, validateSource, validateAttempt, attemptLevel, latestAssessment,
    legacyInterviewRank, validateBankQuestion
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.EvidenceRules = api;
})(typeof window !== "undefined" ? window : globalThis);
