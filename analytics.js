if (api.requireAuth()) {
  const welcomeText = document.getElementById("welcomeText");
  const logoutBtn = document.getElementById("logoutBtn");
  const bestDayValue = document.getElementById("bestDayValue");
  const bestDayMinutes = document.getElementById("bestDayMinutes");
  const analyticsScore = document.getElementById("analyticsScore");
  const todayStudyValue = document.getElementById("todayStudyValue");
  const todayStudyNote = document.getElementById("todayStudyNote");
  const todayDateValue = document.getElementById("todayDateValue");
  const heatmapGrid = document.getElementById("heatmapGrid");
  const theme = getComputedStyle(document.documentElement);
  const axisColor = theme.getPropertyValue("--text-soft").trim() || "#4f5f4f";
  const gridColor = "rgba(103, 85, 58, 0.12)";
  const user = api.getUser();

  let dailyChart;
  let subjectChart;

  welcomeText.textContent = user ? `Welcome, ${user.name}` : "Welcome back";
  logoutBtn.addEventListener("click", api.logout);

  const renderCharts = (weeklyStats) => {
    const dailyCtx = document.getElementById("dailyChart");
    const subjectCtx = document.getElementById("subjectChart");

    if (dailyChart) {
      dailyChart.destroy();
    }

    if (subjectChart) {
      subjectChart.destroy();
    }

    dailyChart = new Chart(dailyCtx, {
      type: "bar",
      data: {
        labels: weeklyStats.dailyTotals.map((entry) => api.formatDateLabel(entry.date)),
        datasets: [
          {
            label: "Minutes Studied",
            data: weeklyStats.dailyTotals.map((entry) => entry.minutes),
            borderRadius: 12,
            backgroundColor: [
              "rgba(56, 189, 248, 0.8)",
              "rgba(34, 197, 94, 0.8)",
              "rgba(251, 191, 36, 0.8)",
              "rgba(244, 114, 182, 0.8)",
              "rgba(14, 165, 233, 0.8)",
              "rgba(251, 146, 60, 0.8)",
              "rgba(45, 212, 191, 0.8)"
            ]
          }
        ]
      },
      options: {
        responsive: true,
        plugins: {
          legend: {
            display: false
          }
        },
        scales: {
          x: {
            ticks: { color: axisColor },
            grid: { display: false }
          },
          y: {
            beginAtZero: true,
            ticks: { color: axisColor },
            grid: { color: gridColor }
          }
        }
      }
    });

    subjectChart = new Chart(subjectCtx, {
      type: "doughnut",
      data: {
        labels:
          weeklyStats.subjectDistribution.length > 0
            ? weeklyStats.subjectDistribution.map((entry) => entry.subject)
            : ["No Sessions"],
        datasets: [
          {
            data:
              weeklyStats.subjectDistribution.length > 0
                ? weeklyStats.subjectDistribution.map((entry) => entry.minutes)
                : [1],
            backgroundColor: [
              "#2f7d62",
              "#d98f42",
              "#7bb99b",
              "#c96a4a",
              "#b7a47a",
              "#5b8f80"
            ],
            borderWidth: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: "68%",
        layout: {
          padding: {
            top: 8,
            bottom: 8
          }
        },
        plugins: {
          legend: {
            position: "bottom",
            labels: {
              color: axisColor,
              usePointStyle: true,
              pointStyle: "circle",
              padding: 16
            }
          }
        }
      }
    });
  };

  const renderHeatmap = (items) => {
    heatmapGrid.innerHTML = "";

    items.forEach((entry) => {
      const cell = document.createElement("div");
      cell.className = `heatmap-cell heat-${entry.intensity}`;
      cell.dataset.label = `${entry.date}: ${entry.minutes} min`;
      heatmapGrid.appendChild(cell);
    });
  };

  const loadAnalytics = async () => {
    try {
      const [weeklyStats, heatmapData, consistencyData, dailyData] = await Promise.all([
        api.request("/api/study/weekly-stats"),
        api.request("/api/analytics/heatmap"),
        api.request("/api/analytics/consistency-score"),
        api.request("/api/study/daily-total")
      ]);

      analyticsScore.textContent = consistencyData.score;
      todayStudyValue.textContent = `${dailyData.totalMinutes} min`;
      todayDateValue.textContent = api.formatDateLabel(dailyData.date);
      todayStudyNote.textContent = dailyData.successfulDay
        ? "Today counts as a successful no-zero day"
        : "Study at least 5 minutes today to keep the streak alive";
      bestDayValue.textContent = weeklyStats.bestDay
        ? api.formatDateLabel(weeklyStats.bestDay.date)
        : "-";
      bestDayMinutes.textContent = weeklyStats.bestDay
        ? `${weeklyStats.bestDay.minutes} min studied`
        : "No sessions yet";

      renderCharts(weeklyStats);
      renderHeatmap(heatmapData.heatmap);
    } catch (error) {
      bestDayMinutes.textContent = error.message;
      todayStudyNote.textContent = error.message;
      todayDateValue.textContent = "-";
    }
  };

  loadAnalytics();
}
