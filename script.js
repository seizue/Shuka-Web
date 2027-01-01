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

  // 4. Supported Sites Data & Filtering
  var SITES = [
    { name: "52shuku.net", url: "https://www.52shuku.net", type: "chinese" },
    { name: "69shuba.com", url: "https://www.69shuba.com/", type: "chinese" },
    { name: "biquge.tw", url: "https://www.biquge.tw/", type: "chinese" },
    { name: "czbooks.net", url: "https://czbooks.net", type: "chinese" },
    { name: "danmei.com", url: "https://m.danmei.com", type: "chinese" },
    { name: "dmxs.org", url: "https://www.dmxs.org", type: "chinese" },
    { name: "ishuku.net", url: "https://ishuku.net", type: "chinese" },
    { name: "jpxs123.com", url: "https://jpxs123.com", type: "chinese" },
    { name: "m.fushuw.org", url: "https://m.fushuw.org", type: "chinese" },
    { name: "quanben.io", url: "https://www.quanben.io", type: "chinese" },
    { name: "shubaow.net", url: "https://www.shubaow.net/", type: "chinese" },
    { name: "sto9.com", url: "https://sto9.com", type: "chinese" },
    { name: "uukanshu.cc", url: "https://uukanshu.cc", type: "chinese" },
    { name: "xbanxia.cc", url: "https://www.xbanxia.cc/", type: "chinese" },
    { name: "yamibo.com", url: "https://www.yamibo.com/novel/list", type: "chinese" },
    { name: "zhenhunxiaoshuo.com", url: "https://www.zhenhunxiaoshuo.com/", type: "chinese" },
    { name: "arcis.fun", url: "https://arcis.fun", type: "pretranslated" },
    { name: "mtl-novel.com", url: "https://mtl-novel.com", type: "pretranslated" },
    { name: "mtlverse.com", url: "https://mtlverse.com", type: "pretranslated" },
    { name: "noveldex.io", url: "https://noveldex.io", type: "pretranslated" },
    { name: "wtr-lab.com", url: "https://wtr-lab.com", type: "pretranslated" }
  ];

  var sitesGrid = document.getElementById("sites-grid");
  var sitesEmpty = document.getElementById("sites-empty");
  var filterButtons = document.querySelectorAll(".filter-btn");
  var siteSearch = document.getElementById("site-search");
  var activeFilter = "all";

  function renderSites() {
    if (!sitesGrid) return;
    var query = siteSearch ? siteSearch.value.trim().toLowerCase() : "";

    var filtered = SITES.filter(function (site) {
      var matchesType = activeFilter === "all" || site.type === activeFilter;
      var matchesQuery = !query || site.name.toLowerCase().indexOf(query) !== -1;
      return matchesType && matchesQuery;
    });

    sitesGrid.innerHTML = "";

    filtered.forEach(function (site) {
      var link = document.createElement("a");
      link.className = "site-card";
      link.href = site.url;
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      var domain = document.createElement("span");
      domain.className = "site-domain";
      domain.textContent = site.name;

      var badge = document.createElement("span");
      badge.className = "site-badge";
      badge.textContent = site.type === "chinese" ? "ZH -> EN" : "EN MTL";

      link.appendChild(domain);
      link.appendChild(badge);
      sitesGrid.appendChild(link);
    });

    if (sitesEmpty) {
      sitesEmpty.hidden = filtered.length > 0;
    }
  }

  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      activeFilter = btn.getAttribute("data-filter") || "all";
      filterButtons.forEach(function (b) {
        var isActive = b === btn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-pressed", String(isActive));
      });
      renderSites();
    });
  });

  if (siteSearch) {
    siteSearch.addEventListener("input", renderSites);
  }

  renderSites();

  // 5. Build Command Tabs & Copy Button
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

  // 6. Live GitHub Release Sync (non-blocking, static fallback already present)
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
