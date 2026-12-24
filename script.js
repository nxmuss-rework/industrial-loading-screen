(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);

  const elements = {
    serverName: $("server-name"),
    mapName: $("map-name"),
    gameMode: $("game-mode"),
    playerLimit: $("player-limit"),
    status: $("loading-status"),
    fileName: $("file-name"),
    fileCount: $("file-count"),
    progress: $("progress-fill"),
    progressNumber: $("progress-number"),
    tip: $("tip-text"),
    musicButton: $("music-toggle"),
    musicLabel: $("music-label"),
    audio: $("background-music")
  };

  let totalFiles = null;
  let filesNeeded = null;
  let musicEnabled = false;

  const tips = [
    "Добро пожаловать. Подготовка игрового мира может занять некоторое время.",
    "Совет: нажмите Q, чтобы открыть меню Sandbox и получить доступ к инструментам.",
    "Уважайте других игроков и не мешайте совместной игре.",
    "Если контент загружается впервые, подключение может занять немного больше времени."
  ];

  // Данные сервера передаются самой игрой Garry's Mod.
  window.GameDetails = function(servername, serverurl, mapname, maxplayers, steamid, gamemode, volume, language) {
    if (servername) elements.serverName.textContent = servername;
    if (mapname) elements.mapName.textContent = mapname;
    if (gamemode) elements.gameMode.textContent = formatGamemode(gamemode);
    if (maxplayers !== undefined && maxplayers !== null) {
      elements.playerLimit.textContent = String(maxplayers);
    }

    // Используем игровую громкость как ориентир, но музыка включается только вручную.
    if (typeof volume === "number") {
      elements.audio.volume = Math.max(0, Math.min(1, volume * 0.35));
    }
  };

  window.SetFilesTotal = function(total) {
    totalFiles = toNonNegativeNumber(total);
    updateProgress();
  };

  window.SetFilesNeeded = function(needed) {
    filesNeeded = toNonNegativeNumber(needed);
    updateProgress();
  };

  window.SetStatusChanged = function(status) {
    if (status) {
      elements.status.textContent = String(status).toUpperCase();
      elements.fileName.textContent = String(status);
    }
  };

  window.DownloadingFile = function(fileName) {
    if (fileName) {
      elements.fileName.textContent = String(fileName);
      elements.status.textContent = "DOWNLOADING CONTENT";
    }
  };

  function toNonNegativeNumber(value) {
    const number = Number(value);
    return Number.isFinite(number) ? Math.max(0, number) : null;
  }

  function updateProgress() {
    if (totalFiles === null || filesNeeded === null || totalFiles <= 0) {
      elements.fileCount.textContent = "FILES: — / —";
      return;
    }

    const completed = Math.max(0, totalFiles - filesNeeded);
    const percent = Math.max(0, Math.min(100, Math.round((completed / totalFiles) * 100)));

    elements.progress.style.width = percent + "%";
    elements.progressNumber.textContent = percent + "%";
    elements.fileCount.textContent = "FILES: " + completed + " / " + totalFiles;

    if (percent >= 100) {
      elements.status.textContent = "CONTENT DOWNLOAD COMPLETE";
      elements.fileName.textContent = "Finishing connection...";
    }
  }

  function formatGamemode(value) {
    const names = {
      sandbox: "Sandbox",
      darkrp: "DarkRP",
      terrortown: "Trouble in Terrorist Town",
      murder: "Murder"
    };
    const key = String(value).toLowerCase();
    return names[key] || value;
  }

  function setMusicState(enabled) {
    musicEnabled = enabled;
    elements.musicButton.classList.toggle("is-playing", enabled);
    elements.musicButton.setAttribute("aria-pressed", String(enabled));
    elements.musicLabel.textContent = enabled ? "MUSIC: ON" : "MUSIC: OFF";
  }

  elements.musicButton.addEventListener("click", async () => {
    if (!musicEnabled) {
      try {
        await elements.audio.play();
        setMusicState(true);
      } catch (error) {
        elements.fileName.textContent = "Add your music file: assets/ambient.mp3";
        setMusicState(false);
      }
    } else {
      elements.audio.pause();
      setMusicState(false);
    }
  });

  elements.audio.addEventListener("ended", () => setMusicState(false));
  elements.audio.addEventListener("error", () => {
    setMusicState(false);
    elements.fileName.textContent = "Music file not found: assets/ambient.mp3";
  });

  // Локальный предпросмотр в обычном браузере, если GMod ещё не передал данные.
  if (new URLSearchParams(window.location.search).has("preview")) {
    elements.status.textContent = "PREVIEW MODE";
    elements.fileName.textContent = "This is a browser preview";
    elements.progress.style.width = "38%";
    elements.progressNumber.textContent = "38%";
    elements.fileCount.textContent = "FILES: 38 / 100";
  }

  elements.tip.textContent = tips[Math.floor(Math.random() * tips.length)];
})();
