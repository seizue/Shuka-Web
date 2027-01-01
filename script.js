(function () {
  "use strict";

  // 1. Theme Toggle (Pure Light default <-> AMOLED Dark)
  var themeToggle = document.getElementById("theme-toggle");
  var metaThemeColor = document.getElementById("meta-theme-color");

  function applyTheme(theme, persist) {
    document.documentElement.setAttribute("data-theme", theme);
    if (metaThemeColor) {
      metaThemeColor.setAttribute("content", theme === "dark" ? "#000000" : "#FFFFFF");
    }
    if (themeToggle) {
      themeToggle.setAttribute(
        "aria-label",
        theme === "dark" ? "Switch to light theme" : "Switch to AMOLED dark theme"
      );
    }
    if (persist) {
      try {
        localStorage.setItem("shuka-theme", theme);
      } catch (e) {}
    }
  }

  var initialTheme = document.documentElement.getAttribute("data-theme") || "light";
  applyTheme(initialTheme, false);

  if (themeToggle) {
    themeToggle.addEventListener("click", function () {
      var current = document.documentElement.getAttribute("data-theme");
      applyTheme(current === "dark" ? "light" : "dark", true);
    });
  }

  // 2. Mobile Navigation Toggle
  var mobileMenuToggle = document.getElementById("mobile-menu-toggle");
  var mobileNav = document.getElementById("mobile-nav");

  if (mobileMenuToggle && mobileNav) {
    mobileMenuToggle.addEventListener("click", function () {
      var expanded = mobileMenuToggle.getAttribute("aria-expanded") === "true";
      mobileMenuToggle.setAttribute("aria-expanded", String(!expanded));
      mobileNav.hidden = expanded;
    });

    mobileNav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        mobileMenuToggle.setAttribute("aria-expanded", "false");
        mobileNav.hidden = true;
      });
    });
  }

  // 3. Hero Preview Tabs (CLI vs Pipeline)
  var previewTabs = document.querySelectorAll(".preview-tab");
  var previewPanels = {
    cli: document.getElementById("preview-cli"),
    pipeline: document.getElementById("preview-pipeline")
  };

  previewTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-preview");
      previewTabs.forEach(function (t) {
        var isActive = t === tab;
        t.classList.toggle("active", isActive);
        t.setAttribute("aria-selected", String(isActive));
      });
      Object.keys(previewPanels).forEach(function (key) {
        if (previewPanels[key]) {
          previewPanels[key].hidden = key !== target;
        }
      });
    });
  });

  // 4. Build Command Tabs & Copy Button
  var BUILD_COMMANDS = {
    release: "git clone https://github.com/seizue/Shuka.git\ncd Shuka\ndotnet build -c Release",
    windows:
      "dotnet publish Shuka.Windows/Shuka.Windows.csproj -c Release -r win-x64 --self-contained true -o Shuka.Windows/bin/publish\n" +
      "Shuka.Windows/bin/publish/Shuka.exe playwright install chromium\n" +
      "ISCC.exe Shuka.Windows/installer.iss",
    android: "dotnet publish Shuka.Android/Shuka.Android.csproj -f net10.0-android -c Release"
  };

  var buildTabs = document.querySelectorAll(".build-tab");
  var buildCode = document.getElementById("build-code");
  var copyBuildBtn = document.getElementById("copy-build-btn");
  var copyLabel = document.getElementById("copy-label");
  var activeBuild = "release";

  buildTabs.forEach(function (tab) {
    tab.addEventListener("click", function () {
      var target = tab.getAttribute("data-build") || "release";
      activeBuild = target;
      buildTabs.forEach(function (t) {
        var isActive = t === tab;
        t.classList.toggle("active", isActive);
        t.setAttribute("aria-selected", String(isActive));
      });
      if (buildCode && BUILD_COMMANDS[target]) {
        buildCode.textContent = BUILD_COMMANDS[target];
      }
    });
  });

  if (copyBuildBtn) {
    copyBuildBtn.addEventListener("click", function () {
      var text = BUILD_COMMANDS[activeBuild] || "";
      if (!navigator.clipboard || !text) return;

      navigator.clipboard.writeText(text).then(function () {
        copyBuildBtn.classList.add("copied");
        if (copyLabel) copyLabel.textContent = "Copied";
        window.setTimeout(function () {
          copyBuildBtn.classList.remove("copied");
          if (copyLabel) copyLabel.textContent = "Copy";
        }, 1600);
      });
    });
  }

  // 5. Live GitHub Release Sync (non-blocking, static fallback already present)
  fetch("https://api.github.com/repos/seizue/Shuka/releases/latest", {
    headers: { Accept: "application/vnd.github+json" }
  })
    .then(function (res) {
      if (!res.ok) throw new Error("Release fetch failed");
      return res.json();
    })
    .then(function (release) {
      if (!release || !release.tag_name) return;

      var badge = document.getElementById("release-badge");
      var dlVersion = document.getElementById("download-version");
      if (badge) badge.textContent = release.tag_name;
      if (dlVersion) dlVersion.textContent = release.tag_name;

      var assets = Array.isArray(release.assets) ? release.assets : [];
      var findAsset = function (prefix, ext) {
        return assets.find(function (a) {
          return (
            typeof a.name === "string" &&
            a.name.indexOf(prefix) === 0 &&
            a.name.slice(-ext.length) === ext
          );
        });
      };

      var winExe = findAsset("Shuka-Windows-", ".exe");
      var winZip = findAsset("Shuka-Windows-", ".zip");
      var apk = findAsset("Shuka-Android-", ".apk");
      var androidZip = findAsset("Shuka-Android-", ".zip");

      if (winExe) document.getElementById("win-exe-link").href = winExe.browser_download_url;
      if (winZip) document.getElementById("win-zip-link").href = winZip.browser_download_url;
      if (apk) document.getElementById("android-apk-link").href = apk.browser_download_url;
      if (androidZip) document.getElementById("android-zip-link").href = androidZip.browser_download_url;
    })
    .catch(function () {
      // Keep static v1.1.20 release links silently on offline/rate-limited clients
    });
})();
