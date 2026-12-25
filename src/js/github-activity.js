import { calendarReveal } from "./lib/activity.js";

const githubActivity = document.querySelector("[data-github-activity]");

if (githubActivity) {
  const calendar = githubActivity.querySelector("[data-github-calendar]");
  const totalLabel = githubActivity.querySelector("[data-github-total]");
  const statusLabel = githubActivity.querySelector("[data-github-status]");
  const cacheKey = "jw-github-contributions-v1";
  const contributionsUrl =
    "https://github-contributions-api.jogruber.de/v4/dottereldesign?y=last";
  const monthFormatter = new Intl.DateTimeFormat("en-NZ", {
    month: "short",
    timeZone: "UTC",
  });
  const dateFormatter = new Intl.DateTimeFormat("en-NZ", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  const reveal = calendarReveal(githubActivity, calendar, "github", 2400);

  const parseCalendarDate = (value) => {
    const [year, month, day] = value.split("-").map(Number);
    return new Date(Date.UTC(year, month - 1, day));
  };

  const positionCalendarItem = (element, week, day) => {
    element.style.gridColumn = String(week + 2);
    element.style.gridRow = String(day + 2);
  };

  const addDayLabels = () => {
    [
      ["Mon", 1],
      ["Wed", 3],
      ["Fri", 5],
    ].forEach(([label, day]) => {
      const element = document.createElement("span");
      element.className = "github-calendar__day";
      element.textContent = label;
      element.style.gridColumn = "1";
      element.style.gridRow = String(day + 2);
      calendar.appendChild(element);
    });
  };

  const renderSkeleton = () => {
    const weekCount = 26;
    const fragment = document.createDocumentFragment();
    calendar.replaceChildren();
    calendar.style.setProperty("--week-count", String(weekCount));
    addDayLabels();

    for (let week = 0; week < weekCount; week += 1) {
      for (let day = 0; day < 7; day += 1) {
        const cell = document.createElement("i");
        cell.className = "github-calendar__cell is-loading";
        cell.setAttribute("aria-hidden", "true");
        cell.style.setProperty("--loading-delay", `${((week + day) % 11) * -90}ms`);
        positionCalendarItem(cell, week, day);
        fragment.appendChild(cell);
      }
    }

    calendar.appendChild(fragment);
  };

  let renderedEntries;

  // All five values describe the same visible weeks, including cached results.
  const updateStats = (entries) => {
    let total = 0, peak = 0, active = 0, longest = 0, current = 0;
    for (const { count } of entries) {
      total += count;
      peak = Math.max(peak, count);
      if (count > 0) active++;
      current = count > 0 ? current + 1 : 0;
      longest = Math.max(longest, current);
    }
    const days = n => `${n} ${n === 1 ? "day" : "days"}`;
    totalLabel.textContent = total.toLocaleString("en-NZ");
    githubActivity.querySelector("[data-github-peak]").textContent = peak.toLocaleString("en-NZ");
    githubActivity.querySelector("[data-github-days]").textContent = active;
    githubActivity.querySelector("[data-github-longest]").textContent = days(longest);
    githubActivity.querySelector("[data-github-current]").textContent = days(current);
    calendar.setAttribute("aria-label",
      `${totalLabel.textContent} GitHub contributions by Jamie Wilson in the last six months`);
  };

  const renderCalendar = (
    { contributions },
    {
      status = "Last six months",
    } = {},
  ) => {
    if (!Array.isArray(contributions) || contributions.length < 350) {
      throw new Error("The contribution response was incomplete.");
    }

    const yearEntries = contributions
      .filter(({ date }) => /^\d{4}-\d{2}-\d{2}$/.test(date))
      .map((entry) => ({
        count: Math.max(0, Number(entry.count) || 0),
        date: entry.date,
        level: Math.max(0, Math.min(4, Number(entry.level) || 0)),
        parsedDate: parseCalendarDate(entry.date),
      }))
      .sort((first, second) => first.parsedDate - second.parsedDate);
    const latestDate = yearEntries.at(-1)?.parsedDate;

    if (!latestDate) throw new Error("The contribution response did not contain valid dates.");

    const windowStart = new Date(latestDate);
    windowStart.setUTCDate(latestDate.getUTCDate() - latestDate.getUTCDay() - (25 * 7));
    const entries = yearEntries.filter(({ parsedDate }) => parsedDate >= windowStart);

    if (entries.length < 176) {
      throw new Error("The six-month contribution response was incomplete.");
    }

    // A live response normally covers exactly the same dates as the saved
    // snapshot. Patch changed counts in place without restarting the reveal.
    const sameDays = renderedEntries?.length === entries.length
      && entries.every((entry, index) => renderedEntries[index].date === entry.date);
    const updateCell = (cell, entry) => {
      const contributionWord = entry.count === 1 ? "contribution" : "contributions";
      cell.dataset.level = String(entry.level);
      cell.title = `${entry.count} ${contributionWord} on ${dateFormatter.format(entry.parsedDate)}`;
    };

    if (sameDays) {
      const cells = calendar.querySelectorAll("i");
      entries.forEach((entry, index) => {
        const old = renderedEntries[index];
        if (entry.count !== old.count || entry.level !== old.level) updateCell(cells[index], entry);
      });
    } else {
      const firstDayOffset = entries[0].parsedDate.getUTCDay();
      const weekCount = Math.ceil((firstDayOffset + entries.length) / 7);
      const fragment = document.createDocumentFragment();
      const monthStarts = new Map();
      calendar.replaceChildren();
      calendar.style.setProperty("--week-count", String(weekCount));
      addDayLabels();

      entries.forEach((entry, index) => {
        const position = firstDayOffset + index;
        const week = Math.floor(position / 7);
        const day = position % 7;
        const monthKey = `${entry.parsedDate.getUTCFullYear()}-${entry.parsedDate.getUTCMonth()}`;

        if (!monthStarts.has(monthKey)) {
          monthStarts.set(monthKey, {
            label: monthFormatter.format(entry.parsedDate).slice(0, 3),
            week,
          });
        }

        const cell = document.createElement("i");
        cell.className = "github-calendar__cell";
        cell.setAttribute("aria-hidden", "true");
        updateCell(cell, entry);
        positionCalendarItem(cell, week, day);
        fragment.appendChild(cell);
      });

      // A partial week at either end can cover a seventh calendar month.
      // Keep the six newest labels and fit the last one inside the grid.
      [...monthStarts.values()].slice(-6).forEach(({ label, week }) => {
        const month = document.createElement("span");
        month.className = "github-calendar__month";
        month.textContent = label;
        month.style.gridColumn = String(week + 2);
        if (week === weekCount - 1) month.style.justifySelf = "end";
        else if (week === weekCount - 2) month.style.justifySelf = "center";
        month.style.gridRow = "1";
        fragment.appendChild(month);
      });

      calendar.appendChild(fragment);
      reveal(firstDayOffset);
    }
    renderedEntries = entries;

    updateStats(entries);
    statusLabel.textContent = status;
    githubActivity.classList.remove("is-error", "is-stale");
    githubActivity.classList.add("is-ready");
  };

  const readCachedActivity = () => {
    try {
      const cached = JSON.parse(window.localStorage.getItem(cacheKey));
      if (!cached?.data || !Array.isArray(cached.data.contributions)) return null;
      return cached;
    } catch {
      return null;
    }
  };

  const writeCachedActivity = (data) => {
    try {
      window.localStorage.setItem(cacheKey, JSON.stringify({
        data,
        savedAt: Date.now(),
      }));
    } catch {
      // The live calendar still works when storage is disabled or full.
    }
  };

  const renderUnavailableCalendar = () => {
    if (!calendar.querySelector(".github-calendar__cell")) renderSkeleton();
    calendar.querySelectorAll(".github-calendar__cell").forEach((cell) => {
      cell.classList.remove("is-loading", "is-reveal-ready");
      cell.dataset.level = "0";
    });
    calendar.setAttribute("aria-label", "GitHub contribution calendar awaiting a live update");
    statusLabel.textContent = "Live update unavailable · calendar retained";
    githubActivity.classList.remove("is-error");
    githubActivity.classList.add("is-ready", "is-stale");
  };

  const markCachedCalendarStale = () => {
    statusLabel.textContent = "Saved GitHub activity · live update unavailable";
    githubActivity.classList.remove("is-error");
    githubActivity.classList.add("is-ready", "is-stale");
  };

  const fetchGithubActivity = async () => {
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 10000);
    try {
      const response = await fetch(contributionsUrl, {
        headers: { Accept: "application/json" },
        referrerPolicy: "no-referrer",
        signal: controller.signal,
      });
      if (!response.ok) throw new Error(`Contribution request failed: ${response.status}`);
      return await response.json();
    } finally {
      window.clearTimeout(timeout);
    }
  };

  const wait = (duration) => new Promise((resolve) => window.setTimeout(resolve, duration));

  const fetchGithubActivityWithRetry = async (attempts = 2) => {
    let lastError;

    for (let attempt = 0; attempt < attempts; attempt += 1) {
      try {
        return await fetchGithubActivity();
      } catch (error) {
        lastError = error;
        if (attempt < attempts - 1) await wait(650 * (attempt + 1));
      }
    }

    throw lastError;
  };

  const loadGithubActivity = async () => {
    statusLabel.textContent = "Updating…";
    const cachedActivity = readCachedActivity();
    let hasCachedCalendar = false;

    if (cachedActivity) {
      try {
        renderCalendar(cachedActivity.data, {
          status: "Saved activity · updating…",
        });
        hasCachedCalendar = true;
      } catch {
        try {
          window.localStorage.removeItem(cacheKey);
        } catch {
          // Ignore unavailable storage and continue with the live request.
        }
      }
    }

    // The fixed grid already reserves its height. Avoid creating and animating
    // 182 placeholders when the response arrives within a few frames.
    const skeleton = !hasCachedCalendar
      ? window.setTimeout(renderSkeleton, 180)
      : null;

    try {
      const freshActivity = await fetchGithubActivityWithRetry();
      renderCalendar(freshActivity);
      writeCachedActivity(freshActivity);
    } catch {
      if (hasCachedCalendar) {
        markCachedCalendarStale();
      } else {
        renderUnavailableCalendar();
      }
    } finally {
      window.clearTimeout(skeleton);
    }
  };

  loadGithubActivity();
}
