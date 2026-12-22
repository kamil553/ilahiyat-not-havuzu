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
  const MAX_OCR_PAGES = 10;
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
  function currentUserDisplayName() {
    return cloudMode
      ? (state.session ? (state.session.user?.user_metadata?.display_name || state.session.user?.email?.split("@")[0] || state.profile.name || "Öğrenci") : "Öğrenci")
      : state.profile.name;
  }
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
    if (!response.ok) throw new Error(data?.message || data?.msg || data?.error_description || data?.error || `İstek başarısız (${response.status}).`);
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
    const name = currentUserDisplayName();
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
    if (name === "courses") {
      $("#coursesHeading").textContent = state.selectedYear === "all" ? "Tüm dersler" : `${state.selectedYear}. sınıf`;
      $("#coursesEyebrow").textContent = state.selectedYear === "all" ? "DERS KATALOĞU" : `${state.selectedYear}. SINIF`;
      renderAllCourses();
    }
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

  function isImageMaterial(material) {
    const mime = (material.mime_type || material.file?.type || "").toLowerCase();
    const name = (material.original_name || material.file_name || "").toLowerCase();
    return mime === "image/png" || mime === "image/jpeg" || mime === "image/webp" || /\.(png|jpe?g|webp)$/.test(name);
  }

  function isPdfMaterial(material) {
    const mime = (material.mime_type || material.file?.type || "").toLowerCase();
    const name = (material.original_name || material.file_name || "").toLowerCase();
    return mime === "application/pdf" || /\.pdf$/i.test(name);
  }

  function isOcrMaterial(material) {
    return isImageMaterial(material) || isPdfMaterial(material);
  }

  function updateMergeButton() {
    const count = state.selectedIds.size;
    $("#selectedCount").textContent = count;
    $("#mergeButton").disabled = count < 1;
    const ocrButton = $("#ocrButton");
    if (ocrButton) {
      const selectedOcrItems = [...state.selectedIds]
        .map((materialId) => state.materials.find((item) => item.id === materialId))
        .filter((item) => item && isOcrMaterial(item));
      ocrButton.disabled = false;
      ocrButton.innerHTML = selectedOcrItems.length > 0
        ? `<span>✎</span> Metne çevir <span class="selection-badge">${selectedOcrItems.length}</span>`
        : `<span>✎</span> El yazısını metne çevir`;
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
  function closeDialogs() { $$("dialog[open]").forEach((dialog) => dialog.close()); }

  function openAuthDialog() {
    $("#authName").value = state.profile.name && state.profile.name !== "Öğrenci" ? state.profile.name : "";
    $("#authError").textContent = "";
    openDialog("#authDialog");
  }

  function openUploadDialog() {
    if (cloudMode && !state.session) { openAuthDialog(); return; }
    if (!state.courses.length) {
      showToast("Önce ders kataloğu oluşturulmalı.", "error");
      if (cloudMode) openInfo("Ders kataloğu", "Paylaşılan modda ders listesi, Supabase projesindeki courses tablosundan gelir. Yönetici, gerçek müfredatı SQL dosyasındaki örnek kayıtlarla değiştirerek eklemeli.");
      else openCourseDialog();
      return;
    }
    $("#uploadForm").reset(); $("#fileSelection").textContent = "Henüz dosya seçilmedi"; $("#uploadError").textContent = ""; populateCourseOptions(); openDialog("#uploadDialog");
  }

  async function uploadToStorage(file, path) {
    return authFetch(`/storage/v1/object/materials/${path.split("/").map(encodeURIComponent).join("/")}`, {
      method: "POST", headers: { "content-type": file.type || "application/octet-stream", "x-upsert": "false" }, body: file
    });
  }

  async function saveMaterial({ courseId, title, type, description, file, sourceIds = [] }) {
    const createdAt = new Date().toISOString();
    const uploader = currentUserDisplayName();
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

  async function ensurePdfLib() {
    if (!window.__PDF_LIB__?.PDFDocument) {
      const { PDFDocument } = await import("https://cdn.jsdelivr.net/npm/pdf-lib@1.17.1/+esm");
      window.__PDF_LIB__ = { PDFDocument };
    }
    return window.__PDF_LIB__.PDFDocument;
  }

  async function ensurePdfJs() {
    if (!window.__PDF_JS__) {
      const pdfjsLib = await import("https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.269/build/pdf.min.mjs");
      pdfjsLib.GlobalWorkerOptions.workerSrc =
        "https://cdn.jsdelivr.net/npm/pdfjs-dist@4.0.269/build/pdf.worker.min.mjs";
      window.__PDF_JS__ = pdfjsLib;
    }
    return window.__PDF_JS__;
  }

  async function pdfBlobToOcrPages(blob, { title, courseId = null, materialId = null, maxPages = MAX_OCR_PAGES, onProgress } = {}) {
    const pdfjsLib = await ensurePdfJs();
    const data = new Uint8Array(await blob.arrayBuffer());
    const pdf = await pdfjsLib.getDocument({ data }).promise;
    const totalPages = pdf.numPages;
    const limit = Math.min(totalPages, maxPages);
    const pages = [];

    try {
      for (let pageNum = 1; pageNum <= limit; pageNum++) {
        if (onProgress) onProgress(pageNum, limit, totalPages);
        const page = await pdf.getPage(pageNum);
        const baseViewport = page.getViewport({ scale: 1 });
        const maxSide = Math.max(1, baseViewport.width, baseViewport.height);
        const scale = Math.min(2.5, 1850 / maxSide);
        const viewport = page.getViewport({ scale });

        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(viewport.width));
        canvas.height = Math.max(1, Math.round(viewport.height));
        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        await page.render({ canvasContext: ctx, viewport }).promise;

        const pageBlob = await new Promise((resolve, reject) => {
          canvas.toBlob(
            (result) => (result ? resolve(result) : reject(new Error(`Sayfa ${pageNum} görsele çevrilemedi.`))),
            "image/jpeg",
            0.9
          );
        });
        canvas.width = 0;
        canvas.height = 0;
        page.cleanup?.();

        pages.push({
          uid: id(),
          title: totalPages > 1 ? `${title} - s.${pageNum}` : title,
          courseId,
          materialId,
          blob: pageBlob,
          thumbUrl: URL.createObjectURL(pageBlob),
          rotation: 0,
          enhance: false,
          text: "",
          status: "pending",
          error: ""
        });
      }
      return { pages, totalPages, truncated: totalPages > limit };
    } catch (failure) {
      pages.forEach((p) => { if (p.thumbUrl) { try { URL.revokeObjectURL(p.thumbUrl); } catch { /* yoksay */ } } });
      throw failure;
    } finally {
      pdf.cleanup?.();
      await pdf.destroy?.();
    }
  }

  async function docxToPdfBytes(file) {
    await loadExternalScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas-next/1.8.0/html2canvas.min.js", () => typeof window.html2canvas === "function");
    const PDFDocument = await ensurePdfLib();
    const markup = await getDocxMarkup(file);
    const pageWidthCss = 794, pageHeightCss = 1123;
    const container = document.createElement("article");
    container.className = "docx-render-surface";
    container.style.cssText = `position:fixed;left:-12000px;top:0;width:${pageWidthCss}px;min-height:${pageHeightCss}px;box-sizing:border-box;padding:72px 68px;background:#fff;color:#171717;font-family:Arial,"Noto Naskh Arabic","Noto Sans Arabic",sans-serif;font-size:16px;line-height:1.55;`;
    container.innerHTML = markup || "<p>Belgede okunabilir metin bulunamadı.</p>";
    container.querySelectorAll("img").forEach((image) => { image.style.maxWidth = "100%"; image.style.height = "auto"; });
    document.body.append(container);
    try {
      await Promise.all([...container.querySelectorAll("img")].map((image) => image.decode?.().catch(() => undefined)));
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
          } catch { /* Depo temizliği başarısızsa kritik değil. */ }
        }
      }
      state.selectedIds.delete(materialId);
      await reloadData();
      showToast("Not silindi.");
    } catch (failure) { showToast(failure.message || "Not silinemedi.", "error"); }
  }

  /* ==================== OCR STÜDYO ==================== */
  const ocrState = {
    pages: [],
    activeIndex: 0,
    zoom: 1,
    running: false,
    abortController: null,
    viewMode: "edit",
    uncertainPos: -1
  };

  function isMostlyArabic(raw) {
    const ar = (raw.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) || []).length;
    const lat = (raw.match(/[A-Za-zÇĞİÖŞÜçğıöşü]/g) || []).length;
    return ar > 0 && ar >= lat;
  }

  function wrapInlineArabic(escapedLine) {
    return escapedLine.replace(
      /([\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF](?:[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u0640\s،؛؟.,:()«»\-–—]*[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF])?)/g,
      (m) => `<bdi dir="rtl" lang="ar" class="ocr-ar-inline">${m}</bdi>`
    );
  }

  function formatOcrInline(raw) {
    let s = html(raw);
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/\[\?\]/g, '<mark class="ocr-uncertain" title="Okunamayan kısım">[?]</mark>');
    return wrapInlineArabic(s);
  }

  function renderOcrMarkdownSafe(text) {
    const lines = String(text || "").replace(/\r\n/g, "\n").split("\n");
    const out = [];
    let listType = null;
    let tableRows = [];

    const closeList = () => { if (listType) { out.push(`</${listType}>`); listType = null; } };
    const flushTable = () => {
      if (!tableRows.length) return;
      const bodyRows = tableRows.filter((row) => !row.every((c) => /^:?-{2,}:?$/.test(c.trim())));
      if (!bodyRows.length) { tableRows = []; return; }
      const head = bodyRows[0];
      const rest = bodyRows.slice(1);
      const tbl = [`<table><thead><tr>${head.map((c) => `<th${isMostlyArabic(c) ? ' dir="rtl" lang="ar" class="ocr-ar"' : ""}>${formatOcrInline(c.trim())}</th>`).join("")}</tr></thead>`];
      if (rest.length) {
        tbl.push(`<tbody>${rest.map((row) => `<tr>${row.map((c) => `<td${isMostlyArabic(c) ? ' dir="rtl" lang="ar" class="ocr-ar"' : ""}>${formatOcrInline(c.trim())}</td>`).join("")}</tr>`).join("")}</tbody>`);
      }
      tbl.push("</table>");
      out.push(tbl.join(""));
      tableRows = [];
    };

    for (const rawLine of lines) {
      const trimmed = rawLine.trim();
      if (!trimmed) { closeList(); flushTable(); continue; }

      if (/^---+\s*(Sayfa\s+\d+[^-]*)\s*---+$/i.test(trimmed)) {
        closeList(); flushTable();
        const label = trimmed.replace(/^-+\s*|\s*-+$/g, "");
        out.push(`<div class="ocr-page-sep">${html(label)}</div>`);
        continue;
      }
      if (/^---+$/.test(trimmed)) { closeList(); flushTable(); out.push("<hr />"); continue; }

      if (/^\|.+\|$/.test(trimmed)) {
        closeList();
        const cells = trimmed.slice(1, -1).split("|");
        tableRows.push(cells);
        continue;
      } else { flushTable(); }

      const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
      if (heading) {
        closeList();
        const level = heading[1].length;
        const content = heading[2].trim();
        const ar = isMostlyArabic(content) ? ' dir="rtl" lang="ar" class="ocr-ar"' : "";
        out.push(`<h${level}${ar}>${formatOcrInline(content)}</h${level}>`);
        continue;
      }

      const ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
      if (ulMatch) {
        if (listType !== "ul") { closeList(); out.push("<ul>"); listType = "ul"; }
        const content = ulMatch[1];
        out.push(`<li${isMostlyArabic(content) ? ' dir="rtl" lang="ar" class="ocr-ar"' : ""}>${formatOcrInline(content)}</li>`);
        continue;
      }

      const olMatch = trimmed.match(/^(\d+)[.)]\s+(.+)$/);
      if (olMatch) {
        if (listType !== "ol") { closeList(); out.push("<ol>"); listType = "ol"; }
        const content = olMatch[2];
        out.push(`<li${isMostlyArabic(content) ? ' dir="rtl" lang="ar" class="ocr-ar"' : ""}>${formatOcrInline(content)}</li>`);
        continue;
      }

      closeList();
      const ar = isMostlyArabic(trimmed) ? ' dir="rtl" lang="ar" class="ocr-ar"' : "";
      out.push(`<p${ar}>${formatOcrInline(trimmed)}</p>`);
    }
    closeList(); flushTable();
    return out.join("") || '<p style="opacity:.6">Önizlenecek metin henüz yok.</p>';
  }

  function loadImageFromBlob(blob) {
    return new Promise((resolve, reject) => {
      const url = URL.createObjectURL(blob);
      const img = new Image();
      img.onload = () => { URL.revokeObjectURL(url); resolve(img); };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Görsel dosyası açılamadı.")); };
      img.src = url;
    });
  }

  async function renderPreprocessedCanvas(blob, { rotation = 0, enhance = false, maxDim = 1850 } = {}, targetCanvas = null) {
    const img = await loadImageFromBlob(blob);
    const normRot = ((rotation % 360) + 360) % 360;
    const swap = normRot === 90 || normRot === 270;
    const srcW = swap ? img.naturalHeight : img.naturalWidth;
    const srcH = swap ? img.naturalWidth : img.naturalHeight;
    const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
    const dstW = Math.max(1, Math.round(srcW * scale));
    const dstH = Math.max(1, Math.round(srcH * scale));
    const canvas = targetCanvas || document.createElement("canvas");
    canvas.width = dstW;
    canvas.height = dstH;
    const ctx = canvas.getContext("2d", { willReadFrequently: enhance });
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, dstW, dstH);
    ctx.save();
    ctx.translate(dstW / 2, dstH / 2);
    ctx.rotate((normRot * Math.PI) / 180);
    const drawW = swap ? dstH : dstW;
    const drawH = swap ? dstW : dstH;
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();

    if (enhance) {
      const imgData = ctx.getImageData(0, 0, dstW, dstH);
      const d = imgData.data;
      const hist = new Uint32Array(256);
      const stride = Math.max(1, Math.floor((d.length / 4) / 60000));
      let total = 0;
      for (let i = 0; i < d.length; i += 4 * stride) {
        hist[Math.round(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2])]++;
        total++;
      }
      let acc = 0, low = 0, high = 255;
      for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc >= total * 0.02) { low = i; break; } }
      acc = 0;
      for (let i = 255; i >= 0; i--) { acc += hist[i]; if (acc >= total * 0.08) { high = i; break; } }
      if (high <= low + 20) { low = 0; high = 255; }
      const range = Math.max(1, high - low);
      for (let i = 0; i < d.length; i += 4) {
        const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
        let v = Math.max(0, Math.min(1, (lum - low) / range));
        v = v > 0.72 ? Math.min(1, v + (1 - v) * 0.55) : Math.pow(v, 1.18);
        const out = Math.round(v * 255);
        d[i] = d[i + 1] = d[i + 2] = out;
        d[i + 3] = 255;
      }
      ctx.putImageData(imgData, 0, 0);
    }
    return canvas;
  }

  async function canvasToJpegPayload(page, maxDim = 1850) {
    const canvas = await renderPreprocessedCanvas(page.blob, { rotation: page.rotation, enhance: page.enhance, maxDim });
    const dataUrl = canvas.toDataURL("image/jpeg", 0.87);
    return { dataUrl, base64: dataUrl.split(",")[1], mimeType: "image/jpeg" };
  }

  function clearOcrPages() {
    ocrState.pages.forEach((p) => { if (p.thumbUrl) { try { URL.revokeObjectURL(p.thumbUrl); } catch { /* yoksay */ } } });
    ocrState.pages = [];
    ocrState.activeIndex = 0;
    ocrState.zoom = 1;
    ocrState.uncertainPos = -1;
  }

  function setOcrProgress(percent, text, show = true) {
    const wrap = $("#ocrProgress");
    wrap.classList.toggle("hidden", !show);
    if (show) {
      $("#ocrProgressBar").style.width = `${Math.max(0, Math.min(100, percent))}%`;
      $("#ocrProgressText").textContent = text;
    }
  }

  function updateOcrBadge(mode) {
    const badge = $("#ocrEngineBadge");
    if (!badge) return;
    if (mode === "tesseract") {
      badge.textContent = "Yedek: Tesseract";
      badge.classList.add("fallback");
    } else {
      badge.textContent = cloudMode ? "Yapay zekâ OCR" : "Tarayıcı OCR";
      badge.classList.toggle("fallback", !cloudMode);
    }
  }

  function updateOcrTextStats() {
    const val = $("#ocrText").value;
    const words = val.trim() ? val.trim().split(/\s+/).length : 0;
    const uncertain = (val.match(/\[\?\]/g) || []).length;
    $("#ocrWordCount").textContent = `${words} kelime · ${val.length} karakter`;
    $("#ocrUncertainCount").textContent = String(uncertain);
    $("#ocrSave").disabled = !val.trim();
    if (ocrState.viewMode === "preview") $("#ocrPreview").innerHTML = renderOcrMarkdownSafe(val);
  }

  function updateOcrButtons() {
    const hasPages = ocrState.pages.length > 0;
    const runAll = $("#ocrRunAllBtn");
    const runOne = $("#ocrRunOneBtn");
    const cancel = $("#ocrCancelBtn");
    const tess = $("#ocrTesseractBtn");
    runAll.disabled = !hasPages || ocrState.running;
    runAll.textContent = ocrState.pages.length > 1 ? `Tümünü çevir (${ocrState.pages.length}) →` : "Metne çevir →";
    runOne.disabled = !hasPages || ocrState.running;
    runOne.classList.toggle("hidden", ocrState.pages.length <= 1);
    tess.disabled = !hasPages || ocrState.running;
    cancel.classList.toggle("hidden", !ocrState.running);
    $("#ocrAddFileBtn").disabled = ocrState.running;
    $("#ocrPrevPage").disabled = ocrState.activeIndex <= 0;
    $("#ocrNextPage").disabled = ocrState.activeIndex >= ocrState.pages.length - 1;
    $("#ocrRotateLeft").disabled = !hasPages;
    $("#ocrRotateRight").disabled = !hasPages;
    $("#ocrEnhanceToggle").disabled = !hasPages;
    $("#ocrZoomIn").disabled = !hasPages;
    $("#ocrZoomOut").disabled = !hasPages;
    $("#ocrZoomReset").disabled = !hasPages;
  }

  function renderOcrPageStrip() {
    const strip = $("#ocrPageStrip");
    if (ocrState.pages.length === 0) { strip.classList.add("hidden"); strip.innerHTML = ""; return; }
    strip.classList.remove("hidden");
    const statusLabel = { pending: "Hazır", processing: "Okunuyor…", done: "Okundu", error: "Hata" };
    strip.innerHTML = ocrState.pages.map((page, index) => `
      <div class="ocr-thumb ${index === ocrState.activeIndex ? "active" : ""}" data-ocr-select="${index}">
        <img src="${html(page.thumbUrl)}" alt="${html(page.title)}" />
        <div class="ocr-thumb-meta">
          <strong>${index + 1}. ${html(page.title)}</strong>
          <span class="${html(page.status)}">${html(statusLabel[page.status] || "Hazır")}</span>
        </div>
        <div class="ocr-thumb-actions">
          ${index > 0 ? `<button type="button" class="ocr-thumb-btn" data-ocr-move="${index}:-1" title="Sola al">‹</button>` : ""}
          ${index < ocrState.pages.length - 1 ? `<button type="button" class="ocr-thumb-btn" data-ocr-move="${index}:1" title="Sağa al">›</button>` : ""}
          <button type="button" class="ocr-thumb-btn del" data-ocr-remove="${index}" title="Sayfayı çıkar">×</button>
        </div>
      </div>`).join("");
  }

  async function renderActiveOcrCanvas() {
    const canvas = $("#ocrPreviewCanvas");
    const empty = $("#ocrImageEmpty");
    const page = ocrState.pages[ocrState.activeIndex];
    if (!page) {
      canvas.classList.add("hidden");
      empty.classList.remove("hidden");
      $("#ocrPageCounter").textContent = "0 / 0";
      $("#ocrEnhanceToggle").checked = false;
      updateOcrButtons();
      return;
    }
    empty.classList.add("hidden");
    canvas.classList.remove("hidden");
    $("#ocrPageCounter").textContent = `${ocrState.activeIndex + 1} / ${ocrState.pages.length}`;
    $("#ocrEnhanceToggle").checked = Boolean(page.enhance);
    try {
      await renderPreprocessedCanvas(page.blob, { rotation: page.rotation, enhance: page.enhance, maxDim: 1500 }, canvas);
      applyOcrZoom();
    } catch (failure) {
      $("#ocrError").textContent = failure.message || "Önizleme çizilemedi.";
    }
    updateOcrButtons();
  }

  function applyOcrZoom() {
    const canvas = $("#ocrPreviewCanvas");
    if (ocrState.zoom <= 1.01) {
      canvas.style.width = "auto";
      canvas.style.maxWidth = "100%";
      $("#ocrZoomReset").textContent = "100%";
    } else {
      canvas.style.maxWidth = "none";
      canvas.style.width = `${Math.round(ocrState.zoom * 100)}%`;
      $("#ocrZoomReset").textContent = `${Math.round(ocrState.zoom * 100)}%`;
    }
  }

  function setOcrViewMode(mode) {
    ocrState.viewMode = mode;
    const isPreview = mode === "preview";
    $("#ocrTabEdit").classList.toggle("active", !isPreview);
    $("#ocrTabPreview").classList.toggle("active", isPreview);
    $("#ocrText").classList.toggle("hidden", isPreview);
    $("#ocrPreview").classList.toggle("hidden", !isPreview);
    if (isPreview) $("#ocrPreview").innerHTML = renderOcrMarkdownSafe($("#ocrText").value);
  }

  function defaultOcrTitle() {
    if (ocrState.pages.length === 1) return `Metin: ${ocrState.pages[0].title}`;
    const course = courseFor(state.selectedCourse || ocrState.pages[0]?.courseId);
    return ocrState.pages.length > 1
      ? `Metin: ${course?.title || "Ders notları"} (${ocrState.pages.length} sayfa)`
      : "";
  }

  function assembleOcrText() {
    if (ocrState.pages.length === 1) return ocrState.pages[0].text || "";
    return ocrState.pages
      .map((page, index) => page.text ? `--- Sayfa ${index + 1}: ${page.title} ---\n\n${page.text}` : "")
      .filter(Boolean)
      .join("\n\n");
  }

  async function callEdgeFunctionOcr(page, { language, mode, courseTitle, signal }) {
    if (!cloudMode) throw new Error("Bulut modu kapalı. Yedek Tesseract OCR kullanabilirsin.");
    if (!state.session?.access_token) throw new Error("Önce adını ve soyadını yazıp giriş yapmalısın.");
    if (state.session.expires_at && Date.now() > state.session.expires_at - 30000) await refreshSession();
    const { base64, mimeType } = await canvasToJpegPayload(page, 1850);
    const response = await fetch(`${supabaseUrl}/functions/v1/smart-task`, {
      method: "POST",
      signal,
      headers: {
        apikey: supabaseKey,
        Authorization: `Bearer ${state.session.access_token}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ imageBase64: base64, mimeType, language, mode, courseTitle })
    });
    const raw = await response.text();
    let data = {};
    if (raw) { try { data = JSON.parse(raw); } catch { data = { error: raw }; } }
    if (!response.ok) {
      if (response.status === 404) {
        throw new Error("Supabase 'smart-task' Edge Function henüz kurulmamış görünüyor. Kurulum tamamlanana kadar 'Yedek: Tesseract' butonunu kullanabilirsin.");
      }
      throw new Error(data.error || data.message || `Okuma başarısız (${response.status}).`);
    }
    return String(data.text || "").trim();
  }

  async function callTesseractOcr(page, language, onProgress) {
    await loadExternalScript("https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js", () => Boolean(window.Tesseract));
    const langMap = { auto: "tur+ara", "tr-ar": "tur+ara", tr: "tur", ar: "ara" };
    const { dataUrl } = await canvasToJpegPayload(page, 1900);
    const { data } = await window.Tesseract.recognize(dataUrl, langMap[language] || "tur+ara", {
      logger: (message) => {
        if (message.status === "recognizing text" && onProgress) onProgress(Math.round((message.progress || 0) * 100));
      }
    });
    return (data?.text || "").trim();
  }

  async function runOcrPages(indices, engine = "edge") {
    if (!indices.length || ocrState.running) return;
    ocrState.running = true;
    ocrState.abortController = new AbortController();
    $("#ocrError").textContent = "";
    updateOcrBadge(engine);
    updateOcrButtons();

    const language = $("#ocrLanguage").value;
    const mode = $("#ocrMode").value;
    const courseTitle = courseFor(state.selectedCourse || ocrState.pages[0]?.courseId)?.title || "";
    const errors = [];

    try {
      for (let step = 0; step < indices.length; step++) {
        if (ocrState.abortController.signal.aborted) break;
        const pageIndex = indices[step];
        const page = ocrState.pages[pageIndex];
        page.status = "processing";
        page.error = "";
        ocrState.activeIndex = pageIndex;
        renderOcrPageStrip();
        await renderActiveOcrCanvas();

        const basePercent = Math.round((step / indices.length) * 100);
        setOcrProgress(basePercent + 4, engine === "edge"
          ? `Yapay zekâ okuyor… (${step + 1}/${indices.length}) ${page.title}`
          : `Tesseract okuyor… (${step + 1}/${indices.length}) %0`);

        try {
          const text = engine === "edge"
            ? await callEdgeFunctionOcr(page, { language, mode, courseTitle, signal: ocrState.abortController.signal })
            : await callTesseractOcr(page, language, (pct) => {
                setOcrProgress(Math.round(((step + pct / 100) / indices.length) * 100), `Tesseract okuyor… (${step + 1}/${indices.length}) %${pct}`);
              });
          page.text = text;
          page.status = text ? "done" : "error";
          if (!text) errors.push(`${page.title}: metin bulunamadı`);
        } catch (failure) {
          if (failure.name === "AbortError") break;
          page.status = "error";
          page.error = failure.message || "Okuma başarısız.";
          errors.push(`${page.title}: ${page.error}`);
        }
        renderOcrPageStrip();
        $("#ocrText").value = assembleOcrText();
        updateOcrTextStats();
      }

      if (ocrState.abortController.signal.aborted) {
        setOcrProgress(0, "İşlem iptal edildi.", false);
        showToast("Metin okuma iptal edildi.", "error");
      } else {
        setOcrProgress(100, errors.length ? "Bazı sayfalarda uyarı var." : "Tamamlandı! Sağdan metni kontrol edebilirsin.");
        if (errors.length) {
          $("#ocrError").textContent = errors.join(" · ");
        } else {
          setOcrViewMode("preview");
          if (window.innerWidth <= 860) setOcrMobilePane("text");
          showToast(indices.length > 1 ? `${indices.length} sayfa metne çevrildi.` : "El yazısı metne çevrildi.");
        }
        setTimeout(() => { if (!ocrState.running) setOcrProgress(0, "", false); }, 2600);
      }
    } finally {
      ocrState.running = false;
      ocrState.abortController = null;
      updateOcrButtons();
    }
  }

  function setOcrMobilePane(pane) {
    $("#ocrStudioGrid").dataset.mobilePane = pane;
    $$("[data-ocr-mobile-pane]").forEach((btn) => btn.classList.toggle("active", btn.dataset.ocrMobilePane === pane));
  }

  async function openOcrForSelection() {
    clearOcrPages();
    $("#ocrText").value = "";
    $("#ocrError").textContent = "";
    $("#ocrTitle").value = "";
    setOcrProgress(0, "", false);
    setOcrViewMode("edit");
    setOcrMobilePane("photo");
    updateOcrBadge(cloudMode ? "edge" : "tesseract");

    const selectedMaterials = [...state.selectedIds]
      .map((materialId) => state.materials.find((item) => item.id === materialId))
      .filter(Boolean);
    const ocrMaterials = selectedMaterials.filter(isOcrMaterial);
    if (selectedMaterials.length > 0 && ocrMaterials.length === 0) {
      showToast("El yazısını metne çevirmek için JPG, PNG, WebP veya PDF seç.", "error");
      return;
    }
    if (selectedMaterials.length > ocrMaterials.length) {
      showToast("Word (.docx) dosyaları atlandı; yalnızca görsel ve PDF eklendi.");
    }

    openDialog("#ocrDialog");
    renderOcrPageStrip();
    await renderActiveOcrCanvas();
    updateOcrTextStats();

    if (ocrMaterials.length > 0) {
      const loadErrors = [];
      let truncatedNote = "";
      setOcrProgress(8, `Seçili dosya(lar) yükleniyor… (${ocrMaterials.length})`);

      for (const material of ocrMaterials) {
        const remaining = MAX_OCR_PAGES - ocrState.pages.length;
        if (remaining <= 0) {
          truncatedNote = `Tek seferde en fazla ${MAX_OCR_PAGES} sayfa eklenebilir.`;
          break;
        }
        try {
          const blob = await getMaterialBlob(material);
          if (isPdfMaterial(material)) {
            const { pages, totalPages, truncated } = await pdfBlobToOcrPages(blob, {
              title: material.title,
              courseId: material.course_id,
              materialId: material.id,
              maxPages: remaining,
              onProgress: (pageNum, limit, total) => {
                const pct = Math.round((pageNum / limit) * 100);
                setOcrProgress(pct, `PDF sayfaya çevriliyor… (${pageNum}/${total}) ${material.title}`);
              }
            });
            ocrState.pages.push(...pages);
            if (truncated) {
              truncatedNote = `${material.title} ${totalPages} sayfa; sınır nedeniyle ilk ${pages.length} sayfa eklendi.`;
            }
          } else {
            ocrState.pages.push({
              uid: id(),
              title: material.title,
              courseId: material.course_id,
              materialId: material.id,
              blob,
              thumbUrl: URL.createObjectURL(blob),
              rotation: 0,
              enhance: false,
              text: "",
              status: "pending",
              error: ""
            });
          }
        } catch (failure) {
          const msg = failure?.name === "PasswordException"
            ? "Şifreli PDF okunamıyor."
            : (failure.message || "Dosya hazırlanamadı.");
          loadErrors.push(`${material.title}: ${msg}`);
        }
      }

      setOcrProgress(0, "", false);
      if (loadErrors.length || truncatedNote) {
        $("#ocrError").textContent = [...loadErrors, truncatedNote].filter(Boolean).join(" · ");
      }
      $("#ocrTitle").value = defaultOcrTitle();
      renderOcrPageStrip();
      await renderActiveOcrCanvas();
    }
  }

  async function addLocalOcrFiles(fileList) {
    const isPdfFile = (file) => file.type === "application/pdf" || /\.pdf$/i.test(file.name);
    const isImgFile = (file) => /^image\/(png|jpeg|webp)$/i.test(file.type) || /\.(png|jpe?g|webp)$/i.test(file.name);
    const files = [...(fileList || [])].filter((file) => isImgFile(file) || isPdfFile(file));
    if (!files.length) { showToast("Lütfen JPG, PNG, WebP veya PDF dosyası seç.", "error"); return; }
    if (MAX_OCR_PAGES - ocrState.pages.length <= 0) {
      showToast(`Tek seferde en fazla ${MAX_OCR_PAGES} sayfa eklenebilir.`, "error");
      return;
    }

    const firstNewIndex = ocrState.pages.length;
    const loadErrors = [];
    let truncatedNote = "";
    $("#ocrAddFileBtn").disabled = true;

    try {
      for (const file of files) {
        const remaining = MAX_OCR_PAGES - ocrState.pages.length;
        if (remaining <= 0) {
          truncatedNote = `Tek seferde en fazla ${MAX_OCR_PAGES} sayfa eklenebilir.`;
          break;
        }
        const cleanTitle = file.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " ").slice(0, 60) || "Sayfa";
        if (isPdfFile(file)) {
          try {
            const { pages, totalPages, truncated } = await pdfBlobToOcrPages(file, {
              title: cleanTitle,
              courseId: state.selectedCourse || state.courses[0]?.id || null,
              materialId: null,
              maxPages: remaining,
              onProgress: (pageNum, limit, total) => {
                const pct = Math.round((pageNum / limit) * 100);
                setOcrProgress(pct, `PDF sayfaya çevriliyor… (${pageNum}/${total}) ${cleanTitle}`);
              }
            });
            ocrState.pages.push(...pages);
            if (truncated) {
              truncatedNote = `${cleanTitle} ${totalPages} sayfa; sınır nedeniyle ilk ${pages.length} sayfa eklendi.`;
            }
          } catch (failure) {
            const msg = failure?.name === "PasswordException"
              ? "Şifreli PDF okunamıyor."
              : (failure.message || "PDF açılamadı.");
            loadErrors.push(`${cleanTitle}: ${msg}`);
          }
        } else {
          ocrState.pages.push({
            uid: id(),
            title: cleanTitle,
            courseId: state.selectedCourse || state.courses[0]?.id || null,
            materialId: null,
            blob: file,
            thumbUrl: URL.createObjectURL(file),
            rotation: 0,
            enhance: false,
            text: "",
            status: "pending",
            error: ""
          });
        }
      }
    } finally {
      setOcrProgress(0, "", false);
      $("#ocrAddFileBtn").disabled = ocrState.running;
    }

    if (loadErrors.length || truncatedNote) {
      $("#ocrError").textContent = [...loadErrors, truncatedNote].filter(Boolean).join(" · ");
    } else {
      $("#ocrError").textContent = "";
    }
    if (!$("#ocrTitle").value.trim()) $("#ocrTitle").value = defaultOcrTitle();
    if (ocrState.pages.length > firstNewIndex) ocrState.activeIndex = firstNewIndex;
    renderOcrPageStrip();
    await renderActiveOcrCanvas();
  }

  function findNextUncertain() {
    const textarea = $("#ocrText");
    const val = textarea.value;
    if (!val.includes("[?]")) { showToast("Kontrol bekleyen [?] işareti kalmadı."); return; }
    if (ocrState.viewMode !== "edit") setOcrViewMode("edit");
    const startFrom = Math.max(0, ocrState.uncertainPos + 1);
    let idx = val.indexOf("[?]", startFrom);
    if (idx === -1) idx = val.indexOf("[?]", 0);
    ocrState.uncertainPos = idx;
    textarea.focus();
    textarea.setSelectionRange(idx, idx + 3);
    const linesBefore = val.slice(0, idx).split("\n").length;
    textarea.scrollTop = Math.max(0, (linesBefore - 4) * 25);
  }

  function insertTextAtCursor(snippet) {
    if (ocrState.viewMode !== "edit") setOcrViewMode("edit");
    const textarea = $("#ocrText");
    const start = textarea.selectionStart ?? textarea.value.length;
    const end = textarea.selectionEnd ?? start;
    const prefix = start > 0 && textarea.value[start - 1] !== "\n" ? "\n" : "";
    textarea.value = textarea.value.slice(0, start) + prefix + snippet + textarea.value.slice(end);
    textarea.focus();
    const caret = start + prefix.length + snippet.length;
    textarea.setSelectionRange(caret, caret);
    updateOcrTextStats();
  }

  function printOcrDocument() {
    const text = $("#ocrText").value.trim();
    if (!text) { $("#ocrError").textContent = "Yazdırılacak metin henüz yok."; return; }
    const title = ($("#ocrTitle").value.trim() || defaultOcrTitle() || "Ders Notu");
    const courseTitle = courseFor(state.selectedCourse || ocrState.pages[0]?.courseId)?.title || "İlahiyat Ders Havuzu";
    const win = window.open("", "_blank");
    if (!win) { showToast("Tarayıcı yeni pencereyi engelledi. Açılır pencereye izin verip tekrar dene.", "error"); return; }
    const docHtml = `<!doctype html><html lang="tr"><head><meta charset="utf-8" /><title>${html(title)}</title>
      <link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;700&family=Noto+Naskh+Arabic:wght@400;600;700&display=swap" rel="stylesheet" />
      <style>
        @page { size: A4; margin: 16mm 15mm; }
        body { font-family: "DM Sans", "Noto Naskh Arabic", Arial, sans-serif; color: #19241d; line-height: 1.75; font-size: 11.5pt; margin: 0; padding: 0; }
        .doc-head { border-bottom: 1.5px solid #2f5744; padding-bottom: 10px; margin-bottom: 16px; }
        .doc-eyebrow { font-size: 8pt; font-weight: 700; letter-spacing: 1.2px; color: #477760; }
        .doc-title { font-size: 17pt; font-weight: 700; margin: 4px 0 3px; color: #1d3629; }
        .doc-meta { font-size: 8.5pt; color: #647368; }
        h1 { font-size: 14pt; color: #1d3629; margin: 14px 0 6px; border-bottom: 1px solid #d8e0d8; padding-bottom: 3px; }
        h2 { font-size: 12.5pt; color: #244535; margin: 12px 0 5px; break-after: avoid; }
        h3 { font-size: 11.5pt; color: #2b4d3c; margin: 10px 0 4px; break-after: avoid; }
        p { margin: 0 0 8px; }
        ul, ol { margin: 0 0 10px; padding-inline-start: 20px; }
        li { margin: 2px 0; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0; font-size: 10pt; break-inside: avoid; }
        th, td { border: 1px solid #cbd6cc; padding: 5px 7px; text-align: start; }
        th { background: #eff4f0; font-weight: 700; }
        .ocr-ar { font-family: "Noto Naskh Arabic", Arial, sans-serif; font-size: 14pt; line-height: 2.05; text-align: right; }
        .ocr-ar-inline { font-family: "Noto Naskh Arabic", Arial, sans-serif; font-size: 1.12em; unicode-bidi: isolate; }
        .ocr-page-sep { margin: 14px 0 8px; font-size: 8.5pt; font-weight: 700; color: #477760; border-top: 1px dashed #c8d4c8; padding-top: 6px; break-before: auto; }
        .ocr-uncertain { text-decoration: underline dotted #b57b00; background: none; color: #7a5200; font-weight: 700; }
        hr { border: 0; border-top: 1px dashed #cad4cb; margin: 12px 0; }
      </style></head><body>
      <header class="doc-head"><div class="doc-eyebrow">İLİMLİK · ${html(courseTitle.toLocaleUpperCase("tr-TR"))}</div><div class="doc-title">${html(title)}</div><div class="doc-meta">${html(currentUserDisplayName())} · ${html(formatDate(new Date().toISOString()))} · Orijinal el yazısı ayrıca korunur</div></header>
      <main>${renderOcrMarkdownSafe(text)}</main>
      <script>document.fonts.ready.then(() => setTimeout(() => window.print(), 250));</script>
      </body></html>`;
    win.document.open();
    win.document.write(docHtml);
    win.document.close();
  }

  function downloadOcrTxt() {
    const text = $("#ocrText").value.trim();
    if (!text) { $("#ocrError").textContent = "İndirilecek metin henüz yok."; return; }
    const title = ($("#ocrTitle").value.trim() || defaultOcrTitle() || "el-yazisi-notu").replace(/[\\/:*?"<>|]+/g, "-");
    const blob = new Blob(["\uFEFF" + text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `${title}.txt`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  async function textToPdfBytes(text, meta = {}) {
    await loadExternalScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas-next/1.8.0/html2canvas.min.js", () => typeof window.html2canvas === "function");
    const PDFDocument = await ensurePdfLib();
    const pageWidthCss = 794, pageHeightCss = 1123;
    const padX = 56, padTop = 52, padBottom = 56;
    const maxContentHeight = pageHeightCss - padTop - padBottom;

    const measureHost = document.createElement("div");
    measureHost.style.cssText = `position:fixed;left:-14000px;top:0;width:${pageWidthCss - padX * 2}px;box-sizing:border-box;font-family:"DM Sans","Noto Naskh Arabic","Noto Sans Arabic",Arial,sans-serif;font-size:14.5px;line-height:1.78;color:#1a241d;background:#fff;`;
    measureHost.innerHTML = `
      <style>
        .pdf-doc-head { border-bottom: 2px solid #2f5744; padding-bottom: 12px; margin-bottom: 18px; }
        .pdf-eyebrow { font-size: 9px; font-weight: 700; letter-spacing: 1.3px; color: #477760; }
        .pdf-title { font-size: 22px; font-weight: 700; margin: 5px 0 4px; color: #1d3629; line-height: 1.3; }
        .pdf-meta { font-size: 10px; color: #647368; }
        h1 { font-size: 18px; color: #1d3629; margin: 16px 0 7px; border-bottom: 1px solid #d8e0d8; padding-bottom: 4px; }
        h2 { font-size: 16px; color: #244535; margin: 14px 0 6px; }
        h3 { font-size: 14.5px; color: #2b4d3c; margin: 12px 0 4px; }
        p { margin: 0 0 10px; }
        ul, ol { margin: 0 0 10px; padding-inline-start: 22px; }
        li { margin: 3px 0; }
        table { width: 100%; border-collapse: collapse; margin: 10px 0 12px; font-size: 12px; }
        th, td { border: 1px solid #cbd6cc; padding: 6px 8px; text-align: start; }
        th { background: #eff4f0; font-weight: 700; }
        .ocr-ar { font-family: "Noto Naskh Arabic","Noto Sans Arabic",Arial,sans-serif; font-size: 18px; line-height: 2.05; text-align: right; }
        .ocr-ar-inline { font-family: "Noto Naskh Arabic","Noto Sans Arabic",Arial,sans-serif; font-size: 1.12em; unicode-bidi: isolate; }
        .ocr-page-sep { margin: 14px 0 8px; padding: 3px 10px; border-radius: 999px; background: #edf3ee; color: #476852; font-size: 10px; font-weight: 700; display: inline-block; }
        .ocr-uncertain { background: #fff0c2; color: #7a5200; padding: 0 3px; border-radius: 3px; font-weight: 700; }
        hr { border: 0; border-top: 1px dashed #cad4cb; margin: 12px 0; }
      </style>
      <div class="pdf-doc-head">
        <div class="pdf-eyebrow">İLİMLİK · ${html((meta.courseTitle || "DERS NOTU").toLocaleUpperCase("tr-TR"))}</div>
        <div class="pdf-title">${html(meta.title || "Ders Notu")}</div>
        <div class="pdf-meta">${html(meta.uploader || "Öğrenci")} · ${html(formatDate(new Date().toISOString()))}</div>
      </div>
      ${renderOcrMarkdownSafe(text)}`;
    document.body.append(measureHost);

    const pagesEls = [];
    try {
      await document.fonts.ready;
      const blocks = [...measureHost.children].filter((el) => el.tagName !== "STYLE");
      let currentPage = [];
      let usedHeight = 0;

      for (const el of blocks) {
        const style = getComputedStyle(el);
        const h = el.getBoundingClientRect().height + parseFloat(style.marginTop || "0") + parseFloat(style.marginBottom || "0");
        if (currentPage.length > 0 && usedHeight + h > maxContentHeight) {
          pagesEls.push(currentPage);
          currentPage = [];
          usedHeight = 0;
        }
        currentPage.push(el.cloneNode(true));
        usedHeight += h;
      }
      if (currentPage.length > 0) pagesEls.push(currentPage);

      const styleNode = measureHost.querySelector("style");
      const documentPdf = await PDFDocument.create();
      const pageWidthPdf = 595.28, pageHeightPdf = 841.89;

      for (let i = 0; i < pagesEls.length; i++) {
        const pageDiv = document.createElement("div");
        pageDiv.style.cssText = `position:fixed;left:-14000px;top:0;width:${pageWidthCss}px;height:${pageHeightCss}px;box-sizing:border-box;padding:${padTop}px ${padX}px ${padBottom}px;background:#fff;color:#1a241d;font-family:"DM Sans","Noto Naskh Arabic","Noto Sans Arabic",Arial,sans-serif;font-size:14.5px;line-height:1.78;overflow:hidden;`;
        if (styleNode) pageDiv.append(styleNode.cloneNode(true));
        pagesEls[i].forEach((node) => pageDiv.append(node));
        const footer = document.createElement("div");
        footer.style.cssText = `position:absolute;left:${padX}px;right:${padX}px;bottom:22px;display:flex;justify-content:space-between;font-size:9.5px;color:#7e8b80;border-top:1px solid #e7ece7;padding-top:6px;`;
        footer.innerHTML = `<span>İlimlik · ${html(meta.courseTitle || "İlahiyat Ders Havuzu")}</span><span>Sayfa ${i + 1} / ${pagesEls.length}</span>`;
        pageDiv.append(footer);
        document.body.append(pageDiv);
        try {
          const canvas = await window.html2canvas(pageDiv, { scale: 2, width: pageWidthCss, height: pageHeightCss, windowWidth: pageWidthCss, windowHeight: pageHeightCss, backgroundColor: "#ffffff", useCORS: false, logging: false });
          const image = await documentPdf.embedJpg(canvas.toDataURL("image/jpeg", 0.92));
          const pdfPage = documentPdf.addPage([pageWidthPdf, pageHeightPdf]);
          pdfPage.drawImage(image, { x: 0, y: 0, width: pageWidthPdf, height: pageHeightPdf });
        } finally {
          pageDiv.remove();
        }
      }
      return await documentPdf.save();
    } finally {
      measureHost.remove();
    }
  }

  async function saveOcrPdf() {
    if (cloudMode && !state.session) { openAuthDialog(); return; }
    const text = $("#ocrText").value.trim();
    if (!text) { $("#ocrError").textContent = "Kaydedilecek metin yok."; return; }
    const targetCourseId = state.selectedCourse || ocrState.pages.find((p) => p.courseId)?.courseId || state.courses[0]?.id;
    if (!targetCourseId) { $("#ocrError").textContent = "Önce bir ders seçilmeli."; return; }
    const course = courseFor(targetCourseId);
    const title = ($("#ocrTitle").value.trim() || defaultOcrTitle() || "El yazısı metni").slice(0, 120);
    const button = $("#ocrSave");
    const prevLabel = button.innerHTML;
    button.disabled = true;
    button.innerHTML = "PDF hazırlanıyor…";
    $("#ocrError").textContent = "";
    try {
      const bytes = await textToPdfBytes(text, {
        title,
        courseTitle: course?.title || "Ders notu",
        uploader: currentUserDisplayName()
      });
      const sourceIds = [...new Set(ocrState.pages.map((p) => p.materialId).filter(Boolean))];
      const description = sourceIds.length
        ? `${ocrState.pages.map((p) => p.title).join(" · ")} notlarından metne çevrildi. Orijinal fotoğraflar ayrıca korunur.`
        : "El yazısı fotoğrafından metne çevrilip PDF olarak kaydedildi.";
      const file = new File([bytes], `${course?.title || "not"} - ${title}.pdf`, { type: "application/pdf" });
      await saveMaterial({ courseId: targetCourseId, title, type: "combined", description, file, sourceIds });
      closeDialogs();
      state.selectedIds.clear();
      await reloadData();
      showToast("El yazısı metni PDF olarak havuza eklendi.");
    } catch (failure) {
      $("#ocrError").textContent = failure.message || "PDF oluşturulamadı.";
    } finally {
      button.innerHTML = prevLabel;
      button.disabled = !$("#ocrText").value.trim();
    }
  }

  /* ==================== PDF BİRLEŞTİRME ==================== */
  async function mergeSelected() {
    const materials = [...state.selectedIds].map((materialId) => state.materials.find((item) => item.id === materialId)).filter(Boolean);
    if (!materials.length) return;
    const button = $("#mergeButton"); button.disabled = true; button.innerHTML = "PDF hazırlanıyor…";
    try {
      const PDFDocument = await ensurePdfLib();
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
    if (fullName.length < 3) { error.textContent = "Lütfen adını ve soyadını yaz."; return; }
    button.disabled = true; button.textContent = "Giriliyor…";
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
      closeDialogs(); await reloadData(); showToast(`Hoş geldin, ${fullName}!`);
    } catch (failure) { error.textContent = failure.message || "İşlem tamamlanamadı."; }
    finally { button.disabled = false; button.textContent = "Havuza gir →"; }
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
      const currentName = currentUserDisplayName();
      $("#infoTitle").textContent = "Adın ve oturumun";
      const content = $("#infoCopy"); content.innerHTML = "";
      const p = document.createElement("p"); p.textContent = `${currentName} adıyla paylaşılan havuza bağlısın.`;
      const note = document.createElement("p"); note.style.cssText = "font-size:0.86rem;opacity:0.75;margin-top:8px;";
      note.textContent = "Çıkış yaparsan bu cihazdaki oturum sıfırlanır; yeniden girdiğinde daha önce yüklediğin notları silme yetkin kalmaz (notlar havuzda durmaya devam eder).";
      const actions = document.createElement("div"); actions.style.cssText = "display:flex;gap:10px;flex-wrap:wrap;margin-top:14px;";
      const renameButton = document.createElement("button"); renameButton.className = "button button-outline"; renameButton.textContent = "Adı değiştir";
      renameButton.addEventListener("click", async () => {
        const nextName = prompt("Yeni ad soyad:", currentName);
        if (!nextName?.trim()) return;
        const cleanName = nextName.trim().slice(0, 80);
        if (cleanName.length < 3) { showToast("Lütfen adını ve soyadını yaz.", "error"); return; }
        try {
          const updated = await authFetch("/auth/v1/user", { method: "PUT", headers: { "content-type": "application/json" }, body: JSON.stringify({ data: { display_name: cleanName } }) });
          const nextUser = updated?.id ? updated : (updated?.user || { ...state.session.user, user_metadata: { ...(state.session.user?.user_metadata || {}), display_name: cleanName } });
          saveSession({ ...state.session, user: nextUser }); saveProfile({ name: cleanName });
          closeDialogs(); render(); showToast("Görünen ad güncellendi.");
        } catch (failure) { showToast(failure.message || "Ad güncellenemedi.", "error"); }
      });
      const logoutButton = document.createElement("button"); logoutButton.className = "button button-outline"; logoutButton.textContent = "Çıkış yap";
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
    else if (action === "back-courses") showView("courses");
    else if (action === "upload") openUploadDialog();
    else if (action === "add-course") openCourseDialog();
    else if (action === "profile") profileAction();
    else if (action === "toggle-menu") $("#sidebar").classList.toggle("open");
    else if (action === "close-dialog") closeDialogs();
    else if (action === "help") openInfo("Nasıl çalışır?", cloudMode ? "PDF, Word (.docx) veya el yazısı fotoğrafı yükle. Ders sayfasında bir veya birden fazla el yazısı görselini 'El yazısını metne çevir' stüdyosunda döndürüp netleştirebilir, Türkçe/Arapça olarak metne çevirip kontrol ettikten sonra seçilebilir PDF veya havuz PDF'i olarak kaydedebilirsin. Orijinal dosyalar ayrı kalır." : "Bu yerel demo, eklediğin notları yalnızca bu tarayıcıda saklar. PDF, Word (.docx) veya el yazısı fotoğrafı yükleyebilir; görselleri metne çevirebilir ya da PDF'de birleştirebilirsin.");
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
    $("#ocrAddFileBtn").addEventListener("click", () => $("#ocrAddFiles").click());
    $("#ocrAddFiles").addEventListener("change", (event) => { addLocalOcrFiles(event.target.files); event.target.value = ""; });
    $("#ocrRunAllBtn").addEventListener("click", () => runOcrPages(ocrState.pages.map((_, i) => i), "edge"));
    $("#ocrRunOneBtn").addEventListener("click", () => runOcrPages([ocrState.activeIndex], "edge"));
    $("#ocrTesseractBtn").addEventListener("click", () => runOcrPages(ocrState.pages.map((_, i) => i), "tesseract"));
    $("#ocrCancelBtn").addEventListener("click", () => ocrState.abortController?.abort());
    $("#ocrPrevPage").addEventListener("click", () => { if (ocrState.activeIndex > 0) { ocrState.activeIndex--; renderOcrPageStrip(); renderActiveOcrCanvas(); } });
    $("#ocrNextPage").addEventListener("click", () => { if (ocrState.activeIndex < ocrState.pages.length - 1) { ocrState.activeIndex++; renderOcrPageStrip(); renderActiveOcrCanvas(); } });
    $("#ocrRotateLeft").addEventListener("click", () => { const p = ocrState.pages[ocrState.activeIndex]; if (!p) return; p.rotation = (p.rotation - 90 + 360) % 360; renderActiveOcrCanvas(); });
    $("#ocrRotateRight").addEventListener("click", () => { const p = ocrState.pages[ocrState.activeIndex]; if (!p) return; p.rotation = (p.rotation + 90) % 360; renderActiveOcrCanvas(); });
    $("#ocrEnhanceToggle").addEventListener("change", (event) => { const p = ocrState.pages[ocrState.activeIndex]; if (!p) return; p.enhance = event.target.checked; renderActiveOcrCanvas(); });
    $("#ocrZoomIn").addEventListener("click", () => { ocrState.zoom = Math.min(3, +(ocrState.zoom + 0.25).toFixed(2)); applyOcrZoom(); });
    $("#ocrZoomOut").addEventListener("click", () => { ocrState.zoom = Math.max(1, +(ocrState.zoom - 0.25).toFixed(2)); applyOcrZoom(); });
    $("#ocrZoomReset").addEventListener("click", () => { ocrState.zoom = 1; applyOcrZoom(); });
    $("#ocrTabEdit").addEventListener("click", () => setOcrViewMode("edit"));
    $("#ocrTabPreview").addEventListener("click", () => setOcrViewMode("preview"));
    $("#ocrText").addEventListener("input", updateOcrTextStats);
    $("#ocrInsertHeading").addEventListener("click", () => insertTextAtCursor("## "));
    $("#ocrInsertBullet").addEventListener("click", () => insertTextAtCursor("- "));
    $("#ocrFindUncertain").addEventListener("click", findNextUncertain);
    $("#ocrCopyBtn").addEventListener("click", async () => {
      const val = $("#ocrText").value.trim();
      if (!val) { showToast("Kopyalanacak metin yok.", "error"); return; }
      try { await navigator.clipboard.writeText(val); showToast("Metin panoya kopyalandı."); }
      catch { showToast("Pano erişimi engellendi; metni seçip Ctrl+C yap.", "error"); }
    });
    $("#ocrTxtBtn").addEventListener("click", downloadOcrTxt);
    $("#ocrPrintBtn").addEventListener("click", printOcrDocument);
    $$("[data-ocr-mobile-pane]").forEach((btn) => btn.addEventListener("click", () => setOcrMobilePane(btn.dataset.ocrMobilePane)));
    $("#ocrPageStrip").addEventListener("click", (event) => {
      const removeBtn = event.target.closest("[data-ocr-remove]");
      if (removeBtn) {
        const idx = Number(removeBtn.dataset.ocrRemove);
        const [removed] = ocrState.pages.splice(idx, 1);
        if (removed?.thumbUrl) try { URL.revokeObjectURL(removed.thumbUrl); } catch { /* yoksay */ }
        ocrState.activeIndex = Math.max(0, Math.min(ocrState.activeIndex, ocrState.pages.length - 1));
        renderOcrPageStrip(); renderActiveOcrCanvas(); return;
      }
      const moveBtn = event.target.closest("[data-ocr-move]");
      if (moveBtn) {
        const [idxStr, deltaStr] = moveBtn.dataset.ocrMove.split(":");
        const idx = Number(idxStr), target = idx + Number(deltaStr);
        if (target >= 0 && target < ocrState.pages.length) {
          [ocrState.pages[idx], ocrState.pages[target]] = [ocrState.pages[target], ocrState.pages[idx]];
          ocrState.activeIndex = target;
          renderOcrPageStrip(); renderActiveOcrCanvas();
        }
        return;
      }
      const thumb = event.target.closest("[data-ocr-select]");
      if (thumb) { ocrState.activeIndex = Number(thumb.dataset.ocrSelect); renderOcrPageStrip(); renderActiveOcrCanvas(); }
    });
    $("#ocrDialog").addEventListener("close", () => { ocrState.abortController?.abort(); });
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
