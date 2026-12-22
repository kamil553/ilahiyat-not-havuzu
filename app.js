(() => {
  "use strict";

  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const config = window.ILAHIYAT_CONFIG || {};
  const supabaseUrl = String(config.supabaseUrl || "").replace(/\/$/, "");
  const supabaseKey = String(config.supabaseAnonKey || "");
  const cloudMode = Boolean(supabaseUrl && supabaseKey);
  const DB_NAME = "ilimlik-local-v1";
  const MATERIAL_STORE = "materials";
  const COURSE_STORE_KEY = "ilimlik-courses-2026-2027-guz-v1";
  const PROFILE_KEY = "ilimlik-profile-v1";
  const SESSION_KEY = "ilimlik-cloud-session-v1";
  const THEME_KEY = "ilimlik-theme-v1";
  const MAX_FILE_BYTES = 50 * 1024 * 1024;
  const typeLabels = { note: "Orijinal not", combined: "PDF çıktısı" };
  const typeIcons = { note: "▤", combined: "▣" };
  const demoCourses = [
    ["26G-1-01", "Siyer I", 1, "Normal Öğretim"], ["26G-1-02", "Arapça Dil Bilgisi I", 1, "Normal Öğretim"],
    ["26G-1-03", "Kur’an Okuma ve Tecvid I", 1, "Normal Öğretim"], ["26G-1-04", "İslam İbadet Esasları", 1, "Normal Öğretim"],
    ["26G-1-05", "Arapça Okuma-Anlama I", 1, "Normal Öğretim"], ["26G-1-06", "Hadis Tarihi", 1, "Normal Öğretim"],
    ["26G-1-07", "Pratik Arapça I", 1, "Normal Öğretim"], ["26G-1-08", "Türk Dili I", 1, "Normal Öğretim"],
    ["26G-1-09", "Atatürk İlkeleri ve İnkılap Tarihi I", 1, "Normal Öğretim"], ["26G-1-10", "Tefsir Tarihi", 1, "Normal Öğretim"],
    ["26G-1-11", "İngilizce I", 1, "Normal Öğretim"], ["26G-1-12", "İslam İnanç Esasları", 1, "Normal Öğretim"],
    ["26G-1-13", "Türk Din Musikisi", 1, "Normal Öğretim"],

    ["26G-2-01", "Arapça Okuma-Anlama III", 2, "Normal Öğretim"], ["26G-2-02", "Kur’an Okuma ve Tecvid III", 2, "Normal Öğretim"],
    ["26G-2-03", "Tefsir I", 2, "Normal Öğretim"], ["26G-2-04", "Arapça Dil Bilgisi III", 2, "Normal Öğretim"],
    ["26G-2-05", "Hadis I", 2, "Normal Öğretim"], ["26G-2-06", "Mantık", 2, "Normal Öğretim"],
    ["26G-2-07", "Felsefeye Giriş", 2, "Normal Öğretim"], ["26G-2-08", "İslam Hukuk Usulü", 2, "Normal Öğretim"],
    ["26G-2-09", "Türk İslam Edebiyatı", 2, "Normal Öğretim"], ["26G-2-10", "Din Psikolojisi", 2, "Normal Öğretim"],
    ["26G-2-11", "Arapça Dinleme-Anlama I", 2, "Normal Öğretim"], ["26G-2-12", "İslam Tarihi I", 2, "Normal Öğretim"],

    ["26G-3-01", "İslam Hukuku II", 3, "Normal Öğretim"], ["26G-3-02", "İslam Mezhepleri Tarihi", 3, "Normal Öğretim"],
    ["26G-3-03", "Eğitime Giriş", 3, "Normal Öğretim"], ["26G-3-04", "İslam Felsefesi I", 3, "Normal Öğretim"],
    ["26G-3-05", "Kur’an Okuma ve Tecvid V", 3, "Normal Öğretim"], ["26G-3-06", "Tefsir III", 3, "Normal Öğretim"],
    ["26G-3-07", "Hadis III", 3, "Normal Öğretim"], ["26G-3-08", "Arap Dili Belagati", 3, "Normal Öğretim"],
    ["26G-3-09", "Kelam I", 3, "Normal Öğretim"],

    ["26G-4-01", "Tasavvuf Tarihi", 4, "Normal Öğretim"], ["26G-4-02", "Mesleki Hitabet", 4, "Normal Öğretim"],
    ["26G-4-03", "İslam Ahlak Felsefesi", 4, "Normal Öğretim"], ["26G-4-04", "Dinler Tarihi I", 4, "Normal Öğretim"],
    ["26G-4-05", "Sınıf Yönetimi", 4, "Normal Öğretim"], ["26G-4-06", "Kur’an Okuma ve Tecvid VII", 4, "Normal Öğretim"],
    ["26G-4-07", "Rehberlik ve Özel Eğitim", 4, "Normal Öğretim"], ["26G-4-08", "İslam Medeniyeti Tarihi", 4, "Normal Öğretim"],
    ["26G-4-21", "Tasavvuf Tarihi", 4, "İkinci Öğretim"], ["26G-4-22", "Mesleki Hitabet", 4, "İkinci Öğretim"],
    ["26G-4-23", "İslam Ahlak Felsefesi", 4, "İkinci Öğretim"], ["26G-4-24", "Dinler Tarihi I", 4, "İkinci Öğretim"],
    ["26G-4-25", "Sınıf Yönetimi", 4, "İkinci Öğretim"], ["26G-4-26", "Kur’an Okuma ve Tecvid VII", 4, "İkinci Öğretim"],
    ["26G-4-27", "Rehberlik ve Özel Eğitim", 4, "İkinci Öğretim"], ["26G-4-28", "İslam Medeniyeti Tarihi", 4, "İkinci Öğretim"]
  ].map(([code, title, year, teachingType]) => ({ id: `course-${code.toLowerCase()}`, course_code: code, title, year, academic_year: "2026–2027", semester: "Güz", teaching_type: teachingType }));

  const state = { courses: [], materials: [], selectedCourse: null, selectedYear: "all", typeFilter: "all", search: "", view: "home", selectedIds: new Set(), db: null, session: readSession(), profile: readProfile() };

  function readSession() { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || "null"); } catch { return null; } }
  function readProfile() { try { return JSON.parse(localStorage.getItem(PROFILE_KEY) || "null") || { name: "Öğrenci" }; } catch { return { name: "Öğrenci" }; } }
  function saveSession(session) { state.session = session; if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session)); else localStorage.removeItem(SESSION_KEY); }
  function saveProfile(profile) { state.profile = profile; localStorage.setItem(PROFILE_KEY, JSON.stringify(profile)); }
  function readTheme() { try { return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"; } catch { return "light"; } }
  function applyTheme(theme) {
    const dark = theme === "dark";
    document.documentElement.setAttribute("data-theme", dark ? "dark" : "light");
    const toggle = $("#themeToggle");
    if (toggle) { toggle.textContent = dark ? "☀" : "☾"; toggle.setAttribute("aria-label", dark ? "Açık moda geç" : "Koyu moda geç"); }
  }
  function toggleTheme() {
    const next = readTheme() === "dark" ? "light" : "dark";
    try { localStorage.setItem(THEME_KEY, next); } catch { /* localStorage kapalıysa yoksay */ }
    applyTheme(next);
  }
  function html(value) { return String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]); }
  function id() { return crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(16).slice(2)}`; }
  function initials(name) { return (name || "Ö").trim().split(/\s+/).slice(0, 2).map((part) => part[0] || "").join("").toLocaleUpperCase("tr"); }
  function formatDate(value) { return new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "short", year: "numeric" }).format(new Date(value)); }
  function formatSize(bytes) { if (!bytes) return "Dosya"; if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`; return `${(bytes / (1024 * 1024)).toFixed(1)} MB`; }
  function courseFor(courseId) { return state.courses.find((course) => course.id === courseId); }
  function isOwnMaterial(material) {
    if (!cloudMode) return true;
    const userId = state.session?.user?.id;
    return Boolean(userId && material.uploader_id === userId);
  }

  function openLocalDB() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, 1);
      request.onupgradeneeded = () => {
        const database = request.result;
        if (!database.objectStoreNames.contains(MATERIAL_STORE)) database.createObjectStore(MATERIAL_STORE, { keyPath: "id" });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error || new Error("Tarayıcı deposu açılamadı."));
    });
  }

  function localAllMaterials() {
    return new Promise((resolve, reject) => {
      const request = state.db.transaction(MATERIAL_STORE, "readonly").objectStore(MATERIAL_STORE).getAll();
      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }
  function localPutMaterial(material) {
    return new Promise((resolve, reject) => {
      const request = state.db.transaction(MATERIAL_STORE, "readwrite").objectStore(MATERIAL_STORE).put(material);
      request.onsuccess = () => resolve(material);
      request.onerror = () => reject(request.error);
    });
  }
  function localDeleteMaterial(materialId) {
    return new Promise((resolve, reject) => {
      const request = state.db.transaction(MATERIAL_STORE, "readwrite").objectStore(MATERIAL_STORE).delete(materialId);
      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }
  function localReadCourses() {
    try { const saved = JSON.parse(localStorage.getItem(COURSE_STORE_KEY) || "null"); return Array.isArray(saved) ? saved : [...demoCourses]; }
    catch { return [...demoCourses]; }
  }

  async function refreshSession() {
    if (!state.session?.refresh_token) throw new Error("Oturum bulunamadı. Yeniden giriş yapın.");
    const response = await fetch(`${supabaseUrl}/auth/v1/token?grant_type=refresh_token`, {
      method: "POST", headers: { apikey: supabaseKey, "content-type": "application/json" },
      body: JSON.stringify({ refresh_token: state.session.refresh_token })
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) { saveSession(null); throw new Error(data.msg || data.message || "Oturum yenilenemedi. Yeniden giriş yapın."); }
    saveSession({ ...data, expires_at: Date.now() + (Number(data.expires_in || 3600) * 1000) });
    return state.session;
  }

  async function authFetch(path, options = {}) {
    if (!state.session?.access_token) throw new Error("Paylaşılan havuza erişmek için adını ve soyadını yaz.");
    if (state.session.expires_at && Date.now() > state.session.expires_at - 30000) await refreshSession();
    const headers = new Headers(options.headers || {});
    headers.set("apikey", supabaseKey);
    headers.set("Authorization", `Bearer ${state.session.access_token}`);
    const response = await fetch(`${supabaseUrl}${path}`, { ...options, headers });
    if (response.status === 401) { saveSession(null); throw new Error("Oturumunuz sona erdi. Adını yazıp yeniden gir."); }
    const raw = await response.text();
    let data = null;
    if (raw) { try { data = JSON.parse(raw); } catch { data = raw; } }
    if (!response.ok) throw new Error(data?.message || data?.msg || data?.error_description || `İstek başarısız (${response.status}).`);
    return data;
  }

  async function loadCloudData() {
    if (!state.session?.access_token) { state.courses = []; state.materials = []; return; }
    const [courses, materials] = await Promise.all([
      authFetch("/rest/v1/courses?select=id,course_code,title,year,academic_year,semester,teaching_type&order=year.asc,semester.asc,teaching_type.asc,title.asc"),
      authFetch("/rest/v1/materials?select=id,course_id,uploader_id,uploader_name,title,material_type,description,file_path,original_name,mime_type,file_size,source_material_ids,created_at&order=created_at.desc")
    ]);
    state.courses = courses || [];
    state.materials = (materials || []).map((material) => ({ ...material, type: material.material_type, uploader: material.uploader_name, size: Number(material.file_size || 0) }));
  }

  async function reloadData() {
    if (cloudMode) await loadCloudData();
    else { state.courses = localReadCourses(); state.materials = (await localAllMaterials()).sort((a, b) => new Date(b.created_at) - new Date(a.created_at)); }
    render();
  }

  function setModeNotice(text) {
    $("#modeNoticeText").textContent = text;
    $("#modeNotice").classList.remove("hidden");
  }

  function updateIdentity() {
    const name = cloudMode
      ? (state.session ? (state.session.user?.user_metadata?.display_name || state.session.user?.email?.split("@")[0] || state.profile.name || "Öğrenci") : "Öğrenci")
      : state.profile.name;
    $("#welcomeName").textContent = name;
    $("#sidebarName").textContent = name;
    $("#sidebarAvatar").textContent = initials(name);
    $("#sidebarStatus").textContent = cloudMode ? (state.session ? "Paylaşılan havuz" : "Ad soyad gerekli") : "Yerel demo";
  }

  function getCoursesForYear(year) { return state.courses.filter((course) => year === "all" || String(course.year) === String(year)); }
  function courseMaterials(courseId) { return state.materials.filter((material) => material.course_id === courseId); }

  function courseCard(course) {
    const count = courseMaterials(course.id).length;
    const teachingType = course.teaching_type || "Normal Öğretim";
    const academicYear = String(course.academic_year || "2026–2027").replace("2026–2027", "2026–27");
    return `<button class="course-card" data-open-course="${html(course.id)}"><span class="course-card-top"><span class="course-symbol year-color-${Number(course.year)}">${Number(course.year).toString().padStart(2, "0")}</span><span class="course-card-arrow">↗</span></span><span class="course-card-year">${Number(course.year)}. SINIF · ${html(academicYear)} ${html(String(course.semester).toLocaleUpperCase("tr-TR"))} · ${html(teachingType.toLocaleUpperCase("tr-TR"))}</span><strong>${html(course.title)}</strong><span class="course-card-bottom"><span>${count} not</span><span class="course-progress"><i style="width:${count ? Math.min(100, 25 + count * 12) : 8}%"></i></span></span></button>`;
  }

  function materialRow(material, options = {}) {
    const label = typeLabels[material.type || material.material_type] || "Ders notu";
    const mergeable = canMerge(material);
    const showCheck = options.selectable && mergeable;
    const selected = state.selectedIds.has(material.id);
    const owned = isOwnMaterial(material);
    return `<article class="material-row" data-material="${html(material.id)}"><div class="material-leading">${showCheck ? `<label class="material-check"><input type="checkbox" data-select-material="${html(material.id)}" ${selected ? "checked" : ""} aria-label="${html(material.title)} seç" /><span></span></label>` : ""}<span class="material-type-icon type-${html(material.type || material.material_type)}">${typeIcons[material.type || material.material_type] || "▤"}</span></div><button class="material-main" data-preview="${html(material.id)}"><strong>${html(material.title)}</strong><span>${html(material.uploader || "Öğrenci")} <i>·</i> ${html(label)} <i>·</i> ${html(formatDate(material.created_at))}</span></button><span class="material-size">${html(formatSize(material.size || material.file_size))}</span><button class="row-action" data-download="${html(material.id)}" title="İndir" aria-label="${html(material.title)} indir">↓</button>${owned ? `<button class="row-action row-action-danger" data-delete="${html(material.id)}" title="Sil" aria-label="${html(material.title)} sil">🗑</button>` : ""}</article>`;
  }

  function render() {
    updateIdentity();
    $("#statMaterials").textContent = state.materials.length;
    $("#statCourses").textContent = state.courses.length;
    $("#statContributors").textContent = new Set(state.materials.map((material) => material.uploader || "Öğrenci")).size;
    const featured = state.courses.slice(0, 8);
    $("#homeCourses").innerHTML = featured.length ? featured.map(courseCard).join("") : emptyCourses();
    renderAllCourses();
    renderRecent();
    renderSelectedCourse();
    renderMyNotes();
    populateCourseOptions();
  }

  function renderMyNotes() {
    const list = $("#myNotesList");
    if (!list) return;
    const mine = state.materials.filter(isOwnMaterial).sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    list.innerHTML = mine.length ? mine.map((material) => {
      const course = courseFor(material.course_id);
      return `<article class="recent-row"><span class="recent-icon type-${html(material.type || material.material_type)}">${typeIcons[material.type || material.material_type] || "▤"}</span><button data-preview="${html(material.id)}" class="recent-main"><strong>${html(material.title)}</strong><span>${html(course?.title || "Ders")} · ${html(typeLabels[material.type || material.material_type] || "Ders notu")} · ${html(formatDate(material.created_at))}</span></button><button class="row-action" data-download="${html(material.id)}" title="İndir" aria-label="İndir">↓</button><button class="row-action row-action-danger" data-delete="${html(material.id)}" title="Sil" aria-label="Sil">🗑</button></article>`;
    }).join("") : `<div class="empty-state"><span class="empty-icon">★</span><strong>Henüz not yüklemedin</strong><p>${cloudMode ? "Bu cihazdaki oturumla yüklediğin notlar burada görünür." : "Eklediğin notlar burada listelenir."}</p><button class="button button-outline" data-action="upload">Not paylaş →</button></div>`;
  }

  function emptyCourses() { return `<div class="empty-state"><span class="empty-icon">▤</span><strong>Henüz ders yok</strong><p>Ders kataloğunu oluşturunca burada görünür.</p></div>`; }

  function renderAllCourses() {
    const courses = getCoursesForYear(state.selectedYear).filter((course) => !state.search || `${course.title} ${course.course_code || ""}`.toLocaleLowerCase("tr-TR").includes(state.search.toLocaleLowerCase("tr-TR")));
    $("#allCourses").innerHTML = courses.length ? courses.map(courseCard).join("") : emptyCourses();
    $("#courseCount").textContent = `${courses.length} ders`;
    $$("[data-year-filter]").forEach((button) => button.classList.toggle("active", String(button.dataset.yearFilter) === String(state.selectedYear)));
  }

  function renderRecent() {
    const items = [...state.materials].sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);
    $("#recentMaterials").innerHTML = items.length ? items.map((material) => {
      const course = courseFor(material.course_id);
      const owned = isOwnMaterial(material);
      return `<article class="recent-row"><span class="recent-icon type-${html(material.type || material.material_type)}">${typeIcons[material.type || material.material_type] || "▤"}</span><button data-preview="${html(material.id)}" class="recent-main"><strong>${html(material.title)}</strong><span>${html(course?.title || "Ders")} · ${html(material.uploader || "Öğrenci")}</span></button><span class="recent-kind">${html(typeLabels[material.type || material.material_type] || "Ders notu")}</span><button class="row-action" data-download="${html(material.id)}" title="İndir" aria-label="İndir">↓</button>${owned ? `<button class="row-action row-action-danger" data-delete="${html(material.id)}" title="Sil" aria-label="Sil">🗑</button>` : ""}</article>`;
    }).join("") : `<div class="empty-state empty-inline"><span class="empty-icon">✳</span><strong>Havuz henüz boş</strong><p>İlk notu sen ekleyebilirsin.</p><button class="button button-outline" data-action="upload">Not paylaş →</button></div>`;
  }

  function renderSelectedCourse() {
    if (!state.selectedCourse) return;
    const course = courseFor(state.selectedCourse);
    if (!course) return;
    $("#detailTitle").textContent = course.title;
    $("#detailYear").textContent = `${Number(course.year)}. SINIF · ${course.academic_year || "2026–2027"} ${String(course.semester).toLocaleUpperCase("tr-TR")} · ${(course.teaching_type || "Normal Öğretim").toLocaleUpperCase("tr-TR")}`;
    $("#detailMeta").textContent = `${course.course_code || "Ders"} · Ders notları`;
    const all = courseMaterials(course.id);
    $("#detailAllCount").textContent = all.length;
    const filtered = all.filter((material) => (state.typeFilter === "all" || (material.type || material.material_type) === state.typeFilter) && (!state.search || `${material.title} ${material.uploader} ${material.description}`.toLocaleLowerCase("tr-TR").includes(state.search.toLocaleLowerCase("tr-TR"))));
    $("#materialSelectionCount").textContent = `${filtered.length} not`;
    $("#materialSelectionLabel").textContent = `${course.title} notları`;
    $("#materialList").innerHTML = filtered.length ? filtered.map((material) => materialRow(material, { selectable: true })).join("") : `<div class="empty-state material-empty"><span class="empty-icon">⌕</span><strong>${state.search ? "Eşleşen not bulunamadı" : "Bu derste henüz not yok"}</strong><p>${state.search ? "Arama kelimesini değiştirip tekrar deneyebilirsin." : "İlk notu ekleyerek arkadaşlarına destek ol."}</p>${!state.search ? `<button class="button button-outline" data-action="upload">Not paylaş →</button>` : ""}</div>`;
    $$("[data-type-filter]").forEach((button) => button.classList.toggle("active", button.dataset.typeFilter === state.typeFilter));
    updateMergeButton();
  }

  function populateCourseOptions() {
    const select = $("#uploadCourse");
    const oldValue = select.value;
    select.innerHTML = state.courses.map((course) => `<option value="${html(course.id)}">${Number(course.year)}. sınıf · ${html(course.title)}</option>`).join("");
    if (state.selectedCourse && state.courses.some((course) => course.id === state.selectedCourse)) select.value = state.selectedCourse;
    else if (oldValue && state.courses.some((course) => course.id === oldValue)) select.value = oldValue;
    $("#uploadCourse").disabled = state.courses.length === 0;
  }

  function showView(name) {
    state.view = name;
    $("#homeView").classList.toggle("hidden", name !== "home");
    $("#coursesView").classList.toggle("hidden", name !== "courses");
    $("#courseDetailView").classList.toggle("hidden", name !== "detail");
    $("#myNotesView").classList.toggle("hidden", name !== "mynotes");
    const title = name === "home" ? "Genel görünüm" : name === "mynotes" ? "Yüklediklerim" : name === "detail" ? (courseFor(state.selectedCourse)?.title || "Ders") : state.selectedYear === "all" ? "Tüm dersler" : `${state.selectedYear}. sınıf`;
    $("#breadcrumbCurrent").textContent = title;
    const navMap = { home: "home", courses: "all-courses", mynotes: "my-notes" };
    $$(".primary-nav .nav-item").forEach((button) => button.classList.toggle("active", button.dataset.action === navMap[name]));
    if (name !== "detail") $("#sidebar").classList.remove("open");
    if (name === "courses") { $("#coursesHeading").textContent = state.selectedYear === "all" ? "Tüm dersler" : `${state.selectedYear}. sınıf`;
      $("#coursesEyebrow").textContent = state.selectedYear === "all" ? "DERS KATALOĞU" : `${state.selectedYear}. SINIF`; renderAllCourses(); }
    if (name === "detail") renderSelectedCourse();
    if (name === "mynotes") renderMyNotes();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openCourse(courseId) {
    if (!courseFor(courseId)) return;
    state.selectedCourse = courseId; state.typeFilter = "all"; state.selectedIds.clear();
    showView("detail");
  }

  function canMerge(material) {
    const mime = (material.mime_type || material.file?.type || "").toLowerCase();
    const name = (material.original_name || material.file_name || "").toLowerCase();
    return mime === "application/pdf" || mime === "image/png" || mime === "image/jpeg" || /application\/vnd\.openxmlformats-officedocument\.wordprocessingml\.document/.test(mime) || /\.(pdf|png|jpe?g|docx)$/.test(name);
  }

  function updateMergeButton() {
    const count = state.selectedIds.size;
    $("#selectedCount").textContent = count;
    $("#mergeButton").disabled = count < 1;
    const ocrButton = $("#ocrButton");
    if (ocrButton) {
      const selected = [...state.selectedIds].map((materialId) => state.materials.find((item) => item.id === materialId)).filter(Boolean);
      ocrButton.disabled = !(selected.length === 1 && isImageMaterial(selected[0]));
    }
  }

  function showToast(message, kind = "success") {
    const toast = document.createElement("div");
    toast.className = `toast ${kind === "error" ? "toast-error" : ""}`;
    toast.innerHTML = `<span>${kind === "error" ? "!" : "✓"}</span><strong></strong>`;
    $("strong", toast).textContent = message;
    $("#toastRegion").append(toast);
    setTimeout(() => { toast.classList.add("leaving"); setTimeout(() => toast.remove(), 250); }, 3600);
  }

  function openDialog(selector) { const dialog = $(selector); if (dialog && !dialog.open) dialog.showModal(); }
  function closeDialogs() { $$('dialog[open]').forEach((dialog) => dialog.close()); }

  function openAuthDialog() {
    $("#authName").value = state.profile.name && state.profile.name !== "Öğrenci" ? state.profile.name : "";
    $("#authError").textContent = "";
    openDialog("#authDialog");
  }

  function openUploadDialog() {
    if (cloudMode && !state.session) { openAuthDialog(); return; }
    if (!state.courses.length) { showToast("Önce ders kataloğu oluşturulmalı.", "error"); if (cloudMode) openInfo("Ders kataloğu", "Paylaşılan modda ders listesi, Supabase projesindeki courses tablosundan gelir. Yönetici, gerçek müfredatı SQL dosyasındaki örnek kayıtlarla değiştirerek eklemeli."); else openCourseDialog(); return; }
    $("#uploadForm").reset(); $("#fileSelection").textContent = "Henüz dosya seçilmedi"; $("#uploadError").textContent = ""; populateCourseOptions(); openDialog("#uploadDialog");
  }

  async function uploadToStorage(file, path) {
    const response = await authFetch(`/storage/v1/object/materials/${path.split("/").map(encodeURIComponent).join("/")}`, { method: "POST", headers: { "content-type": file.type || "application/octet-stream", "x-upsert": "false" }, body: file });
    return response;
  }

  async function saveMaterial({ courseId, title, type, description, file, sourceIds = [] }) {
    const createdAt = new Date().toISOString();
    const uploader = cloudMode ? (state.session.user?.user_metadata?.display_name || state.session.user?.email?.split("@")[0] || "Öğrenci") : state.profile.name;
    if (!cloudMode) {
      return localPutMaterial({ id: id(), course_id: courseId, title, type, description, file, file_name: file.name, original_name: file.name, mime_type: file.type || "application/octet-stream", size: file.size, uploader, created_at: createdAt, source_material_ids: sourceIds });
    }
    const sessionUser = state.session.user;
    if (!sessionUser?.id) throw new Error("Oturum bilgisi eksik. Yeniden giriş yapın.");
    const safeName = file.name.normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/-+/g, "-").slice(-100) || "dosya";
    const path = `${sessionUser.id}/${Date.now()}-${safeName}`;
    await uploadToStorage(file, path);
    const [record] = await authFetch("/rest/v1/materials?select=id,course_id,uploader_id,uploader_name,title,material_type,description,file_path,original_name,mime_type,file_size,source_material_ids,created_at", {
      method: "POST", headers: { "content-type": "application/json", Prefer: "return=representation" },
      body: JSON.stringify({ course_id: courseId, uploader_id: sessionUser.id, uploader_name: uploader, title, material_type: type, description, file_path: path, original_name: file.name, mime_type: file.type || "application/octet-stream", file_size: file.size, source_material_ids: sourceIds })
    });
    return { ...record, type: record.material_type, uploader: record.uploader_name, size: Number(record.file_size || 0) };
  }

  async function handleUpload(event) {
    event.preventDefault();
    const file = $("#uploadFile").files?.[0];
    const courseId = $("#uploadCourse").value;
    const title = $("#uploadTitle").value.trim();
    const type = "note";
    const description = $("#uploadDescription").value.trim();
    const error = $("#uploadError");
    error.textContent = "";
    if (!file || !courseId || !title || !$("#uploadConsent").checked) { error.textContent = "Ders, başlık, dosya ve paylaşım onayı gerekli."; return; }
    if (!/\.(pdf|docx|png|jpe?g)$/i.test(file.name)) { error.textContent = "PDF, Word (.docx), JPG veya PNG dosyası seç."; return; }
    if (file.size > MAX_FILE_BYTES) { error.textContent = "Dosya 50 MB sınırını aşıyor."; return; }
    const button = $("#submitUpload"); button.disabled = true; button.innerHTML = "Yükleniyor…";
    try {
      await saveMaterial({ courseId, title, type, description, file });
      closeDialogs(); await reloadData(); showToast("Not ders havuzuna eklendi.");
    } catch (failure) { error.textContent = failure.message || "Not eklenemedi."; }
    finally { button.disabled = false; button.innerHTML = "Notu ekle <span>→</span>"; }
  }

  async function getMaterialBlob(material) {
    if (!cloudMode) return material.file;
    const result = await authFetch(`/storage/v1/object/sign/materials/${material.file_path.split("/").map(encodeURIComponent).join("/")}`, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ expiresIn: 3600 }) });
    const relative = result.signedURL || result.signedUrl;
    if (!relative) throw new Error("Dosya bağlantısı oluşturulamadı.");
    const url = relative.startsWith("http") ? relative : `${supabaseUrl}/storage/v1${relative}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Dosya indirilemedi.");
    return response.blob();
  }

  function materialObjectUrl(material, blob) { return URL.createObjectURL(blob); }

  function loadExternalScript(url, isReady) {
    if (isReady()) return Promise.resolve();
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = url;
      script.async = true;
      script.crossOrigin = "anonymous";
      script.onload = () => isReady() ? resolve() : reject(new Error("Belge dönüştürme aracı yüklenemedi."));
      script.onerror = () => reject(new Error("Dönüştürme aracı indirilemedi. İnternet bağlantısını kontrol edip tekrar dene."));
      document.head.append(script);
    });
  }

  async function getDocxMarkup(file) {
    await loadExternalScript("https://cdn.jsdelivr.net/npm/mammoth@1.13.0/mammoth.browser.min.js", () => Boolean(window.mammoth));
    const result = await window.mammoth.convertToHtml({ arrayBuffer: await file.arrayBuffer() });
    const parsed = new DOMParser().parseFromString(result.value || "", "text/html");
    parsed.querySelectorAll("script,style,iframe,object,embed,form,svg,video,audio").forEach((node) => node.remove());
    parsed.body.querySelectorAll("*").forEach((node) => {
      [...node.attributes].forEach((attribute) => {
        const name = attribute.name.toLowerCase();
        if (name.startsWith("on") || name === "srcdoc") node.removeAttribute(attribute.name);
        if ((name === "href" || name === "src") && /^\s*javascript:/i.test(attribute.value)) node.removeAttribute(attribute.name);
        if (name === "src" && node.tagName === "IMG" && !/^data:image\/(png|jpeg|gif|bmp);base64,/i.test(attribute.value)) node.removeAttribute(attribute.name);
      });
    });
    return parsed.body.innerHTML;
  }

  async function docxToPdfBytes(file) {
    await loadExternalScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas-next/1.8.0/html2canvas.min.js", () => typeof window.html2canvas === "function");
    const markup = await getDocxMarkup(file);
    const pageWidthCss = 794;
    const pageHeightCss = 1123;
    const container = document.createElement("article");
    container.className = "docx-render-surface";
    container.style.cssText = `position:fixed;left:-12000px;top:0;width:${pageWidthCss}px;min-height:${pageHeightCss}px;box-sizing:border-box;padding:72px 68px;background:#fff;color:#171717;font-family:Arial,"Noto Sans Arabic",sans-serif;font-size:16px;line-height:1.55;`;
    container.innerHTML = markup || "<p>Belgede okunabilir metin bulunamadı.</p>";
    container.querySelectorAll("img").forEach((image) => { image.style.maxWidth = "100%"; image.style.height = "auto"; });
    document.body.append(container);
    try {
      await Promise.all([...container.querySelectorAll("img")].map((image) => image.decode?.().catch(() => undefined)));
      await document.fonts.ready;
      const pageCount = Math.max(1, Math.ceil(container.scrollHeight / pageHeightCss));
      const PDFDocument = window.__PDF_LIB__.PDFDocument;
      const documentPdf = await PDFDocument.create();
      const pageWidthPdf = 595.28, pageHeightPdf = 841.89;
      for (let pageIndex = 0; pageIndex < pageCount; pageIndex++) {
        const canvas = await window.html2canvas(container, { scale: 1.5, x: 0, y: pageIndex * pageHeightCss, width: pageWidthCss, height: pageHeightCss, windowWidth: pageWidthCss, windowHeight: pageHeightCss, backgroundColor: "#ffffff", useCORS: false, logging: false });
        const image = await documentPdf.embedPng(canvas.toDataURL("image/png"));
        const page = documentPdf.addPage([pageWidthPdf, pageHeightPdf]);
        page.drawImage(image, { x: 0, y: 0, width: pageWidthPdf, height: pageHeightPdf });
      }
      return await documentPdf.save();
    } finally { container.remove(); }
  }

  let previewObjectUrl = null;
  async function openPreview(materialId) {
    const material = state.materials.find((item) => item.id === materialId);
    if (!material) return;
    $("#previewTitle").textContent = material.title;
    $("#previewType").textContent = String(typeLabels[material.type || material.material_type] || "DERS NOTU").toLocaleUpperCase("tr-TR");
    $("#previewByline").textContent = `${material.uploader || "Öğrenci"} · ${formatDate(material.created_at)}${material.description ? ` · ${material.description}` : ""}`;
    $("#previewStage").innerHTML = `<div class="preview-loading">Dosya açılıyor…</div>`;
    openDialog("#previewDialog");
    try {
      const blob = await getMaterialBlob(material);
      if (previewObjectUrl) { try { URL.revokeObjectURL(previewObjectUrl); } catch { /* yoksay */ } }
      const url = materialObjectUrl(material, blob);
      previewObjectUrl = url;
      const anchor = $("#downloadOriginal"); anchor.href = url; anchor.download = material.original_name || material.file_name || "ders-notu";
      const mime = material.mime_type || blob.type;
      const stage = $("#previewStage"); stage.innerHTML = "";
      if (mime === "application/pdf" || /\.pdf$/i.test(material.original_name || "")) {
        const frame = document.createElement("iframe"); frame.className = "pdf-frame"; frame.title = material.title; frame.src = url; stage.append(frame);
      } else if (mime.startsWith("image/")) {
        const image = document.createElement("img"); image.className = "image-preview"; image.src = url; image.alt = material.title; stage.append(image);
      } else if (/\.docx$/i.test(material.original_name || "")) {
        const content = document.createElement("article"); content.className = "docx-preview-content"; content.textContent = "Word notu açılıyor…"; stage.append(content);
        try { content.innerHTML = await getDocxMarkup(blob); } catch (failure) { content.textContent = failure.message || "Word notu görüntülenemedi."; }
      } else {
        const note = document.createElement("div"); note.className = "preview-unavailable"; note.innerHTML = `<span class="empty-icon">↧</span><strong>Bu dosya türü önizlenemiyor.</strong><p>Dosyayı indirerek açabilirsin.</p>`; stage.append(note);
      }
    } catch (failure) { $("#previewStage").innerHTML = `<div class="preview-unavailable"><strong>Dosya açılamadı</strong><p>${html(failure.message)}</p></div>`; }
  }

  async function downloadMaterial(materialId) {
    const material = state.materials.find((item) => item.id === materialId);
    if (!material) return;
    try {
      const blob = await getMaterialBlob(material);
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a"); anchor.href = url; anchor.download = material.original_name || material.file_name || material.title; document.body.append(anchor); anchor.click(); anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (failure) { showToast(failure.message || "Dosya indirilemedi.", "error"); }
  }

  async function deleteMaterial(materialId) {
    const material = state.materials.find((item) => item.id === materialId);
    if (!material) return;
    if (!isOwnMaterial(material)) { showToast("Bu notu yalnızca yükleyen kişi silebilir.", "error"); return; }
    if (!confirm(`“${material.title}” notunu silmek istediğine emin misin? Bu işlem geri alınamaz.`)) return;
    try {
      if (!cloudMode) {
        await localDeleteMaterial(materialId);
      } else {
        const removed = await authFetch(`/rest/v1/materials?id=eq.${encodeURIComponent(materialId)}`, {
          method: "DELETE", headers: { Prefer: "return=representation" }
        });
        if (!Array.isArray(removed) || removed.length === 0) throw new Error("Bu notu yalnızca yükleyen kişi silebilir.");
        if (material.file_path) {
          try {
            await authFetch(`/storage/v1/object/materials/${material.file_path.split("/").map(encodeURIComponent).join("/")}`, { method: "DELETE" });
          } catch { /* Kayıt silindi; depodaki dosya temizliği başarısızsa önemli değil. */ }
        }
      }
      state.selectedIds.delete(materialId);
      await reloadData();
      showToast("Not silindi.");
    } catch (failure) { showToast(failure.message || "Not silinemedi.", "error"); }
  }

  function isImageMaterial(material) {
    const mime = (material.mime_type || material.file?.type || "").toLowerCase();
    const name = (material.original_name || material.file_name || "").toLowerCase();
    return mime === "image/png" || mime === "image/jpeg" || /\.(png|jpe?g)$/.test(name);
  }

  async function ensurePdfLib() {
    if (!window.__PDF_LIB__?.PDFDocument) {
      const { PDFDocument } = await import("https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/+esm");
      window.__PDF_LIB__ = { PDFDocument };
    }
    return window.__PDF_LIB__.PDFDocument;
  }

  async function ocrImageToText(blob, onProgress) {
    await loadExternalScript("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js", () => Boolean(window.Tesseract));
    const url = URL.createObjectURL(blob);
    try {
      const { data } = await window.Tesseract.recognize(url, "tur+ara", {
        logger: (message) => { if (message.status === "recognizing text" && onProgress) onProgress(Math.round((message.progress || 0) * 100)); }
      });
      return (data?.text || "").trim();
    } finally { URL.revokeObjectURL(url); }
  }

  async function textToPdfBytes(text) {
    await loadExternalScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas-next/1.8.0/html2canvas.min.js", () => typeof window.html2canvas === "function");
    const PDFDocument = await ensurePdfLib();
    const pageWidthCss = 794, pageHeightCss = 1123;
    const container = document.createElement("article");
    container.dir = "auto";
    container.style.cssText = `position:fixed;left:-12000px;top:0;width:${pageWidthCss}px;min-height:${pageHeightCss}px;box-sizing:border-box;padding:72px 68px;background:#fff;color:#171717;font-family:Arial,"Noto Sans Arabic","Segoe UI",sans-serif;font-size:17px;line-height:1.7;white-space:pre-wrap;word-wrap:break-word;`;
    container.textContent = text || "Metin bulunamadı.";
    document.body.append(container);
    try {
      await document.fonts.ready;
      const pageCount = Math.max(1, Math.ceil(container.scrollHeight / pageHeightCss));
      const documentPdf = await PDFDocument.create();
      const pageWidthPdf = 595.28, pageHeightPdf = 841.89;
      for (let pageIndex = 0; pageIndex < pageCount; pageIndex++) {
        const canvas = await window.html2canvas(container, { scale: 1.5, x: 0, y: pageIndex * pageHeightCss, width: pageWidthCss, height: pageHeightCss, windowWidth: pageWidthCss, windowHeight: pageHeightCss, backgroundColor: "#ffffff", useCORS: false, logging: false });
        const image = await documentPdf.embedPng(canvas.toDataURL("image/png"));
        const page = documentPdf.addPage([pageWidthPdf, pageHeightPdf]);
        page.drawImage(image, { x: 0, y: 0, width: pageWidthPdf, height: pageHeightPdf });
      }
      return await documentPdf.save();
    } finally { container.remove(); }
  }

  let ocrSourceMaterial = null;

  async function openOcrForSelection() {
    const selected = [...state.selectedIds].map((materialId) => state.materials.find((item) => item.id === materialId)).filter(Boolean);
    if (selected.length !== 1 || !isImageMaterial(selected[0])) { showToast("Tek bir el yazısı fotoğrafı (JPG/PNG) seç.", "error"); return; }
    ocrSourceMaterial = selected[0];
    $("#ocrText").value = "";
    $("#ocrError").textContent = "";
    $("#ocrSave").disabled = true;
    $("#ocrProgress").classList.remove("hidden");
    $("#ocrProgressText").textContent = "Metin okunuyor… (ilk seferde araçlar indirilir, biraz sürebilir)";
    openDialog("#ocrDialog");
    try {
      const blob = await getMaterialBlob(ocrSourceMaterial);
      const text = await ocrImageToText(blob, (percent) => { $("#ocrProgressText").textContent = `Metin okunuyor… %${percent}`; });
      $("#ocrText").value = text;
      $("#ocrProgress").classList.add("hidden");
      $("#ocrSave").disabled = false;
      if (!text) $("#ocrError").textContent = "Metin okunamadı. Fotoğraf net değilse yeniden çekip deneyin ya da metni elle yazın.";
    } catch (failure) {
      $("#ocrProgress").classList.add("hidden");
      $("#ocrSave").disabled = false;
      $("#ocrError").textContent = (failure.message || "Okuma başarısız.") + " Metni elle yazıp yine de kaydedebilirsin.";
    }
  }

  async function saveOcrPdf() {
    const material = ocrSourceMaterial;
    if (!material) return;
    const text = $("#ocrText").value.trim();
    if (!text) { $("#ocrError").textContent = "Kaydedilecek metin yok."; return; }
    const button = $("#ocrSave"); const label = button.innerHTML; button.disabled = true; button.innerHTML = "PDF hazırlanıyor…";
    try {
      const bytes = await textToPdfBytes(text);
      const course = courseFor(material.course_id);
      const title = `Metin: ${material.title}`;
      const description = `${material.title} notundaki el yazısı metne çevrildi. Orijinal fotoğraf ayrıca korunur.`;
      const file = new File([bytes], `${(course?.title || "not")} - ${title}.pdf`, { type: "application/pdf" });
      await saveMaterial({ courseId: material.course_id, title, type: "combined", description, file, sourceIds: [material.id] });
      closeDialogs(); state.selectedIds.clear(); await reloadData(); showToast("El yazısı metni PDF olarak eklendi.");
    } catch (failure) {
      $("#ocrError").textContent = failure.message || "PDF oluşturulamadı.";
    } finally { button.innerHTML = label; button.disabled = false; }
  }

  async function mergeSelected() {
    const materials = [...state.selectedIds].map((materialId) => state.materials.find((item) => item.id === materialId)).filter(Boolean);
    if (!materials.length) return;
    const button = $("#mergeButton"); button.disabled = true; button.innerHTML = "PDF hazırlanıyor…";
    try {
      const { PDFDocument } = await import("https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/+esm");
      window.__PDF_LIB__ = { PDFDocument };
      const output = await PDFDocument.create();
      for (const material of materials) {
        const blob = await getMaterialBlob(material);
        const name = (material.original_name || material.file_name || "").toLowerCase();
        if (materials.length === 1 && (material.mime_type === "application/pdf" || name.endsWith(".pdf"))) {
          throw new Error("Bu not zaten PDF. El yazısı görseli veya Word dosyası seçerek PDF oluşturabilir ya da başka bir not ekleyebilirsin.");
        }
        const bytes = name.endsWith(".docx") ? await docxToPdfBytes(blob) : await blob.arrayBuffer();
        const mime = (material.mime_type || blob.type || "").toLowerCase();
        if (mime === "application/pdf" || name.endsWith(".pdf") || name.endsWith(".docx")) {
          const source = await PDFDocument.load(bytes);
          const pages = await output.copyPages(source, source.getPageIndices());
          pages.forEach((page) => output.addPage(page));
        } else if (mime === "image/jpeg" || /\.jpe?g$/.test(name)) {
          const image = await output.embedJpg(bytes);
          appendImagePage(output, image);
        } else if (mime === "image/png" || name.endsWith(".png")) {
          const image = await output.embedPng(bytes);
          appendImagePage(output, image);
        }
      }
      if (output.getPageCount() === 0) throw new Error("Birleştirilecek uygun PDF, Word veya JPG/PNG sayfası yok.");
      const bytes = await output.save();
      const course = courseFor(state.selectedCourse);
      const sourceNames = materials.map((material) => material.title).join(" · ");
      const outputTitle = materials.length === 1 ? `PDF: ${materials[0].title}` : "Birleştirilmiş ders notları";
      const description = materials.length === 1 ? `${sourceNames} notundan PDF oluşturuldu. Yüklenen orijinal dosya ayrıca korunur.` : `${sourceNames} notlarından oluşturuldu. Yüklenen orijinal dosyalar ayrıca korunur.`;
      const file = new File([bytes], `${course.title} - ${outputTitle}.pdf`, { type: "application/pdf" });
      await saveMaterial({ courseId: course.id, title: outputTitle, type: "combined", description, file, sourceIds: materials.map((material) => material.id) });
      state.selectedIds.clear(); await reloadData(); showToast("PDF hazır; orijinal notlar ayrı duruyor.");
    } catch (failure) { showToast(failure.message || "PDF oluşturulamadı.", "error"); }
    finally { button.innerHTML = `<span>▣</span> PDF’ye çevir / birleştir <span class="selection-badge" id="selectedCount">${state.selectedIds.size}</span>`; updateMergeButton(); }
  }

  function appendImagePage(document, image) {
    const pageWidth = 595.28, pageHeight = 841.89, margin = 28;
    const scale = Math.min((pageWidth - margin * 2) / image.width, (pageHeight - margin * 2) / image.height);
    const width = image.width * scale, height = image.height * scale;
    const page = document.addPage([pageWidth, pageHeight]);
    page.drawImage(image, { x: (pageWidth - width) / 2, y: (pageHeight - height) / 2, width, height });
  }

  async function handleAuth(event) {
    event.preventDefault();
    const button = $("#authSubmit");
    const error = $("#authError");
    error.textContent = "";
    const fullName = $("#authName").value.trim().slice(0, 80);
    if (fullName.length < 3) {
      error.textContent = "Lütfen adını ve soyadını yaz.";
      return;
    }
    button.disabled = true;
    button.textContent = "Giriliyor…";
    try {
      const response = await fetch(`${supabaseUrl}/auth/v1/signup`, {
        method: "POST",
        headers: { apikey: supabaseKey, "content-type": "application/json" },
        body: JSON.stringify({ data: { display_name: fullName } })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.msg || data.message || data.error_description || "Giriş yapılamadı.");
      if (!data.access_token) throw new Error("Oturum açılamadı. Supabase Anonymous sign-ins ayarını kontrol et.");
      saveProfile({ name: fullName });
      saveSession({ ...data, expires_at: Date.now() + (Number(data.expires_in || 3600) * 1000) });
      closeDialogs();
      await reloadData();
      showToast(`Hoş geldin, ${fullName}!`);
    } catch (failure) {
      error.textContent = failure.message || "İşlem tamamlanamadı.";
    } finally {
      button.disabled = false;
      button.textContent = "Havuza gir →";
    }
  }

  function openCourseDialog() {
    if (cloudMode) { openInfo("Ders kataloğu", "Bulut modunda dersler Supabase courses tablosundan gelir. Kurumunuzun gerçek müfredatını yönetici, supabase/schema.sql içindeki örnekleri değiştirerek ekleyebilir."); return; }
    $("#courseForm").reset(); openDialog("#courseDialog");
  }

  function handleAddCourse(event) {
    event.preventDefault();
    if (cloudMode) return;
    const title = $("#newCourseTitle").value.trim();
    const year = Number($("#newCourseYear").value);
    const semester = $("#newCourseSemester").value;
    const teachingType = $("#newCourseTeachingType").value;
    if (!title) return;
    const current = localReadCourses();
    current.push({ id: id(), course_code: `YEREL-${Date.now()}`, title, year, academic_year: "2026–2027", semester, teaching_type: teachingType });
    localStorage.setItem(COURSE_STORE_KEY, JSON.stringify(current));
    closeDialogs(); reloadData().then(() => showToast("Ders kataloğa eklendi."));
  }

  function openInfo(title, copy) {
    $("#infoTitle").textContent = title;
    const content = $("#infoCopy"); content.textContent = copy;
    openDialog("#infoDialog");
  }

  function profileAction() {
    if (cloudMode) {
      if (!state.session) { openAuthDialog(); return; }
      const currentName = state.session.user?.user_metadata?.display_name || state.session.user?.email?.split("@")[0] || state.profile.name || "Öğrenci";
      $("#infoTitle").textContent = "Adın ve oturumun";
      const content = $("#infoCopy"); content.innerHTML = "";
      const p = document.createElement("p");
      p.textContent = `${currentName} adıyla paylaşılan havuza bağlısın.`;
      const note = document.createElement("p");
      note.style.cssText = "font-size:0.86rem;opacity:0.75;margin-top:8px;";
      note.textContent = "Çıkış yaparsan bu cihazdaki oturum sıfırlanır; yeniden girdiğinde daha önce yüklediğin notları silme yetkin kalmaz (notlar havuzda durmaya devam eder).";
      const actions = document.createElement("div");
      actions.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;";
      const renameButton = document.createElement("button");
      renameButton.className = "button button-outline";
      renameButton.textContent = "Adı değiştir";
      renameButton.addEventListener("click", async () => {
        const nextName = prompt("Yeni ad soyad:", currentName);
        if (!nextName?.trim()) return;
        const cleanName = nextName.trim().slice(0, 80);
        if (cleanName.length < 3) { showToast("Lütfen adını ve soyadını yaz.", "error"); return; }
        try {
          const updated = await authFetch("/auth/v1/user", {
            method: "PUT",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ data: { display_name: cleanName } })
          });
          const nextUser = updated?.id ? updated : (updated?.user || { ...state.session.user, user_metadata: { ...(state.session.user?.user_metadata || {}), display_name: cleanName } });
          saveSession({ ...state.session, user: nextUser });
          saveProfile({ name: cleanName });
          closeDialogs(); render(); showToast("Görünen ad güncellendi.");
        } catch (failure) {
          showToast(failure.message || "Ad güncellenemedi.", "error");
        }
      });
      const logoutButton = document.createElement("button");
      logoutButton.className = "button button-outline";
      logoutButton.textContent = "Çıkış yap";
      logoutButton.addEventListener("click", async () => {
        try { await fetch(`${supabaseUrl}/auth/v1/logout`, { method: "POST", headers: { apikey: supabaseKey, Authorization: `Bearer ${state.session.access_token}` } }); } catch {}
        saveSession(null); closeDialogs(); await reloadData(); showToast("Çıkış yapıldı.");
      });
      actions.append(renameButton, logoutButton);
      content.append(p, note, actions);
      openDialog("#infoDialog");
      return;
    }
    const name = prompt("Uygulamada görünecek adın:", state.profile.name || "Öğrenci");
    if (name?.trim()) { saveProfile({ name: name.trim().slice(0, 80) }); render(); showToast("Görünen ad güncellendi."); }
  }

  function handleAction(action) {
    if (action === "home") { state.selectedYear = "all"; showView("home"); }
    else if (action === "all-courses") { state.selectedYear = "all"; showView("courses"); }
    else if (action === "my-notes") showView("mynotes");
    else if (action === "back-courses") { showView("courses"); }
    else if (action === "upload") openUploadDialog();
    else if (action === "add-course") openCourseDialog();
    else if (action === "profile") profileAction();
    else if (action === "toggle-menu") $("#sidebar").classList.toggle("open");
    else if (action === "close-dialog") closeDialogs();
    else if (action === "help") openInfo("Nasıl çalışır?", cloudMode ? "PDF, Word (.docx) veya el yazısı fotoğrafı yükle. Ders sayfasında bir görsel ya da Word notunu PDF’ye çevirebilir, aynı dersten birden fazla PDF/Word/görsel notunu yeni PDF’de birleştirebilirsin. Orijinal dosyalar ayrı kalır." : "Bu yerel demo, eklediğin notları yalnızca bu tarayıcıda saklar. PDF, Word (.docx) veya el yazısı fotoğrafı yükleyebilir; bir görsel/Word notunu PDF’ye çevirebilir ya da aynı dersten notları yeni PDF’de birleştirebilirsin. Orijinal dosyalar ayrı kalır. Paylaşılan öğrenci havuzu için README’deki Supabase kurulumunu yap.");
  }

  function bindEvents() {
    document.addEventListener("click", (event) => {
      const actionButton = event.target.closest("[data-action]");
      if (actionButton) { event.preventDefault(); handleAction(actionButton.dataset.action); return; }
      const courseButton = event.target.closest("[data-open-course]");
      if (courseButton) { openCourse(courseButton.dataset.openCourse); return; }
      const previewButton = event.target.closest("[data-preview]");
      if (previewButton) { openPreview(previewButton.dataset.preview); return; }
      const downloadButton = event.target.closest("[data-download]");
      if (downloadButton) { downloadMaterial(downloadButton.dataset.download); return; }
      const deleteButton = event.target.closest("[data-delete]");
      if (deleteButton) { deleteMaterial(deleteButton.dataset.delete); return; }
    });
    $$("[data-year]").forEach((button) => button.addEventListener("click", () => { state.selectedYear = button.dataset.year; showView("courses"); }));
    $$("[data-year-filter]").forEach((button) => button.addEventListener("click", () => { state.selectedYear = button.dataset.yearFilter; renderAllCourses(); $("#coursesHeading").textContent = state.selectedYear === "all" ? "Tüm dersler" : `${state.selectedYear}. sınıf`; }));
    $$("[data-type-filter]").forEach((button) => button.addEventListener("click", () => { state.typeFilter = button.dataset.typeFilter; renderSelectedCourse(); }));
    $("#uploadForm").addEventListener("submit", handleUpload);
    $("#courseForm").addEventListener("submit", handleAddCourse);
    $("#authForm").addEventListener("submit", handleAuth);
    $("#globalSearch").addEventListener("input", (event) => { state.search = event.target.value.trim(); if (state.view === "courses") renderAllCourses(); if (state.view === "detail") renderSelectedCourse(); });
    $("#mergeButton").addEventListener("click", mergeSelected);
    $("#ocrButton").addEventListener("click", openOcrForSelection);
    $("#ocrSave").addEventListener("click", saveOcrPdf);
    $("#materialList").addEventListener("change", (event) => {
      const checkbox = event.target.closest("[data-select-material]"); if (!checkbox) return;
      if (checkbox.checked) state.selectedIds.add(checkbox.dataset.selectMaterial); else state.selectedIds.delete(checkbox.dataset.selectMaterial);
      updateMergeButton();
    });
    $("#uploadFile").addEventListener("change", (event) => { const file = event.target.files?.[0]; $("#fileSelection").textContent = file ? `${file.name} · ${formatSize(file.size)}` : "Henüz dosya seçilmedi"; if (file && !$("#uploadTitle").value) $("#uploadTitle").value = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "); });
    const dropzone = $("#dropzone");
    dropzone.addEventListener("dragover", (event) => { event.preventDefault(); dropzone.classList.add("drag-over"); });
    dropzone.addEventListener("dragleave", () => dropzone.classList.remove("drag-over"));
    dropzone.addEventListener("drop", (event) => { event.preventDefault(); dropzone.classList.remove("drag-over"); const file = event.dataTransfer.files?.[0]; if (!file) return; const transfer = new DataTransfer(); transfer.items.add(file); $("#uploadFile").files = transfer.files; $("#uploadFile").dispatchEvent(new Event("change")); });
    $("#themeToggle").addEventListener("click", toggleTheme);
    $("#dismissNotice").addEventListener("click", () => $("#modeNotice").classList.add("hidden"));
    document.addEventListener("keydown", (event) => { if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") { event.preventDefault(); $("#globalSearch").focus(); } if (event.key === "Escape") $("#sidebar").classList.remove("open"); });
  }

  async function init() {
    applyTheme(readTheme());
    try { state.db = await openLocalDB(); } catch (failure) { setModeNotice(`Tarayıcıda yerel dosya depolaması açılamadı: ${failure.message}`); }
    if (cloudMode) setModeNotice("Paylaşılan bulut modu etkin. Başlamak için adını ve soyadını yaz.");
    else setModeNotice("Yerel demo: ders ve dosyalar yalnızca bu tarayıcıda saklanır, diğer öğrencilere görünmez. Supabase bağlantısı README’de.");
    bindEvents();
    if (!state.db && !cloudMode) { state.courses = localReadCourses(); state.materials = []; render(); return; }
    try { await reloadData(); } catch (failure) { setModeNotice(`Veri yüklenemedi: ${failure.message}`); render(); }
    if (cloudMode && !state.session) setTimeout(() => openAuthDialog(), 250);
  }

  init();
})();
