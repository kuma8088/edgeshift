for (const box of document.querySelectorAll('.cd-copy')) {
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
