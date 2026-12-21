(() => {
  "use strict";

  const eventDates = window.ATX_EVENT_DATES;
  if (!eventDates || typeof matches !== "function" || typeof render !== "function") return;

  function centralTodayISO() {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/Chicago",
      year: "numeric",
      month: "2-digit",
      day: "2-digit"
    }).formatToParts(new Date());
    const values = Object.fromEntries(parts.map(part => [part.type, part.value]));
    return `${values.year}-${values.month}-${values.day}`;
  }

  let todayISO = centralTodayISO();
  const originalMatches = matches;

  matches = event => eventDates[event.day] >= todayISO && originalMatches(event);

  function removePastDayButtons() {
    document.querySelectorAll(".day-btn").forEach(button => {
      const day = button.dataset.value;
      if (day !== "All" && eventDates[day] < todayISO) button.remove();
    });
  }

  function refreshForNewDay() {
    const nextTodayISO = centralTodayISO();
    if (nextTodayISO === todayISO) return;
    todayISO = nextTodayISO;
    if (state.day !== "All" && eventDates[state.day] < todayISO) state.day = "All";
    removePastDayButtons();
    render();
  }

  removePastDayButtons();
  render();
  window.setInterval(refreshForNewDay, 60_000);
})();
