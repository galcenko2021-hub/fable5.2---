const shareButton = document.querySelector('.share-button');
const shareDialog = document.querySelector('.share-dialog');
const shareUrl = document.querySelector('#share-url');
const copyButton = document.querySelector('.copy-button');
const shareStatus = document.querySelector('.share-status');

if (typeof shareDialog.showModal === 'function') {
  shareButton.hidden = false;
  shareButton.addEventListener('click', () => {
    const url = new URL(window.location.href);
    url.hash = '';
    shareUrl.value = url.href;
    shareStatus.textContent = '';
    shareDialog.showModal();
  });

  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(shareUrl.value);
      shareStatus.textContent = 'Ссылка скопирована.';
    } catch {
      shareUrl.select();
      shareStatus.textContent = 'Ссылка выделена. Скопируйте её вручную.';
    }
  });
}

const progress = document.querySelector('.reading-progress');
const masthead = document.querySelector('.masthead');
const topLinks = [...document.querySelectorAll('.masthead-nav a')];
const chapterLinks = [...document.querySelectorAll('.contents a')];
const chapters = chapterLinks.map((link) => document.querySelector(link.hash));

function setCurrent(links, currentLink) {
  for (const link of links) {
    if (link === currentLink) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

function updateReadingPosition() {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const fraction = maxScroll > 0 ? Math.min(1, window.scrollY / maxScroll) : 0;
  progress.style.transform = `scaleX(${fraction})`;

  const activeLine = masthead.getBoundingClientRect().bottom + 56;
  const index = chapters.findLastIndex((chapter) => chapter.getBoundingClientRect().top <= activeLine);
  const chapterLink = chapterLinks[index];
  setCurrent(chapterLinks, chapterLink);

  const topLink = topLinks.find((link) => link.hash === chapterLink?.hash);
  setCurrent(topLinks, topLink ?? topLinks[0]);
}

let frame = 0;
function scheduleUpdate() {
  if (frame) return;
  frame = window.requestAnimationFrame(() => {
    frame = 0;
    updateReadingPosition();
  });
}

window.addEventListener('scroll', scheduleUpdate, { passive: true });
window.addEventListener('resize', scheduleUpdate);
document.querySelector('.original-figure').addEventListener('toggle', scheduleUpdate);
window.addEventListener('load', scheduleUpdate);
scheduleUpdate();
