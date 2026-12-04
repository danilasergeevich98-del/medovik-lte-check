/* Shared controls and navigation for the engraved cabinet and its offline previews. */
(() => {
  'use strict';
  const data = window.keycapData;
  let account = data.initial;
  const edition = document.documentElement.dataset.edition;
  const plansLabel = data.initial ? 'Тарифы и платежи' : 'Тарифы и оплата';
  const main = document.querySelector('#console');
  const nav = document.querySelector('#nav');
  const notice = document.querySelector('#notice');
  const backButton = window.Telegram?.WebApp?.BackButton;
  const variants = document.querySelectorAll('.editions [data-variant]');
  const amount = new Intl.NumberFormat('ru-RU', {style: 'currency', currency: 'RUB', maximumFractionDigits: 2});
  const calendar = new Intl.DateTimeFormat('ru-RU', {day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC'});
  const platforms = {
    ios: ['iPhone и iPad', 'Установи клиент из App Store.', [
      ['Happ Lite (Россия)', 'https://apps.apple.com/ru/app/happ-lite/id6799917773?platform=iphone'],
      ['Happ', 'https://apps.apple.com/us/app/happ-proxy-utility/id6504287215?platform=iphone'],
      ['INCY', 'https://apps.apple.com/ru/app/incy/id6756943388']]],
    android: ['Android', 'Установи клиент из Google Play.', [
      ['Happ', 'https://play.google.com/store/apps/details?id=com.happproxy'],
      ['INCY', 'https://play.google.com/store/apps/details?id=llc.itdev.incy']]],
    mac: ['macOS', 'Открой карточку клиента в Mac App Store.', [
      ['Happ', 'https://apps.apple.com/us/app/happ-proxy-utility/id6504287215?platform=mac'],
      ['INCY', 'https://apps.apple.com/ru/app/incy/id6756943388']]],
    pc: ['Windows и Linux', 'На странице выпусков выбери сборку для своего устройства.', [
      ['Happ', 'https://github.com/Happ-proxy/happ-desktop/releases'],
      ['INCY', 'https://github.com/INCY-DEV/incy-platforms/releases']]]
  };
  let chosen = account?.profiles[0]?.id;
  let viewVersion = 0;
  let pending = false;
  let noticeTimer;
  let question = '';
  let questionId;
  let pressStarted = 0;
  let held = null;
  let navigationTimer;
  const releaseTimers = new WeakMap();

  function el(tag, cls, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function mark(name, cls = 'glyph') {
    const span = el('span', cls);
    span.setAttribute('aria-hidden', 'true');
    const icon = window.keycapIcon?.(name, edition);
    if (icon) span.append(icon);
    else span.dataset.pendingIcon = name;
    return span;
  }
  function press(event) {
    const target = event.target.closest('.key');
    if (!target || target.disabled) return;
    if (event.type === 'pointerdown' && (event.button !== 0 || !event.isPrimary)) return;
    if (event.type === 'keydown' && (event.repeat || ![' ', 'Enter'].includes(event.key))) return;
    release();
    clearTimeout(releaseTimers.get(target));
    held = target;
    pressStarted = performance.now();
    held.classList.add('down');
  }
  function release() {
    if (!held) return;
    const key = held;
    held = null;
    releaseTimers.set(key, setTimeout(() => key.classList.remove('down'), Math.max(0, 115 - (performance.now() - pressStarted))));
  }
  document.addEventListener('pointerdown', press);
  document.addEventListener('keydown', press);
  for (const type of ['pointerup', 'pointercancel', 'keyup', 'blur']) window.addEventListener(type, release);
  document.addEventListener('visibilitychange', () => { if (document.hidden) release(); });

  function key(label, activate, options = {}) {
    const {style = '', icon, detail, tail, badge = false, href, submit = false} = options;
    const control = el(href ? 'a' : 'button', 'key ' + style);
    if (href) {
      control.href = href; control.target = '_blank'; control.rel = 'noopener noreferrer';
    } else {
      control.type = submit ? 'submit' : 'button';
      if (activate) control.addEventListener('click', activate);
    }
    const cap = el('span', 'cap');
    if (icon) cap.append(mark(icon, badge ? 'badge' : 'glyph'));
    const legend = el('span', 'legend');
    legend.append(el('span', 'title', label));
    if (detail) legend.append(el('span', 'detail', detail));
    cap.append(legend);
    if (tail) cap.append(mark(tail, 'glyph tail'));
    control.append(cap);
    return control;
  }
  function tray(...nodes) {
    const box = el('div', 'tray');
    box.append(...nodes);
    return box;
  }
  function group(label, ...nodes) {
    const box = el('section', 'tool');
    box.append(el('h2', '', label), ...nodes);
    return box;
  }
  function row(label, path, icon, detail) {
    return key(label, () => go(path), {icon, detail, badge: true, tail: 'chevron', style: 'row tint-' + icon});
  }
  function readout(rows) {
    const list = el('dl', 'readout');
    for (const [label, value] of rows) {
      const pair = el('div');
      pair.append(el('dt', '', label), el('dd', '', value));
      list.append(pair);
    }
    return list;
  }
  function sheet(sections) {
    const box = el('article', 'sheet');
    for (const [title, body] of sections) {
      const section = el('section');
      section.append(el('h2', '', title), el('p', '', body));
      box.append(section);
    }
    return box;
  }
  function header(title, icon, subtitle) {
    const box = el('header', 'display section-head tint-' + icon);
    const text = el('div');
    text.append(el('h1', '', title));
    if (subtitle) text.append(el('p', '', subtitle));
    box.append(mark(icon, 'badge'), text);
    return box;
  }
  function announce(text) {
    clearTimeout(noticeTimer);
    notice.textContent = text;
    noticeTimer = setTimeout(() => { notice.textContent = ''; }, 3600);
  }
  function afterPress(fn) {
    clearTimeout(navigationTimer);
    const wait = matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 95 - (performance.now() - pressStarted);
    navigationTimer = setTimeout(fn, Math.max(0, wait));
  }
  function go(path) {
    if (path === currentPath()) return;
    afterPress(() => {
      history.pushState({level: (history.state?.level || 0) + 1}, '', '#' + path);
      render();
    });
  }
  function back() {
    afterPress(() => {
      if (history.state?.level > 0) { history.back(); return; }
      const parent = parents[currentPath().split('/')[0]] || 'home';
      history.replaceState({level: 0}, '', '#' + parent);
      render();
    });
  }
  // A comparison link can open any inner screen directly, without a previous entry in this edition.
  const parents = {checkout: 'plans', unlink: 'devices', devices: 'subscription', plans: 'subscription', order: 'plans',
    redeem: 'referral', questions: 'help', guide: 'help', install: 'guide', platform: 'install', terms: 'documents', privacy: 'documents',
    'owner-clients': 'owner', 'owner-tickets': 'owner', 'owner-client': 'owner-clients/1'};
  const currentPath = () => location.hash.slice(1) || 'home';
  window.addEventListener('popstate', () => { if (account) render(); });
  backButton?.onClick(back);
  document.querySelector('#brand').addEventListener('click', () => { if (account) go('home'); });

  async function copy(value, success, profileId) {
    // WebKit requires clipboard.write() to begin during the tap. Its item may resolve later.
    const version = viewVersion;
    const isAsync = typeof value?.then === 'function';
    const currentValue = async () => {
      const url = await value;
      if (!url || viewVersion !== version || (profileId && profileId !== chosen) || document.hidden) throw new Error('Ссылка не скопирована.');
      return url;
    };
    try {
      if (isAsync && window.ClipboardItem && navigator.clipboard?.write) {
        const payload = currentValue().then(url => new Blob([url], {type: 'text/plain'}));
        // Some WebViews reject the clipboard request before reading the provided item.
        payload.catch(() => {});
        await navigator.clipboard.write([new ClipboardItem({'text/plain': payload})]);
      } else {
        await navigator.clipboard.writeText(isAsync ? await currentValue() : value);
      }
    } catch {
      const url = await currentValue();
      const field = el('textarea', 'copy-field');
      field.readOnly = true; field.value = url;
      field.setAttribute('aria-label', 'Ссылка для ручного копирования');
      main.querySelector('.copy-field')?.remove();
      main.append(field); field.focus(); field.select(); field.setSelectionRange(0, url.length);
      try {
        if (!document.execCommand('copy')) throw new Error();
        field.remove();
      } catch {
        announce('Выдели ссылку и выбери «Скопировать».');
        return;
      }
    }
    announce(success);
  }
  async function copyProfile(profile) {
    if (pending) return;
    pending = true;
    try {
      await copy(data.profile(profile.id), profile.label + ' · ссылка скопирована', profile.id);
    } catch (error) { handleError(error); }
    finally { pending = false; }
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      viewVersion += 1;
      main.querySelector('.copy-field')?.remove();
    }
  });
  async function refresh() {
    account = await data.state();
    if (!account.profiles.some(item => item.id === chosen)) chosen = account.profiles[0]?.id;
  }
  async function act(action, args, success, after) {
    if (pending) return;
    const origin = currentPath();
    pending = true;
    try {
      const result = await data.action(action, args);
      try {
        await refresh();
      } catch {
        showRetry(success + '. Не удалось обновить данные кабинета.', load);
        account = null;
        return;
      }
      if (currentPath() !== origin) { render(false); return; }
      if (after) after(result);
      else render(false);
      announce(success);
    } catch (error) { handleError(error); }
    finally { pending = false; }
  }

  const active = () => ['active', 'permanent'].includes(account.subscription.status);
  const devicesLabel = () => account.devices ? (account.device_limit ? account.devices.length + ' из ' + account.device_limit : String(account.devices.length)) : 'Недоступно';
  function subscriptionDisplay(inside = false) {
    const s = account.subscription;
    const box = el('header', 'display');
    const line = el('div', 'display-top');
    const statuses = {active: 'Активна', expired: 'Истекла', none: 'Нет подписки', unavailable: 'Нет данных', permanent: 'Активна'};
    const title = el('h1', '', 'Моя подписка');
    if (inside) { title.classList.add('with-icon'); title.prepend(mark('subscription', 'badge')); }
    line.append(title, el('span', active() ? 'lamp' : 'lamp off',
      s.trial && active() ? 'Пробный доступ' : (statuses[s.status] || 'Нет данных')));
    const deadline = s.expires_at ? 'До ' + calendar.format(s.expires_at * 1000).replace(/\s*г\.$/, '') :
      s.status === 'permanent' ? 'Бессрочная' : 'Срок не указан';
    box.append(line, el('p', 'due', deadline), el('p', 'display-foot', 'Устройства · ' + devicesLabel()));
    return box;
  }
  function profilePicker() {
    const choices = el('div', 'selector');
    choices.setAttribute('role', 'group'); choices.setAttribute('aria-label', 'Профиль подключения');
    const options = account.profiles.map(profile => {
      const k = key(profile.label, () => {
        if (chosen !== profile.id) {
          viewVersion += 1;
          main.querySelector('.copy-field')?.remove();
        }
        chosen = profile.id;
        for (const option of choices.children) option.setAttribute('aria-pressed', String(option === k));
      });
      k.setAttribute('aria-pressed', String(profile.id === chosen));
      return k;
    });
    choices.append(...options);
    return group('Профиль подключения', choices, key('Скопировать ссылку', () => {
      const profile = account.profiles.find(p => p.id === chosen);
      if (profile) copyProfile(profile);
    }, {style: 'primary', tail: 'enter'}));
  }
  function tariffPanel(linkLabel) {
    const price = new Intl.NumberFormat('ru-RU', {style: 'currency', currency: 'RUB', minimumFractionDigits: 0, maximumFractionDigits: 2, useGrouping: 'always'});
    const tariffs = account.payments.tariffs;
    const monthly = tariffs.find(plan => plan.months === 1);
    const list = linkLabel ? el('dl', 'tariff-grid') : tray();
    const selection = el('p', 'tariff-selection');
    selection.setAttribute('role', 'status');
    for (const plan of tariffs) {
      const item = linkLabel ? el('div', 'tariff-item') : key(plan.label, () => {
        if (data.browser && account.payments.checkoutAvailable) { go('checkout/' + plan.months); return; }
        for (const choice of list.children) choice.setAttribute('aria-pressed', String(choice === item));
        selection.textContent = 'Выбрано · ' + plan.label + ' за ' + price.format(plan.amount);
      }, {style: 'tariff-option'});
      const face = linkLabel ? item : item.querySelector('.cap');
      if (linkLabel) face.append(el('dt', '', plan.label));
      else if (!data.browser || !account.payments.checkoutAvailable) item.setAttribute('aria-pressed', 'false');
      const prices = el(linkLabel ? 'dd' : 'span', 'tariff-prices');
      const baseline = monthly?.amount * plan.months;
      if (baseline > plan.amount) {
        const previous = el('del', '', price.format(baseline));
        previous.setAttribute('aria-label', 'При помесячной оплате ' + price.format(baseline));
        prices.append(previous);
      }
      prices.append(el('strong', '', price.format(plan.amount)));
      face.append(prices);
      list.append(item);
    }
    const panel = group('Тарифы', list);
    panel.classList.add('tariff-panel');
    if (linkLabel) {
      if (data.browser) {
        panel.querySelector('h2').append(key('Выбрать тариф', () => go('plans'), {icon: 'plans', style: 'compact-tariff-key'}));
      } else {
        const link = el('button', 'tariff-link', linkLabel + ' ›');
        link.type = 'button';
        link.addEventListener('click', () => go('plans'));
        panel.querySelector('h2').append(link);
      }
    }
    if (!linkLabel) panel.append(selection);
    return panel;
  }
  function home() {
    main.append(subscriptionDisplay());
    if (active() && account.profiles.length) main.append(profilePicker());
    if (account.trial_available) main.append(key('Начать пробный доступ', () => act('trial', {}, 'Пробный доступ активен'), {style: 'green'}));
    if (data.browser && !account.payments.checkoutAvailable)
      main.append(row(plansLabel, 'plans', 'plans', account.payments.message || 'История платежей'));
    else main.append(tariffPanel(data.browser ? 'Выбрать тариф' : 'Все тарифы'));
    const tiles = tray();
    tiles.classList.add('tiles');
    for (const [label, path, icon] of [
      ['Моя подписка', 'subscription', 'subscription'], ['Реферальная ссылка', 'referral', 'referral'],
      ['Поддержка', 'help', 'support'], ['Правила и приватность', 'documents', 'documents']
    ]) {
      if (!data.browser || path !== 'referral')
        tiles.append(key(label, () => go(path), {style: 'tile tint-' + icon, icon, badge: true}));
    }
    if (data.browser) tiles.append(key('Мой аккаунт', () => go('account'), {style: 'tile tint-profile', icon: 'profile', badge: true}));
    main.append(tiles);
    if (account.developer === true) {
      const ownerKeys = tray(row('Панель владельца', 'owner', 'devices', 'Клиенты и обращения'));
      if (data.openPaymentPilot) {
        const developer = key('Разработчик', async () => {
          if (developer.disabled) return;
          developer.disabled = true;
          try { await data.openPaymentPilot(); }
          catch (error) {
            developer.disabled = false;
            if (developer.isConnected) announce(error.message);
          }
        }, {style: 'row tint-plans', icon: 'plans', badge: true, detail: 'Тест оплаты', tail: 'chevron'});
        ownerKeys.append(developer);
      }
      main.append(ownerKeys);
    }
  }
  function subscription() {
    const quota = account.white_quota;
    main.append(subscriptionDisplay(true), tray(
      row('Устройства', 'devices', 'devices', 'Управление привязкой')
    ));
    if (data.browser && !account.payments.checkoutAvailable) main.append(row(plansLabel, 'plans', 'plans'));
    else main.append(tariffPanel(plansLabel));
    if ((!data.browser || account.profiles.length) && quota?.bytes > 0 && quota.days > 0) main.append(group('Белые списки', readout([
      ['Лимит на все устройства', (quota.bytes / 2**30).toLocaleString('ru-RU') + ' ГиБ за ' + quota.days + ' дн.']
    ])));
    main.append(refreshKey('Обновить подписку', 'Данные подписки обновлены'));
  }
  function devices() {
    main.append(header('Устройства', 'devices', 'Привязано · ' + devicesLabel()));
    if (account.devices?.length) main.append(tray(...account.devices.map(d =>
      row(d.label, 'unlink/' + d.id, 'device', 'Управление привязкой'))));
    else if (!account.devices) main.append(el('p', 'hint', 'Список устройств временно недоступен.'),
      refreshKey('Обновить устройства', 'Список обновлён'));
    else main.append(el('p', 'hint', 'Устройства появятся здесь после добавления подписки в VPN-клиент.'),
      key('К выбору профиля', () => go('home'), {icon: 'profile'}));
  }
  function unlink(id) {
    const d = account.devices?.find(device => device.id === id);
    if (!d) { main.append(header('Устройство уже отвязано', 'devices')); return; }
    main.append(header('Отвязать устройство?', 'unlink', d.label),
      sheet([['Что изменится', 'Сервис отзовёт доступ у выбранного устройства. Остальные привязки сохранятся.']]),
      tray(key('Отвязать устройство', () => act('unlink', {device: id}, 'Устройство отвязано', back), {style: 'danger', icon: 'unlink'}),
        key('Оставить', back)));
  }
  function plans() {
    const pay = account.payments;
    main.append(header(plansLabel, 'plans'));
    if (!data.browser || pay.checkoutAvailable) main.append(tariffPanel());
    if (pay.message) main.append(el('p', 'hint', pay.message));
    if (data.browser && !pay.checkoutAvailable)
      main.append(key('Написать в поддержку', () => go('questions'), {icon: 'support'}));
    main.append(el('h2', '', 'История платежей'));
    if (pay.orders.length) main.append(tray(...pay.orders.map(o => row(o.label, 'order/' + o.id, 'order', o.statusLabel + ' · ' + amount.format(o.amount)))));
    else main.append(el('p', 'hint', 'Здесь появятся твои платежи.'));
    main.append(refreshKey('Обновить историю', 'История обновлена'));
  }
  function refreshKey(label, message) {
    return key(label, async () => {
      const origin = currentPath();
      if (pending) return;
      pending = true;
      try {
        await refresh();
        if (currentPath() === origin) { render(false); announce(message); }
      } catch (error) { handleError(error); }
      finally { pending = false; }
    }, {icon: 'refresh'});
  }
  function order(id) {
    if (data.browser) return data.orderScreen(browserUI, id);
    const o = account.payments.orders.find(item => item.id === id);
    main.append(header('Платёж', 'order', o?.statusLabel));
    if (o) main.append(readout([['Тариф', o.label], ['Сумма', amount.format(o.amount)], ['Статус', o.statusLabel]]),
      key('Проверить статус', () => act('payment_status', {orderId: id}, 'Статус заказа обновлён'), {icon: 'refresh'}));
  }
  function referral() {
    const r = account.referral;
    main.append(header('Реферальная ссылка', 'referral'));
    if (!r) { main.append(el('p', 'hint', 'Реферальные данные сейчас недоступны.')); return; }
    if (r.url) main.append(key('Скопировать приглашение', () => copy(r.url, 'Приглашение скопировано').catch(handleError), {style: 'primary', icon: 'copy'}));
    if (r.monitoring_only) { main.append(el('p', 'hint', 'По этой ссылке бонусы не начисляются.')); return; }
    main.append(group('Мои бонусы', readout([['На балансе', r.balance], ['Друзья с оплатой', r.paid_friends],
      ['Ставка начисления', r.rate + '%'], ['Дней для продления', r.bonus_days]])));
    if (r.bonus_days > 0 && !r.pending) main.append(tray(row('Продлить бонусами', 'redeem', 'bonus')));
    if (r.pending) main.append(el('p', 'hint', 'Продление обрабатывается.'),
      refreshKey('Обновить', 'Бонусы обновлены'));
  }
  function redeem() {
    const r = account.referral;
    main.append(header('Продлить бонусами?', 'bonus'));
    if (!r?.bonus_days) { main.append(el('p', 'hint', 'Сейчас нет доступных дней для продления.')); return; }
    const requestId = crypto.randomUUID();
    main.append(readout([['Баланс к списанию', r.balance], ['Дней к подписке', r.bonus_days]]),
      tray(key('Подтвердить продление', () => act('redeem', {request_id: requestId}, 'Запрос на продление принят', back), {style: 'green', icon: 'check'}),
        key('Отмена', back)));
  }
  function help() {
    main.append(header('Поддержка', 'support'), tray(
      row('Написать в поддержку', 'questions', 'questions', 'Вопрос и ответы команды'),
      row('Как подключиться', 'guide', 'guide', 'Установка и настройка клиента'),
      row('Правила и конфиденциальность', 'documents', 'documents')
    ));
  }
  function questions(orderId) {
    const order = data.browser && /^MV-[A-F0-9]{10}$/.test(orderId) ? 'Заказ ' + orderId : '';
    main.append(header('Вопросы в поддержку', 'questions', order));
    if (account.can_ask) {
      const form = el('form');
      const label = el('label', '', 'Твой вопрос'); label.htmlFor = 'question';
      const text = el('textarea'); text.id = 'question'; text.required = true;
      const prefix = order ? order + '. ' : '';
      text.maxLength = 1000 - prefix.length;
      text.placeholder = 'На каком устройстве возникла проблема?'; text.value = question;
      text.addEventListener('input', () => { question = text.value; questionId = null; });
      form.append(label, text, key('Отправить вопрос', null, {style: 'green', icon: 'send', submit: true}));
      form.addEventListener('submit', event => {
        event.preventDefault();
        const value = text.value.trim();
        if (!value) { text.focus(); return; }
        questionId ||= crypto.randomUUID();
        act('ask', {request_id: questionId, message: prefix + value}, 'Вопрос отправлен', () => {question = ''; questionId = null; render(false);});
      });
      main.append(form);
    }
    if (account.support_url) main.append(key('Поддержка в Telegram', null, {href: account.support_url, icon: 'support'}));
    main.append(el('h2', '', 'Мои обращения'));
    if (!account.tickets.length) main.append(el('p', 'hint', 'Здесь появятся твои вопросы и ответы поддержки.'));
    for (const ticket of account.tickets) {
      const article = sheet([['Вопрос №' + ticket.id, ticket.message], [ticket.answer ? 'Ответ поддержки' : 'Статус', ticket.answer || 'Ожидает ответа']]);
      article.querySelector('p').className = 'question';
      main.append(article);
    }
    main.append(refreshKey('Обновить ответы', 'Ответы обновлены'));
  }
  function guide() {
    main.append(header('Как подключиться', 'guide'), tray(row('Установить VPN-клиент', 'install', 'device', 'Happ или INCY')),
      sheet([['1. Скопируй ссылку', 'На главной выбери нужный профиль и нажми «Скопировать ссылку».'],
        ['2. Добавь подписку', 'Открой Happ или INCY и добавь подписку из буфера обмена.'],
        ['3. Включи VPN', 'Обнови подписку в клиенте и выбери профиль. Состояние соединения видно в самом клиенте.']]),
      key('К выбору профиля', () => go('home'), {style: 'primary', icon: 'profile'}));
  }
  function install() {
    main.append(header('Установить VPN-клиент', 'guide', 'Выбери своё устройство'),
      tray(...Object.entries(platforms).map(([id, [label]]) => row(label, 'platform/' + id, 'device'))));
  }
  function platform(id) {
    const [label, info, links] = platforms[id];
    main.append(header(label, 'device', info), tray(...links.map(([name, href]) => key(name, null, {href, icon: 'guide', tail: 'chevron', style: 'row'}))));
  }
  function documents() {
    main.append(header('Правила и конфиденциальность', 'documents'), tray(
      row('Правила', 'terms', 'terms', 'Пробный доступ и продление'),
      row('Конфиденциальность', 'privacy', 'privacy', 'Данные подписки и платежей')
    ));
  }
  // The text and the two public anchors come from the bot cards in miniapp/runtime-test/bot-code.patch.
  function terms() {
    main.append(header('Правила', 'terms'), sheet([
      ['Пробный период', data.browser ? 'Пробный доступ можно начать в кабинете, если он доступен твоему аккаунту.' : 'При первом запуске ты получаешь три бесплатных дня.'],
      ['Личная ссылка', 'Храни ссылку для Happ или INCY у себя.'],
      ['При продлении', 'Оставшиеся дни сохранятся.']
    ]));
    const doc = account.documents.find(item => /условия|правила/i.test(item.label));
    if (doc) main.append(key(doc.label, null, {href: doc.url, icon: 'documents'}));
  }
  function privacy() {
    main.append(header('Конфиденциальность', 'privacy'), sheet([
      ['Для выдачи доступа', data.browser ? 'Кабинет хранит способ входа, подписку и привязанные устройства. По желанию можно подключить Telegram.' : 'Бот использует Telegram ID, имя, сведения о подписке и устройствах для выдачи доступа.'],
      ['При оплате', 'Email нужен для чека. Данные карты ты вводишь на странице банка.'],
      ['В поддержке', 'Сообщения в поддержку видит владелец сервиса.']
    ]));
    const doc = account.documents.find(item => /данных|конфиденциальност/i.test(item.label));
    if (doc) main.append(key(doc.label, null, {href: doc.url, icon: 'privacy'}));
  }
  // Load private records only after opening an owner screen. Discard replies for closed screens.
  async function ownerScreen(title, icon, action, params, draw) {
    const body = el('div', 'owner-content');
    body.setAttribute('aria-busy', 'true');
    body.append(el('p', 'hint', 'Загрузка…'));
    main.append(header(title, icon), body);
    try {
      const result = await data.action(action, params);
      if (!body.isConnected || account?.developer !== true) return;
      body.replaceChildren();
      draw(body, result);
    } catch (error) {
      if (!body.isConnected) return;
      if (error.status === 401) return handleError(error);
      body.replaceChildren(el('p', 'hint', error.message), key('Повторить', () => render(false), {icon: 'refresh'}));
    } finally { body.removeAttribute('aria-busy'); }
  }

  function owner() {
    ownerScreen('Панель владельца', 'devices', 'owner_summary', {}, (body, stats) => {
      body.append(readout([['Клиентов', stats.clients], ['Активных подписок', stats.active ?? 'Нет данных'],
        ['Открытых обращений', stats.open_tickets]]), tray(
        row('Клиенты', 'owner-clients/1', 'devices'),
        row('Диалоги поддержки', 'owner-tickets/1', 'support')
      ));
    });
  }

  function ownerPager(body, route, {page, pages}) {
    if (pages <= 1) return;
    const controls = [];
    if (page > 1) controls.push(key('Предыдущая страница', () => go(route + '/' + (page - 1)), {icon: 'back'}));
    if (page < pages) controls.push(key('Следующая страница', () => go(route + '/' + (page + 1)), {tail: 'chevron'}));
    body.append(group('Страница ' + page + ' из ' + pages, ...controls));
  }

  const clientStatuses = {active: 'Активна', blocked: 'Доступ заблокирован', expired: 'Истекла',
    none: 'Нет подписки', unavailable: 'Данные временно недоступны', permanent: 'Бессрочная'};
  function clientStatus(client) {
    return clientStatuses[client.status] || 'Нет данных';
  }
  function ownerClients(page = '1') {
    ownerScreen('Клиенты', 'devices', 'owner_clients', {page: Number(page)}, (body, list) => {
      if (list.clients.length) body.append(tray(...list.clients.map(client =>
        row(client.name || 'Клиент ' + client.id, 'owner-client/' + client.id, 'device', clientStatus(client)))));
      else body.append(el('p', 'hint', 'Список клиентов пуст.'));
      ownerPager(body, 'owner-clients', list);
    });
  }

  function ownerClient(id, operation) {
    ownerScreen(operation ? 'Подтверждение' : 'Карточка клиента', 'device', 'owner_client', {client: id}, (body, client) => {
      const telegramId = Object.hasOwn(client, 'telegram_id') ? client.telegram_id : client.id;
      body.append(readout([['Клиент', client.name || 'Без имени'], ['Telegram ID', telegramId ?? 'Не привязан'],
        ['Подписка', clientStatus(client)], ['Действует до', client.expires_at ? calendar.format(client.expires_at * 1000) : client.status === 'active' ? 'Бессрочно' : '—']]));
      if (operation) { ownerConfirm(body, client, operation); return; }
      if (client.devices === null) body.append(el('p', 'hint', 'Список устройств временно недоступен.'));
      else if (client.devices.length) body.append(group('Устройства', readout(client.devices.map(device => ['Устройство', device.label]))));
      else body.append(el('p', 'hint', 'Привязанных устройств нет.'));
      if (!client.can_manage) return;
      const terms = el('section', 'tool');
      const toggle = key('Срок подписки', () => {
        terms.hidden = !terms.hidden;
        toggle.setAttribute('aria-expanded', String(!terms.hidden));
      }, {icon: 'subscription', tail: 'chevron'});
      terms.id = 'owner-term-choices'; terms.hidden = true;
      toggle.setAttribute('aria-controls', terms.id);
      toggle.setAttribute('aria-expanded', 'false');
      const route = 'owner-client/' + client.id + '/';
      const choices = el('div', 'selector');
      for (const days of client.day_options) {
        choices.append(key('+' + days + ' дн.', () => go(route + days)), key('−' + days + ' дн.', () => go(route + -days)));
      }
      terms.append(choices);
      const blocked = client.status === 'blocked';
      const accessKey = key(blocked ? 'Открыть доступ' : 'Заблокировать доступ',
        () => go(route + (blocked ? 'open' : 'block')), {icon: 'privacy'});
      body.append(client.day_options.length ? tray(toggle, accessKey) : tray(accessKey), terms);
    });
  }

  function ownerConfirm(body, client, operation) {
    const blocked = client.status === 'blocked';
    const access = operation === 'block' || operation === 'open';
    const days = Number(operation);
    if (!client.can_manage || (access ? (operation === 'open') !== blocked :
        !client.day_options.includes(Math.abs(days)) || String(days) !== operation)) {
      body.append(el('p', 'hint', 'Действие недоступно для текущего состояния подписки.'));
      return;
    }
    const label = access ? (operation === 'open' ? 'Открыть доступ к VPN' : 'Заблокировать доступ к VPN') :
      (days > 0 ? 'Увеличить срок на ' : 'Сократить срок на ') + Math.abs(days) + ' дн.';
    const requestId = crypto.randomUUID();
    body.append(readout([['Изменение', label]]));
    const submit = key('Подтвердить изменение', async () => {
      if (submit.disabled) return;
      submit.disabled = true;
      try {
        const args = {client: client.id, request_id: requestId};
        if (access) await data.action('owner_access', {...args, enabled: operation === 'open'});
        else await data.action('owner_days', {...args, days});
        if (!body.isConnected) return;
        if (history.state?.level > 0) back();
        else {
          history.replaceState({level: 0}, '', '#owner-client/' + client.id);
          render();
        }
        announce('Изменение сохранено');
      } catch (error) {
        if (body.isConnected) { submit.disabled = false; handleError(error); }
      }
    }, {style: operation === 'block' || days < 0 ? 'danger' : 'green'});
    body.append(tray(submit, key('Отмена', back)));
  }

  function ownerTickets(page = '1') {
    ownerScreen('Диалоги поддержки', 'support', 'owner_tickets', {page: Number(page)}, (body, list) => {
      if (!list.tickets.length) body.append(el('p', 'hint', 'Открытых обращений нет.'));
      for (const ticket of list.tickets) {
        const card = sheet([['Обращение №' + ticket.id + ' · ' + ticket.name, ticket.message]]);
        card.querySelector('p').className = 'question';
        const form = el('form');
        form.hidden = true;
        const open = key('Ответить на обращение №' + ticket.id, () => {
          form.hidden = false; open.hidden = true; field.focus();
        }, {icon: 'questions'});
        const field = el('textarea');
        field.id = 'owner-answer-' + ticket.id; field.required = true; field.maxLength = 1000;
        const label = el('label', '', 'Текст ответа'); label.htmlFor = field.id;
        const submit = key('Отправить ответ', null, {submit: true, style: 'green', icon: 'send'});
        form.append(label, field, submit);
        form.addEventListener('submit', async event => {
          event.preventDefault();
          const message = field.value.trim();
          if (!message || submit.disabled) return;
          submit.disabled = true;
          try {
            await data.action('owner_answer', {ticket: ticket.id, message});
            if (form.isConnected) { render(false); announce('Ответ сохранён'); }
          } catch (error) {
            if (form.isConnected) { submit.disabled = false; handleError(error); }
          }
        });
        body.append(card, open, form);
      }
      ownerPager(body, 'owner-tickets', list);
    });
  }
  const ownerViews = {owner, 'owner-clients': ownerClients, 'owner-client': ownerClient, 'owner-tickets': ownerTickets};
  const screens = {home, subscription, devices, unlink, plans, order, referral, redeem, help, questions, guide, install, platform, documents, terms, privacy};
  const browserUI = {main, el, key, header, tray, readout, go, load, refresh, handleError, amount};
  if (data.browser) {
    delete screens.referral;
    delete screens.redeem;
    screens.account = () => data.identityScreen(browserUI, account);
    screens.checkout = months => data.checkoutScreen(browserUI, account, months);
  }
  function render(focus = true) {
    if (!account) return;
    const [view, id, operation] = currentPath().split('/');
    const ownerView = account.developer === true && Object.hasOwn(ownerViews, view);
    const customerView = Object.hasOwn(screens, view) && (view !== 'platform' || Object.hasOwn(platforms, id));
    const name = ownerView || customerView ? view : 'home';
    viewVersion += 1;
    main.replaceChildren();
    nav.replaceChildren();
    if (name !== 'home') nav.append(key('Назад', back, {icon: 'back'}));
    backButton?.[name === 'home' ? 'hide' : 'show']();
    for (const link of variants) {
      link.hash = name === 'home' ? '' : '#' + currentPath();
      if (link.dataset.variant === edition) link.setAttribute('aria-current', 'page');
    }
    if (ownerView) ownerViews[view](id, operation);
    else screens[name](id);
    if (focus) { window.scrollTo(0, 0); main.focus({preventScroll: true}); }
  }
  function handleError(error) {
    if (error.status === 401) {
      account = null;
      chosen = null;
      question = '';
      questionId = null;
      if (data.browser) data.signIn(browserUI);
      else showRetry(error.message, load);
    } else announce(error.message);
  }
  function showRetry(message, retry) {
    viewVersion += 1;
    main.replaceChildren(el('p', 'hint', message), key('Повторить', retry, {icon: 'refresh'}));
    nav.replaceChildren();
    backButton?.hide();
  }
  async function load() {
    if (pending) return;
    pending = true;
    main.replaceChildren(el('p', 'hint', 'Загружаем твою подписку…'));
    try {
      account = await data.start();
      chosen = account.profiles[0]?.id;
      render(false);
    } catch (error) {
      if (data.browser && error.status === 401) handleError(error);
      else showRetry(error.message, load);
    }
    finally { pending = false; }
  }
  if (account) render(false);
  else load();
})();
