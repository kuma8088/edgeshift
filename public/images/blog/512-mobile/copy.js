for (const box of document.querySelectorAll('.mo-copy')) {
  const button = box.querySelector('button');
  const code = box.querySelector('code');
  const feedback = box.querySelector('[role="status"]');

  button.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(code.textContent);
      feedback.textContent = 'コピーしました';
    } catch {
      window.getSelection()?.selectAllChildren(code);
      feedback.textContent = '選択しました';
    }
  });
}

for (const player of document.querySelectorAll('.mo-player')) {
  player.addEventListener('toggle', () => {
    const mount = player.querySelector('.mo-player-frame');
    if (!player.open) {
      mount.replaceChildren();
      return;
    }
    const frame = document.createElement('iframe');
    frame.src = mount.dataset.src;
    frame.title = '散歩のメモを整理した会話（8:10から）';
    frame.allowFullscreen = true;
    mount.replaceChildren(frame);
  });
}
