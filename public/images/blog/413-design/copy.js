for (const button of document.querySelectorAll('[data-copy-slide] > button')) {
  button.addEventListener('click', async () => {
    const code = button.nextElementSibling.querySelector('code');
    try {
      await navigator.clipboard.writeText(code.textContent);
      button.textContent = 'コピーしました';
    } catch {
      window.getSelection()?.selectAllChildren(code);
      button.textContent = '選択しました';
    }
  });
}

const videoButton = document.querySelector('[data-slide-video]');
if (videoButton) {
  videoButton.addEventListener('click', () => {
    const player = document.createElement('iframe');
    player.src = videoButton.dataset.slideVideo;
    player.title = 'Claude Coworkでデザインガイドを作る場面（10分33秒）';
    player.allow = 'autoplay; encrypted-media; picture-in-picture';
    player.referrerPolicy = 'strict-origin-when-cross-origin';
    player.allowFullscreen = true;
    videoButton.replaceWith(player);
  });
}
