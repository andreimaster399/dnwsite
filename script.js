// Вставьте ссылку на фото между кавычками в следующей строке.
const PHOTO_URL = "https://raw.githubusercontent.com/andreimaster399/DictNewWords/refs/heads/main/assets/icondnwfs.png";
const RELEASE_URL = "https://github.com/andreimaster399/DictNewWords/releases";
const RELEASE_API = "https://api.github.com/repos/andreimaster399/DictNewWords/releases?per_page=100";
const versionStatus = document.getElementById("version-status");
const downloadLink = document.getElementById("download-link");

function releaseVersion(release) {
  const labels = [release.tag_name, release.name];
  const versions = labels.flatMap((label) => {
    const match = String(label || "").match(/(?:^|[^\d])v?(\d+(?:\.\d+)+)(?!\d)/i);
    return match ? [match[1]] : [];
  });
  return versions.sort((a, b) => {
    const left = a.split(".").map(Number);
    const right = b.split(".").map(Number);
    for (let i = 0; i < Math.max(left.length, right.length); i++) {
      if ((left[i] || 0) !== (right[i] || 0)) return (right[i] || 0) - (left[i] || 0);
    }
    return 0;
  })[0];
}

async function loadRelease() {
  try {
    const response = await fetch(RELEASE_API, { headers: { Accept: "application/vnd.github+json" } });
    if (!response.ok) throw new Error(`GitHub: ${response.status}`);
    const releases = await response.json();
    if (!Array.isArray(releases)) throw new Error("Некорректный ответ GitHub");
    const available = releases.filter((release) => !release.draft && !release.prerelease && releaseVersion(release));
    available.sort((a, b) => {
      const left = releaseVersion(a).split(".").map(Number);
      const right = releaseVersion(b).split(".").map(Number);
      for (let i = 0; i < Math.max(left.length, right.length); i++) {
        if ((left[i] || 0) !== (right[i] || 0)) return (right[i] || 0) - (left[i] || 0);
      }
      return 0;
    });
    const release = available[0];
    if (!release) throw new Error("Нет релизов с номером версии");
    const version = releaseVersion(release);
    versionStatus.textContent = version ? `Актуальная версия ${version}.` : "Актуальный релиз доступен на GitHub.";

    const installer = (release.assets || []).find((asset) =>
      /^DNWInstal(?:l)?er[\d.]*\.exe$/i.test(asset.name) && asset.browser_download_url
    );
    downloadLink.href = installer ? installer.browser_download_url : (release.html_url || RELEASE_URL);
    downloadLink.textContent = installer ? "Скачать DictNewWords" : "Посмотреть релиз";
  } catch {
    versionStatus.textContent = "Не удалось проверить версию. Откройте релиз на GitHub.";
    downloadLink.href = RELEASE_URL;
    downloadLink.textContent = "Посмотреть релиз";
  }
}

loadRelease();

const photo = document.getElementById("hero-photo");
const placeholder = document.getElementById("photo-placeholder");
const brandPhoto = document.getElementById("brand-photo");
const brandPlaceholder = document.getElementById("brand-placeholder");

if (PHOTO_URL.trim()) {
  photo.addEventListener("load", () => {
    photo.hidden = false;
    placeholder.hidden = true;
  });

  photo.addEventListener("error", () => {
    photo.hidden = true;
    placeholder.hidden = false;
  });

  photo.src = PHOTO_URL.trim();

  brandPhoto.addEventListener("load", () => {
    brandPhoto.hidden = false;
    brandPlaceholder.hidden = true;
  });

  brandPhoto.addEventListener("error", () => {
    brandPhoto.hidden = true;
    brandPlaceholder.hidden = false;
  });

  brandPhoto.src = PHOTO_URL.trim();
}
