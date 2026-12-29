(() => {
  const cfg = window.INVITATION_CONFIG || { appsScriptUrl: "", departmentGroups: {} };
  const $ = (id) => document.getElementById(id);
  const screens = ["welcome", "gods-letter", "profile", "letter", "review", "complete"];
  const stepLabels = { welcome: "WELCOME", "gods-letter": "01 / INVITATION", profile: "01 / PROFILE", letter: "02 / LETTER", review: "03 / REVIEW", complete: "SENT" };
  const data = { name: "", cohort: "", department: "", group: "", smallGroup: "", letter: "" };
  let current = "welcome";

  function show(name) {
    current = name;
    screens.forEach((s) => $("screen-" + s).classList.toggle("active", s === name));
    const pct = ({ welcome: 0, "gods-letter": 20, profile: 40, letter: 68, review: 88, complete: 100 })[name];
    $("progressFill").style.width = pct + "%";
    $("progressText").textContent = stepLabels[name];
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function fillDepartments() {
    const select = $("department");
    Object.keys(cfg.departmentGroups || {}).forEach((dept) => {
      const opt = document.createElement("option"); opt.value = dept; opt.textContent = dept; select.appendChild(opt);
    });
    if (!Object.keys(cfg.departmentGroups || {}).length) {
      const opt = document.createElement("option"); opt.value = "__pending__"; opt.textContent = "소속 목록 설정 대기 중"; select.appendChild(opt);
    }
  }
  fillDepartments();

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

  const envelopeObject = $("envelopeObject");
  const heroPhoto = document.querySelector("#envelopeScene .hero-photo");
  const stillPhoto = heroPhoto?.getAttribute("src") || "assets/invitation-stilllife.png";
  const openSeal = $("openSeal");
  const continueEnvelope = $("continueFromEnvelope");
  let envelopeOpened = false;
  function openPhysicalEnvelope() {
    if (envelopeOpened) return;
    envelopeOpened = true;
    // Replace the still photograph with a photographic frame-by-frame envelope-opening GIF.
    $("envelopeScene").classList.add("is-opening");
    if (heroPhoto) {
      heroPhoto.src = "assets/envelope-opening-full-letter-upload.gif";
      heroPhoto.alt = "실물 편지봉투의 봉인이 풀리고 덮개가 열리며 편지가 드러나는 장면";
      heroPhoto.onerror = () => { heroPhoto.src = stillPhoto; };
    }
    $("envelopeHint").textContent = "초청장이 모습을 드러냅니다";
    if (openSeal) openSeal.disabled = true;
    continueEnvelope.disabled = true;
    continueEnvelope.innerHTML = '봉투를 여는 중… <span>✦</span>';
    window.setTimeout(() => {
      continueEnvelope.disabled = false;
      continueEnvelope.innerHTML = '하나님의 편지 읽기 <span>→</span>';
      $("envelopeHint").textContent = "초청장이 봉투 밖으로 모두 드러났습니다";
      $("envelopeScene").classList.add("is-fully-revealed");
    }, 5200);
  }
  openSeal?.addEventListener("click", openPhysicalEnvelope);
  $("envelopeScene")?.addEventListener("click", openPhysicalEnvelope);
  continueEnvelope?.addEventListener("click", () => {
    if (!envelopeOpened) { openPhysicalEnvelope(); return; }
    show("gods-letter");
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
