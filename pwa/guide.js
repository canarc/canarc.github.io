function setupGuide() {
  const picker = document.querySelector('#browser');
  const install = document.querySelector('#install');
  const notice = document.querySelector('#notice');
  const steps = document.querySelectorAll('#guide li');
  const share = steps[0].querySelector('path').getAttribute('d');
  const dots = 'M12 5h.1M12 12h.1M12 19h.1';
  const menu = 'M3 6h18M3 12h18M3 18h18';
  const safari = Array.from(steps, step => [
    step.querySelector('b').textContent, step.querySelector('small').textContent
  ]);
  const chromeMenu = ['Chrome’da ⋮ menüsünü aç', 'Adres çubuğunun yanındaki üç noktaya dokun.'];
  const guides = {
    ios: safari,
    classic: [
      ['Safari’de Paylaş’a dokun', 'Araç çubuğundaki yukarı oklu kareyi bul.'],
      safari[1],
      ['Ekle’ye dokun', 'İstersen önce simgenin adını değiştir.']
    ],
    chrome: [
      chromeMenu,
      ['“Yükle ve kısayol oluştur”u seç', 'Menüde “Ana ekrana ekle” veya “Uygulamayı yükle” de yazabilir.'],
      ['Yükle’ye dokun', 'Yalnızca kısayol seçeneği varsa onu seçip Ekle’ye dokun.']
    ],
    legacy: [
      chromeMenu,
      ['“Ana ekrana ekle”yi seç', 'İstersen kısayolun adını değiştir.'],
      ['Ekle’ye dokun', 'Kısayol için bir yer seç veya otomatik yerleştirmeyi onayla.']
    ],
    samsung: [
      ['Samsung Internet’te menüyü aç', 'Araç çubuğundaki üç çizgiye dokun.'],
      ['“Sayfayı ekle”yi seç', 'Artı simgesine dokunup “Ana ekran”ı seç.'],
      ['Ekle’ye dokun', 'Telefonun tekrar onay isterse simgenin yerini seçip onayla.']
    ]
  };

  const ua = navigator.userAgent;
  const android = /Android/i.test(ua);
  const apple = /iPhone|iPad|iPod/.test(ua) ||
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  // Safari can report iOS 18 even on iOS 26. Prefer the Safari version.
  const version = Number((ua.match(/Version\/(\d+)/) || ua.match(/OS (\d+)/) || [])[1]);
  const samsung = /SamsungBrowser/i.test(ua);
  const embedded = /; wv\)|Instagram|FBAN|FBAV/i.test(ua);
  const detected = samsung ? 'samsung' : android ? 'chrome' :
    apple && version && version <= 18 ? 'classic' : 'ios';
  picker.value = detected;
  let pending;
  let installed = false;

  function render() {
    const selected = picker.value;
    const icon = steps[0].querySelector('path');
    icon.setAttribute('d', selected === 'samsung' ? menu :
      ['chrome', 'legacy'].includes(selected) ? dots : share);
    icon.setAttribute('stroke-width', icon.getAttribute('d') === dots ? 3.5 : 1.7);
    guides[selected].forEach(([title, detail], i) => {
      steps[i].querySelector('b').textContent = title;
      steps[i].querySelector('small').textContent = detail;
    });
    install.hidden = !pending || selected !== detected || !android;
    notice.textContent = '';
    if (installed) notice.textContent = 'Ufuk yüklendi. Uygulama simgesinden açabilirsin.';
    else if (selected === detected) {
      if (apple && (embedded || !/Version\/.*Safari/.test(ua))) {
        notice.textContent = 'Bu adımları izlemek için bağlantıyı Safari’de aç.';
      } else if (android && !samsung && (embedded || !/Chrome\//.test(ua) || /EdgA|OPR/.test(ua))) {
        notice.textContent = 'Bu adımları izlemek için bağlantıyı Chrome’da aç.';
      } else if (!apple && !android) {
        notice.textContent = 'Telefonda bu sayfayı aç veya yukarıdan bir rehber seç.';
      }
    }
  }
  picker.onchange = render;
  render();

  if (!android) return;
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    pending = event;
    render();
  });
  install.onclick = async () => {
    if (!pending) return;
    const prompt = pending;
    pending = null;
    install.hidden = true;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (!installed && choice.outcome === 'accepted') notice.textContent = 'Yükleme başlatıldı.';
    } catch {
      if (!installed) notice.textContent = 'Aşağıdaki menü adımlarını kullanabilirsin.';
    }
  };
  window.addEventListener('appinstalled', () => {
    pending = null;
    installed = true;
    render();
    picker.hidden = true;
    document.querySelector('#guide ol').hidden = true;
    document.querySelector('h1').textContent = 'Ufuk hazır';
  });
}

if (!document.body.classList.contains('installed')) setupGuide();
