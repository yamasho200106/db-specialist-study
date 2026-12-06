if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('./sw.js').catch(error => {
    console.warn('資格一覧のオフライン準備ができませんでした。', error);
  });
}
