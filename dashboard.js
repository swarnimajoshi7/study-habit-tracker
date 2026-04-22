if (api.requireAuth()) {
  const welcomeText = document.getElementById("welcomeText");
  const logoutBtn = document.getElementById("logoutBtn");
  const sessionForm = document.getElementById("sessionForm");
  const sessionMessage = document.getElementById("sessionMessage");
  const sessionDate = document.getElementById("sessionDate");

  const todayGoal = document.getElementById("todayGoal");
  const todayStudyMinutes = document.getElementById("todayStudyMinutes");
  const adaptiveSuggestion = document.getElementById("adaptiveSuggestion");
  const yesterdayPerformance = document.getElementById("yesterdayPerformance");
  const consistencyScore = document.getElementById("consistencyScore");
  const streakCount = document.getElementById("streakCount");
  const successBadge = document.getElementById("successBadge");
  const todayProgressText = document.getElementById("todayProgressText");
  const progressPercent = document.getElementById("progressPercent");
  const progressBar = document.getElementById("progressBar");

  const user = api.getUser();
  welcomeText.textContent = user ? `Welcome, ${user.name}` : "Welcome back";
  sessionDate.valueAsDate = new Date();

  const showSessionMessage = (message, type = "success") => {
    sessionMessage.textContent = message;
    sessionMessage.className = `status-text ${type}`;
  };

  const loadDashboard = async () => {
    try {
      const [goalData, dailyData, consistencyData, streakData] = await Promise.all([
        api.request("/api/adaptive/adaptive-goal"),
        api.request("/api/study/daily-total"),
        api.request("/api/analytics/consistency-score"),
        api.request("/api/analytics/streak")
      ]);

      todayGoal.textContent = goalData.todayGoal;
      todayStudyMinutes.textContent = dailyData.totalMinutes;
      adaptiveSuggestion.textContent =
        dailyData.totalMinutes >= goalData.todayGoal
          ? "Congratulations! You hit today's adaptive goal."
          : goalData.suggestion;
      yesterdayPerformance.textContent = `${goalData.yesterdayPerformance} min`;
      consistencyScore.textContent = consistencyData.score;
      streakCount.textContent = streakData.streak;
      successBadge.textContent = dailyData.successfulDay ? "Successful" : "Not Yet";
      successBadge.style.color = dailyData.successfulDay ? "var(--success)" : "var(--warning)";
      todayProgressText.textContent = `${dailyData.totalMinutes} / ${dailyData.goalMinutes} min`;
      progressPercent.textContent = `${dailyData.progressPercent}%`;
      progressBar.style.width = `${dailyData.progressPercent}%`;
    } catch (error) {
      showSessionMessage(error.message, "error");
    }
  };

  logoutBtn.addEventListener("click", api.logout);

  sessionForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    try {
      const formData = new FormData(sessionForm);
      const payload = Object.fromEntries(formData.entries());
      const response = await api.request("/api/study/add-session", {
        method: "POST",
        body: JSON.stringify(payload)
      });

      showSessionMessage(response.message);
      sessionForm.reset();
      sessionDate.valueAsDate = new Date();
      await loadDashboard();
    } catch (error) {
      showSessionMessage(error.message, "error");
    }
  });

  loadDashboard();
}
