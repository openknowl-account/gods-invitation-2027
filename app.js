(() => {
  const cfg = window.INVITATION_CONFIG || { appsScriptUrl: "", departmentGroups: {} };
  const $ = (id) => document.getElementById(id);
  const screens = ["welcome", "gods-letter", "profile", "letter", "review", "complete"];
  const stepLabels = { welcome: "WELCOME", "gods-letter": "01 / INVITATION", profile: "01 / PROFILE", letter: "02 / LETTER", review: "03 / REVIEW", complete: "SENT" };
  const data = { name: "", cohort: "", department: "", group: "", smallGroup: "", letter: "" };
  let current = "welcome";

  function show(name) {
    current = name;
    document.body.dataset.screen = name;
    screens.forEach((s) => $("screen-" + s).classList.toggle("active", s === name));
    const pct = ({ welcome: 0, "gods-letter": 20, profile: 40, letter: 68, review: 88, complete: 100 })[name];
    $("progressFill").style.width = pct + "%";
    $("progressText").textContent = stepLabels[name];
    window.scrollTo(0, 0);
  }

  function fillDepartments() {
    // 그룹·순은 국을 선택하기 전에는 숨겨 두어 잘못된 필수 입력 상태를 방지합니다.
    $("group").closest(".field").hidden = true;
    $("smallGroup").closest(".field").hidden = true;
    const select = $("department");
    Object.keys(cfg.departmentGroups || {}).forEach((dept) => {
      const opt = document.createElement("option"); opt.value = dept; opt.textContent = dept; select.appendChild(opt);
    });
    if (!Object.keys(cfg.departmentGroups || {}).length) {
      const opt = document.createElement("option"); opt.value = "__pending__"; opt.textContent = "소속 목록 설정 대기 중"; select.appendChild(opt);
    }
  }
  fillDepartments();

  // 일정표: config.js의 INVITATION_SCHEDULE로 PC용 주간표와 모바일용 날짜별 목록을 함께 만듭니다.
  function renderSchedule() {
    const el = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
    (window.INVITATION_SCHEDULE || []).forEach((week) => {
      const box = el("section", "week"), h = el("h3", "", week.title);
      h.appendChild(el("span", "", week.subtitle)); box.appendChild(h);
      const grid = el("div", "grid"), days = el("div", "days"), list = el("ol", "agenda");
      week.days.forEach((d) => days.appendChild(el("span", "", d)));
      grid.appendChild(days);
      week.items.forEach(([row, from, to, tone, text]) => {
        const p = el("div", "pill " + tone, text);
        p.style.gridRow = row + 1; p.style.gridColumn = from + " / " + (to + 1); grid.appendChild(p);
      });
      week.days.forEach((d, i) => {
        const li = el("li"), [date, name] = d.split(" "), t = el("time", "", date), pills = el("div");
        t.appendChild(el("small", "", name));
        week.items.filter(([, from, to]) => i + 1 >= from && i + 1 <= to).forEach(([, , , tone, text]) => pills.appendChild(el("span", "pill " + tone, text)));
        li.append(t, pills); list.appendChild(li);
      });
      box.append(grid, list); $("schedule").appendChild(box);
    });
  }
  renderSchedule();

  $("department").addEventListener("change", (e) => {
    const dept = e.target.value;
    const group = $("group"), small = $("smallGroup");
    group.innerHTML = '<option value="">그룹을 선택해 주세요</option>';
    small.innerHTML = '<option value="">그룹을 먼저 선택해 주세요</option>';
    small.disabled = true;
    const groups = cfg.departmentGroups?.[dept] || {};
    const hasGroups = Object.keys(groups).length > 0;
    const groupField = group.closest(".field");
    const smallField = small.closest(".field");
    groupField.hidden = !hasGroups;
    smallField.hidden = !hasGroups;
    group.required = hasGroups;
    small.required = hasGroups;
    Object.keys(groups).forEach((g) => { const o = document.createElement("option"); o.value = g; o.textContent = g; group.appendChild(o); });
    group.disabled = !hasGroups;
    small.disabled = true;
  });
  $("group").addEventListener("change", (e) => {
    const dept = $("department").value, g = e.target.value, small = $("smallGroup");
    small.innerHTML = '<option value="">순을 선택해 주세요</option>';
    (cfg.departmentGroups?.[dept]?.[g] || []).forEach((s) => { const o = document.createElement("option"); o.value = s; o.textContent = s; small.appendChild(o); });
    small.disabled = !(cfg.departmentGroups?.[dept]?.[g] || []).length;
  });

  $("continueFromEnvelope")?.addEventListener("click", () => {
    const cover = $("envelopeScene");
    cover?.classList.add("is-opening");
    const button = $("continueFromEnvelope");
    button.disabled = true;
    button.textContent = "초청장을 여는 중...";
    window.setTimeout(() => {
      show("gods-letter");
      cover?.classList.remove("is-opening");
      button.disabled = false;
      button.innerHTML = '초청장 열어보기 <span>→</span>';
    }, window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 1800);
  });
  $("continueFromGodLetter")?.addEventListener("click", () => show("profile"));
  document.querySelectorAll("[data-back]").forEach((b) => b.addEventListener("click", () => show(b.dataset.back)));

  $("profileForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (!$("profileForm").reportValidity()) return;
    if (!Object.keys(cfg.departmentGroups || {}).length) {
      alert("실제 국·그룹·순 목록이 아직 설정되지 않았습니다. 운영자에게 목록 설정을 요청해 주세요."); return;
    }
    data.name = $("name").value.trim();
    data.cohort = $("cohort").value.trim();
    data.department = $("department").value;
    data.group = $("group").value;
    data.smallGroup = $("smallGroup").value;
    $("senderName").textContent = data.name;
    show("letter");
  });

  $("faithLetter").addEventListener("input", (e) => {
    data.letter = e.target.value;
    $("charCount").textContent = data.letter.length.toLocaleString("ko-KR") + " / 3,000";
  });

  $("reviewButton").addEventListener("click", () => {
    data.letter = $("faithLetter").value.trim();
    if (!data.letter) { alert("하나님께 드리는 답장을 작성해 주세요."); $("faithLetter").focus(); return; }
    $("reviewBody").textContent = "사랑하는 하나님,\n\n" + data.letter;
    $("reviewSender").textContent = data.name;
    $("submitError").textContent = "";
    show("review");
  });

  $("sendButton").addEventListener("click", async () => {
    const endpoint = cfg.appsScriptUrl;
    if (!endpoint || endpoint.includes("PASTE_GOOGLE")) {
      $("submitError").textContent = "아직 Google Sheets 연결이 완료되지 않았습니다. 운영자 설정 후 제출할 수 있습니다.";
      return;
    }
    const button = $("sendButton");
    button.disabled = true; button.textContent = "답장을 보내는 중...";
    const payload = { submittedAt: new Date().toISOString(), name: data.name, cohort: data.cohort, department: data.department, group: data.group, smallGroup: data.smallGroup, faithLetter: data.letter };
    try {
      // Apps Script 웹 앱은 배포 설정에 따라 CORS 응답을 읽지 못할 수 있어 no-cors로 전송합니다.
      // 이 경우 브라우저에서 서버 저장 성공 여부를 확인할 수 없으므로 운영자 테스트 제출이 필요합니다.
      await fetch(endpoint, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(payload) });
      show("complete");
    } catch (err) {
      $("submitError").textContent = "전송에 실패했습니다. 인터넷 연결을 확인한 뒤 다시 시도해 주세요.";
    } finally {
      button.disabled = false; button.innerHTML = '하나님께 답장 보내기 <span>✉</span>';
    }
  });
})();
