(function () {
  'use strict';

  const STORAGE_PLAN = 'weightLossPlan';
  const STORAGE_TRACK = 'weightLossTrack';
  const STORAGE_WEIGHT = 'weightHistory';

  const DEFAULT_DAILY_TASKS = [
    '将饮食控制在计划热量内',
    '运动至少 30 分钟',
    '喝水 8 杯以上',
    '避免宵夜与高糖饮料',
    '记录当日体重',
  ];

  const todayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const formatDate = (key) => {
    if (!key) return '';
    const [y, m, d] = key.split('-').map(Number);
    const date = new Date(y, m - 1, d);
    return date.toLocaleDateString('zh-CN', { month: 'long', day: 'numeric', year: 'numeric' });
  };

  const dateKeyToDate = (key) => {
    if (!key) return null;
    const [y, m, d] = key.split('-').map(Number);
    return new Date(y, m - 1, d);
  };

  const addDays = (dateKey, n) => {
    const d = dateKeyToDate(dateKey);
    if (!d) return null;
    d.setDate(d.getDate() + n);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  const dayIndexFromStart = (dateKey, startDateKey) => {
    const a = dateKeyToDate(startDateKey);
    const b = dateKeyToDate(dateKey);
    if (!a || !b) return null;
    const diff = Math.round((b - a) / (24 * 60 * 60 * 1000));
    return diff + 1;
  };

  const dateKeyForDayIndex = (startDateKey, dayIndex) => {
    return addDays(startDateKey, dayIndex - 1);
  };

  // 生成 N 天的每日焦点文案（按阶段）
  function buildDailyFocuses(totalDays) {
    const list = [];
    const phase1 = Math.min(7, Math.ceil(totalDays / 4));
    const phase2 = Math.ceil(totalDays / 2) - phase1;
    const phase3 = totalDays - phase1 - phase2;
    for (let i = 0; i < totalDays; i++) {
      const day = i + 1;
      if (day <= phase1) {
        list.push(`第 ${day} 天 · 适应期：调整饮食与作息，养成记录习惯。`);
      } else if (day <= phase1 + phase2) {
        list.push(`第 ${day} 天 · 习惯期：保持热量控制与每日运动，稳定减重。`);
      } else {
        list.push(`第 ${day} 天 · 巩固期：坚持到底，接近目标体重。`);
      }
    }
    return list;
  }

  // 步骤切换
  function initSteps() {
    const steps = document.querySelectorAll('.step');
    const panels = document.querySelectorAll('.panel');

    steps.forEach((btn) => {
      btn.addEventListener('click', () => {
        const step = btn.dataset.step;
        steps.forEach((s) => s.classList.remove('active'));
        panels.forEach((p) => p.classList.remove('active'));
        btn.classList.add('active');
        const panel = document.getElementById(`panel-${step === '1' ? 'plan' : step === '2' ? 'myplan' : 'track'}`);
        if (panel) panel.classList.add('active');
        if (step === '3') {
          const plan = loadPlan();
          if (plan) {
            const idx = dayIndexFromStart(todayKey(), plan.startDate);
            if (idx >= 1 && idx <= plan.totalDays) currentViewDayIndex = idx;
          }
          renderTrackHeader();
          renderTrackList();
          renderWeightForDate();
          renderWeightHistory();
        }
      });
    });
  }

  // 计算 BMR（Mifflin-St Jeor）
  function calcBMR(weight, height, age, gender) {
    if (gender === 'female') {
      return 10 * weight + 6.25 * height - 5 * age - 161;
    }
    return 10 * weight + 6.25 * height - 5 * age + 5;
  }

  // 生成计划（按天数，生成 N 个每日计划）
  function generatePlan(data) {
    const bmr = calcBMR(
      data.currentWeight,
      data.height,
      data.age,
      data.gender
    );
    const tdee = bmr * parseFloat(data.activity);
    const toLose = data.currentWeight - data.targetWeight;
    const totalDays = Math.max(7, Math.min(90, parseInt(data.days, 10) || 28));
    const dailyLossKg = toLose / totalDays;
    const deficitPerDay = (dailyLossKg * 7700);
    const targetCal = Math.round(Math.max(1200, tdee - deficitPerDay));
    const startDate = (data.startDate && data.startDate.trim()) ? data.startDate.trim() : todayKey();

    const focuses = buildDailyFocuses(totalDays);
    const dailyPlans = focuses.map((focus, i) => ({
      dayIndex: i + 1,
      focus,
      tasks: DEFAULT_DAILY_TASKS.slice(),
    }));

    const tips = [
      `每日建议摄入约 ${targetCal} 千卡，${totalDays} 天内预计减重约 ${toLose.toFixed(1)} kg。`,
      `计划从 ${formatDate(startDate)} 开始，共 ${totalDays} 天，每天都有明确任务与焦点。`,
      '优先选择高蛋白、蔬菜和粗粮，减少精制碳水和油炸食品。',
      '每天保持适量运动（如快走、慢跑、跳绳），有助提高代谢。',
      '在「每日追踪」中按天反馈完成情况并记录体重，便于回顾。',
    ];

    return {
      currentWeight: data.currentWeight,
      targetWeight: data.targetWeight,
      height: data.height,
      startDate,
      totalDays,
      targetCalories: targetCal,
      dailyLossKg,
      totalLossKg: toLose,
      dailyPlans,
      tips,
      createdAt: todayKey(),
    };
  }

  function savePlan(plan) {
    try {
      localStorage.setItem(STORAGE_PLAN, JSON.stringify(plan));
    } catch (e) {
      console.warn('保存计划失败', e);
    }
  }

  function loadPlan() {
    try {
      const raw = localStorage.getItem(STORAGE_PLAN);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return null;
    }
  }

  function renderPlanSummary(plan) {
    const summary = document.getElementById('plan-summary');
    const empty = document.getElementById('plan-empty');
    if (!plan) {
      summary.classList.add('hidden');
      empty.classList.remove('hidden');
      return;
    }
    summary.classList.remove('hidden');
    empty.classList.add('hidden');
    document.getElementById('display-calories').textContent = plan.targetCalories;
    document.getElementById('display-total-loss').textContent = plan.totalLossKg.toFixed(1);
    document.getElementById('display-days').textContent = plan.totalDays;
    const tipsEl = document.getElementById('plan-tips');
    tipsEl.innerHTML = plan.tips.map((t) => `<li>${t}</li>`).join('');

    const listEl = document.getElementById('daily-plans-list');
    if (!listEl || !plan.dailyPlans) return;
    const track = loadTrack();
    const weightEntries = loadWeightHistory();
    listEl.innerHTML = plan.dailyPlans.map((dayPlan) => {
      const dateKey = dateKeyForDayIndex(plan.startDate, dayPlan.dayIndex);
      const dayData = track[dateKey];
      const doneCount = dayData && dayData.tasks ? dayData.tasks.filter((t) => t.done).length : 0;
      const totalTasks = dayPlan.tasks.length;
      const we = weightEntries.find((e) => e.date === dateKey);
      const weightStr = we ? `${we.weight} kg` : '—';
      return `
        <div class="daily-plan-card" data-day="${dayPlan.dayIndex}">
          <div class="daily-plan-card-head">
            <span class="daily-plan-day">第 ${dayPlan.dayIndex} 天</span>
            <span class="daily-plan-date">${formatDate(dateKey)}</span>
          </div>
          <p class="daily-plan-focus">${dayPlan.focus}</p>
          <div class="daily-plan-meta">
            <span>任务 ${doneCount}/${totalTasks}</span>
            <span>体重 ${weightStr}</span>
          </div>
        </div>
      `;
    }).join('');
  }

  // 表单提交
  function initForm() {
    const form = document.getElementById('form-plan');
    const startDateInput = document.getElementById('input-start-date');
    if (startDateInput && !startDateInput.value) {
      startDateInput.value = todayKey();
    }
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const data = {
        currentWeight: parseFloat(fd.get('currentWeight'), 10),
        targetWeight: parseFloat(fd.get('targetWeight'), 10),
        height: parseFloat(fd.get('height'), 10),
        age: parseInt(fd.get('age'), 10),
        gender: fd.get('gender'),
        days: parseInt(fd.get('days'), 10) || 28,
        startDate: fd.get('startDate') || todayKey(),
        activity: fd.get('activity') || '1.375',
      };
      if (data.targetWeight >= data.currentWeight) {
        alert('目标体重应小于当前体重，请修改后再生成计划。');
        return;
      }
      const plan = generatePlan(data);
      savePlan(plan);
      renderPlanSummary(plan);
      currentViewDayIndex = 1;
      document.querySelector('.step[data-step="2"]').click();
    });
  }

  let currentViewDayIndex = 1;

  function getViewingDateKey() {
    const plan = loadPlan();
    if (!plan || !plan.startDate || !plan.totalDays) return todayKey();
    if (currentViewDayIndex < 1) currentViewDayIndex = 1;
    if (currentViewDayIndex > plan.totalDays) currentViewDayIndex = plan.totalDays;
    return dateKeyForDayIndex(plan.startDate, currentViewDayIndex);
  }

  function getTasksForDate(dateKey) {
    const plan = loadPlan();
    const all = loadTrack();
    const dayIndex = plan && plan.startDate ? dayIndexFromStart(dateKey, plan.startDate) : null;
    const taskNames = (plan && dayIndex >= 1 && dayIndex <= plan.totalDays && plan.dailyPlans[dayIndex - 1])
      ? plan.dailyPlans[dayIndex - 1].tasks
      : DEFAULT_DAILY_TASKS;
    if (!all[dateKey]) {
      all[dateKey] = { tasks: taskNames.map((name) => ({ name, done: false })) };
      saveTrack(all);
    }
    const existing = all[dateKey].tasks;
    const merged = taskNames.map((name, i) => ({
      name,
      done: existing[i] && existing[i].name === name ? existing[i].done : false,
    }));
    all[dateKey].tasks = merged;
    saveTrack(all);
    return merged;
  }

  function setTaskDone(dateKey, index, done) {
    const all = loadTrack();
    if (!all[dateKey]) all[dateKey] = { tasks: getTasksForDate(dateKey) };
    if (all[dateKey].tasks[index]) all[dateKey].tasks[index].done = done;
    saveTrack(all);
  }

  // 每日追踪数据
  function loadTrack() {
    try {
      const raw = localStorage.getItem(STORAGE_TRACK);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function saveTrack(data) {
    try {
      localStorage.setItem(STORAGE_TRACK, JSON.stringify(data));
    } catch (e) {
      console.warn('保存追踪失败', e);
    }
  }

  function renderTrackDate() {
    const dateKey = getViewingDateKey();
    const el = document.getElementById('track-date');
    if (el) el.textContent = formatDate(dateKey);
  }

  function renderTrackHeader() {
    const plan = loadPlan();
    const dateKey = getViewingDateKey();
    const totalDays = plan ? plan.totalDays : 0;
    document.getElementById('track-day-title').textContent = totalDays ? `第 ${currentViewDayIndex} 天 / 共 ${totalDays} 天` : '每日追踪';
    renderTrackDate();
    const focusEl = document.getElementById('track-focus');
    if (focusEl) {
      if (plan && plan.dailyPlans && plan.dailyPlans[currentViewDayIndex - 1]) {
        focusEl.textContent = plan.dailyPlans[currentViewDayIndex - 1].focus;
        focusEl.classList.remove('hidden');
      } else {
        focusEl.textContent = '';
        focusEl.classList.add('hidden');
      }
    }
    const progressBar = document.getElementById('progress-bar');
    const progressText = document.getElementById('track-progress-text');
    if (progressBar && progressText && totalDays > 0) {
      const pct = Math.round((currentViewDayIndex / totalDays) * 100);
      progressBar.style.width = pct + '%';
      progressText.textContent = `${currentViewDayIndex} / ${totalDays} 天`;
    }
    const prevBtn = document.getElementById('btn-prev-day');
    const nextBtn = document.getElementById('btn-next-day');
    if (prevBtn) prevBtn.disabled = !plan || currentViewDayIndex <= 1;
    if (nextBtn) nextBtn.disabled = !plan || currentViewDayIndex >= totalDays;
  }

  function renderTrackList() {
    const list = document.getElementById('track-list');
    const dateKey = getViewingDateKey();
    const tasks = getTasksForDate(dateKey);
    list.innerHTML = tasks
      .map(
        (t, i) => `
      <div class="track-item ${t.done ? 'done' : ''}" data-index="${i}">
        <input type="checkbox" id="task-${i}" ${t.done ? 'checked' : ''} />
        <label for="task-${i}">${t.name}</label>
      </div>
    `
      )
      .join('');

    list.querySelectorAll('.track-item input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', function () {
        const index = parseInt(this.closest('.track-item').dataset.index, 10);
        setTaskDone(dateKey, index, this.checked);
        const item = this.closest('.track-item');
        if (item) item.classList.toggle('done', this.checked);
      });
    });
  }

  // 体重记录
  function loadWeightHistory() {
    try {
      const raw = localStorage.getItem(STORAGE_WEIGHT);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      return [];
    }
  }

  function saveWeightHistory(entries) {
    try {
      localStorage.setItem(STORAGE_WEIGHT, JSON.stringify(entries));
    } catch (e) {
      console.warn('保存体重记录失败', e);
    }
  }

  function renderWeightForDate() {
    const dateKey = getViewingDateKey();
    const entries = loadWeightHistory();
    const entry = entries.find((e) => e.date === dateKey);
    const el = document.getElementById('weight-for-date');
    if (el) el.textContent = entry ? `当日已记录：${entry.weight} kg` : '当日尚未记录体重，可在上方填写并点击「记录」。';
  }

  function renderWeightHistory() {
    const list = document.getElementById('weight-history');
    const entries = loadWeightHistory();
    const plan = loadPlan();
    let filtered = entries;
    if (plan && plan.startDate) {
      const start = plan.startDate;
      const end = dateKeyForDayIndex(plan.startDate, plan.totalDays);
      filtered = entries.filter((e) => e.date >= start && e.date <= end);
    }
    const recent = filtered.slice(-20).reverse();
    if (recent.length === 0) {
      list.innerHTML = '<p>暂无体重记录，在「当日体重记录」中输入并点击「记录」。</p>';
      return;
    }
    list.innerHTML = recent
      .map((e) => {
        const dayIdx = plan && plan.startDate ? dayIndexFromStart(e.date, plan.startDate) : null;
        const dayLabel = dayIdx && dayIdx >= 1 && dayIdx <= plan.totalDays ? `第 ${dayIdx} 天` : '';
        return `<div class="entry"><span>${formatDate(e.date)} ${dayLabel}</span><span>${e.weight} kg</span></div>`;
      })
      .join('');
  }

  function initWeightRecord() {
    const input = document.getElementById('input-weight');
    const btn = document.getElementById('btn-record-weight');
    if (!btn || !input) return;
    btn.addEventListener('click', () => {
      const w = parseFloat(input.value, 10);
      if (!w || w < 20 || w > 200) {
        alert('请输入有效的体重（20–200 kg）。');
        return;
      }
      const entries = loadWeightHistory();
      const key = getViewingDateKey();
      const existing = entries.findIndex((e) => e.date === key);
      if (existing >= 0) entries[existing].weight = w;
      else entries.push({ date: key, weight: w });
      entries.sort((a, b) => a.date.localeCompare(b.date));
      saveWeightHistory(entries);
      input.value = '';
      renderWeightForDate();
      renderWeightHistory();
      renderPlanSummary(loadPlan());
    });
  }

  function initDayNav() {
    const plan = loadPlan();
    if (plan) {
      const today = todayKey();
      const idx = dayIndexFromStart(today, plan.startDate);
      if (idx >= 1 && idx <= plan.totalDays) currentViewDayIndex = idx;
    }
    document.getElementById('btn-prev-day')?.addEventListener('click', () => {
      if (currentViewDayIndex <= 1) return;
      currentViewDayIndex--;
      renderTrackHeader();
      renderTrackList();
      renderWeightForDate();
    });
    document.getElementById('btn-next-day')?.addEventListener('click', () => {
      const plan = loadPlan();
      if (!plan || currentViewDayIndex >= plan.totalDays) return;
      currentViewDayIndex++;
      renderTrackHeader();
      renderTrackList();
      renderWeightForDate();
    });
  }

  // 初始化
  function init() {
    initSteps();
    initForm();
    initWeightRecord();
    initDayNav();
    renderPlanSummary(loadPlan());
    renderTrackHeader();
    renderTrackList();
    renderWeightForDate();
    renderWeightHistory();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
