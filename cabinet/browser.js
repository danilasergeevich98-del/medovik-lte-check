/* Same-origin browser adapter for the customer cabinet. Session secrets stay in HttpOnly cookies. */
(() => {
  'use strict';
  const emailOnly = document.documentElement.dataset.emailOnly === 'true';

  for (const link of document.querySelectorAll('link[data-screen-style]')) {
    if (link.sheet) link.media = 'all';
    else link.addEventListener('load', () => { link.media = 'all'; }, {once: true});
  }

  async function post() {
    throw Object.assign(new Error('Тестовый кабинет'), {status: 401});
  }

  function externalUrl(value, telegram = false) {
    const url = new URL(value);
    if (url.protocol !== 'https:' || !url.hostname || url.username || url.password ||
        (telegram && url.origin !== 'https://t.me'))
      throw new Error('Ссылка недоступна. Обнови страницу и попробуй ещё раз.');
    return url.href;
  }

  function form(ui, {label, type, value = '', button, submit, sessionNeeded = false, receipt = false}) {
    const node = ui.el('form', 'browser-form');
    const field = ui.el('input');
    field.id = 'browser-input';
    field.type = type;
    field.required = true;
    field.value = value;
    field.spellcheck = false;
    field.autocomplete = type === 'email' ? 'email' : label.startsWith('Код') ? 'one-time-code' : 'username';
    field.inputMode = type === 'email' ? 'email' : label.startsWith('Код') ? 'numeric' : 'text';
    field.maxLength = type === 'email' ? 254 : 33;
    const caption = ui.el('label', '', label);
    caption.htmlFor = field.id;
    const error = ui.el('p', 'form-error');
    error.setAttribute('role', 'alert');
    const send = ui.key(button, null, {submit: true, style: 'primary', tail: 'enter'});
    if (receipt && value) {
      const note = ui.el('div', 'receipt-note');
      const edit = ui.el('button', 'receipt-edit', 'Изменить');
      edit.type = 'button';
      note.append(ui.el('span', '', 'Чек отправим на ' + value), edit);
      caption.hidden = field.hidden = true;
      edit.addEventListener('click', () => {
        note.hidden = true;
        caption.hidden = field.hidden = false;
        field.focus();
      });
      node.append(note);
    }
    node.append(caption, field, error, send);
    node.addEventListener('submit', async event => {
      event.preventDefault();
      if (send.disabled) return;
      send.disabled = true;
      error.textContent = '';
      node.setAttribute('aria-busy', 'true');
      try { await submit(field.value.trim(), node); }
      catch (reason) {
        if (!node.isConnected) return;
        if (sessionNeeded && reason.status === 401) ui.handleError(reason);
        else error.textContent = reason.message;
      } finally {
        send.disabled = false;
        node.removeAttribute('aria-busy');
      }
    });
    return node;
  }

  function operation(ui, label, run, options = {}) {
    const button = ui.key(label, async () => {
      if (button.disabled) return;
      button.disabled = true;
      try { await run(button); }
      catch (error) { if (button.isConnected) ui.handleError(error); }
      finally { button.disabled = false; }
    }, options);
    return button;
  }

  function clearScreen(ui, title, detail) {
    document.getElementById('nav').replaceChildren();
    ui.main.replaceChildren(ui.header(title, 'profile', detail));
  }

  const pendingKey = 'medovik-login-challenge';
  function rememberChallenge(pending) {
    // The form itself holds the challenge. Storage only restores it after reloading the tab.
    try {
      if (pending) sessionStorage.setItem(pendingKey, JSON.stringify(pending));
      else sessionStorage.removeItem(pendingKey);
    } catch { /* Private browsing can disable Web Storage. */ }
  }

  async function requestEmailCode(ui, address, node) {
    const result = await post('email/start', {email: address});
    if (result.authenticated) {
      rememberChallenge(null);
      if (node.isConnected) await ui.load();
      return;
    }
    const pending = {kind: 'email', address, challenge: result.challenge, until: Date.now() + 600000};
    rememberChallenge(pending);
    if (node.isConnected) codeScreen(ui, pending);
  }

  function codeScreen(ui, pending) {
    const expired = pending.until <= Date.now();
    clearScreen(ui, expired ? 'Код истёк' : 'Проверь почту', expired
      ? 'Запроси новое письмо с кодом для входа.'
      : 'Обычно письмо приходит за 30–60 секунд.');
    if (!expired) {
    ui.main.append(form(ui, {label: 'Код из письма',
      type: 'text', button: 'Войти',
      async submit(code, node) {
        try {
          await post('email/verify', {challenge: pending.challenge, code});
        } catch (error) {
          if (error.status === 401) throw new Error('Код неверный или истёк. Проверь цифры или запроси новый код.');
          throw error;
        }
        rememberChallenge(null);
        if (node.isConnected) await ui.load();
      }}));
    }
    function changeAddress() {
      rememberChallenge(null);
      signIn(ui);
    }
    if (pending.address) {
      ui.main.append(operation(ui, 'Запросить новый код', button => requestEmailCode(ui, pending.address, button)));
    }
    ui.main.append(ui.key(pending.address ? 'Изменить почту' : 'Запросить новый код', changeAddress));
    ui.main.querySelector('input')?.focus();
  }

  function signIn(ui) {
    let pending;
    try { pending = JSON.parse(sessionStorage.getItem(pendingKey)); } catch {}
    if (pending?.kind === 'email' && (pending.address || pending.until > Date.now())) {
      codeScreen(ui, pending);
      return;
    }
    rememberChallenge(null);
    clearScreen(ui, 'Личный кабинет');
    const header = ui.main.querySelector('header');
    header.classList.add('login-header');
    const mark = ui.el('img');
    mark.src = 'login-mark.png';
    mark.alt = '';
    header.firstElementChild.replaceWith(mark);
    const instructions = ui.el('p');
    for (const line of ['Введи почту и подтверди вход кодом', 'из письма. Затем выбери тариф', 'и получи ссылку на VPN.']) {
      instructions.append(ui.el('span', '', line + ' '));
    }
    header.lastElementChild.append(instructions);
    const preview = form(ui, {label:'Email', type:'email', button:'Получить код', submit:async () => {}});
    preview.querySelector('input').disabled = true;
    preview.querySelector('button').disabled = true;
    ui.main.append(ui.el('p','hint','Проверка LTE · MK-02. Вводить почту не нужно.'), preview);
    const documents = ui.el('div', 'login-documents');
    const privacy = ui.el('details');
    privacy.append(ui.el('summary', '', 'Обработка персональных данных'),
      ui.el('p', '', 'Medovik использует email для входа и отправки кода. Адрес и письмо с кодом передаются почтовому сервису Resend. Данные кабинета хранятся на сервере в России.'),
      ui.el('p', '', 'При покупке адрес для чека передаётся платёжному сервису. Если привязать Telegram, подписка будет связана с твоим Telegram ID.'));
    function documentLink(label, section) {
      const link = ui.el('a', '', label);
      link.href = 'https://happ.danilaleshanov.ru/medovik/#' + section;
      link.target = '_blank';
      link.rel = 'noopener';
      return link;
    }
    privacy.append(documentLink('Обработка данных и контакты продавца', 'privacy'));
    const terms = ui.el('details');
    terms.append(ui.el('summary', '', 'Условия подписки и возврата'),
      ui.el('p', '', 'До оплаты ты увидишь срок подписки и полную стоимость. По вопросам возврата напиши продавцу и укажи номер заказа, дату и сумму оплаты.'),
      documentLink('Полные условия и контакты продавца', 'terms'));
    documents.append(privacy, terms);
    ui.main.append(documents);
  }

  function telegramButton(ui, cancel) {
    return operation(ui, 'Привязать Telegram', async button => {
      function confirmCode(ticket, url) {
        clearScreen(ui, 'Привязка Telegram', url
          ? 'Открой бот, нажми «Старт» и подтверди запрос.'
          : 'Проверь чат с ботом. Код действует 10 минут. Если код не пришёл, вернись назад и выбери «Привязать через бота».');
        if (url) ui.main.append(ui.key('Открыть бот Medovik', null, {href: externalUrl(url, true), icon: 'send'}));
        ui.main.append(
        form(ui, {label: 'Код из личного чата с ботом', type: 'text',
          button: 'Подтвердить привязку',
          async submit(code, node) {
            try { await post('telegram/confirm', {ticket, code}); }
            catch (error) {
              if (error.status === 409)
                throw new Error('У этих аккаунтов уже есть отдельные данные. Обратись в поддержку для привязки.');
              throw error;
            }
            if (node.isConnected) await ui.load();
          }}), ui.key('Назад', cancel));
      }
      clearScreen(ui, 'Привязка Telegram', 'Введи имя пользователя с @ или без. Бот пришлёт код в личный чат.');
      const openBot = operation(ui, 'Привязать через бота', async node => {
        const {ticket, url} = await post('telegram/start', {purpose: 'link'});
        if (node.isConnected) confirmCode(ticket, url);
      });
      ui.main.append(form(ui, {label: 'Имя пользователя Telegram', type: 'text', button: 'Отправить код',
        async submit(identifier, node) {
          const {ticket} = await post('telegram/code', {identifier});
          if (node.isConnected) confirmCode(ticket);
        }}), openBot, ui.key('Назад', cancel));
    }, {icon: 'profile'});
  }

  function identityScreen(ui, account) {
    const identity = account.browser;
    ui.main.append(ui.header('Мой аккаунт', 'profile'),
      ui.readout([['Почта для входа', identity.email || 'Не привязана'],
        ['Telegram', identity.telegramLinked ? 'Подключён' : 'Не привязан']]));
    if (!emailOnly && !identity.telegramLinked) {
      ui.main.append(ui.el('p', 'hint', 'Подключи свой Telegram, чтобы пользоваться этой подпиской в боте.'),
        telegramButton(ui, () => ui.load()));
    } else if (!identity.email) {
      ui.main.append(ui.el('p', 'hint', 'Чтобы добавить вход по почте, выйди, войди по email и сразу привяжи этот Telegram.'));
    }
    ui.main.append(operation(ui, 'Выйти из кабинета', async () => {
      await post('logout');
      rememberChallenge(null);
      location.replace(location.pathname);
    }));
  }

  let attempt;
  function checkoutScreen(ui, account, months) {
    const tariff = account.payments.tariffs.find(item => String(item.months) === months);
    if (!tariff || !account.payments.checkoutAvailable) {
      ui.main.append(ui.header('Оплата недоступна', 'plans', account.payments.message),
        ui.key('Тарифы и история платежей', () => ui.go('plans')));
      return;
    }
    ui.main.append(ui.header('Оплата подписки', 'plans'),
      ui.readout([['Тариф', tariff.label], ['К оплате', ui.amount.format(tariff.amount)]]));
    const email = account.receiptEmail || '';
    const checkout = form(ui, {label: 'Email для чека', type: 'email', value: email,
      button: 'Оплатить', sessionNeeded: true, receipt: true,
      async submit(address, node) {
        if (!attempt || attempt.tariff !== tariff.id || attempt.email !== address)
          attempt = {id: crypto.randomUUID(), tariff: tariff.id, email: address};
        const result = await action('checkout', {tariff: tariff.id, email: address, request_id: attempt.id});
        if (!node.isConnected) return;
        if (typeof result.orderId !== 'string' || !result.orderId)
          throw new Error('Не удалось получить номер заказа. Повтори запрос.');
        attempt.orderId = result.orderId;
        const destination = result.url ? externalUrl(result.url) : null;
        history.replaceState({level: 0}, '', '#order/' + encodeURIComponent(result.orderId));
        if (destination) {
          location.assign(destination);
        } else {
          // The bank can accept a request without returning the payment link. Show the real order.
          if (!['creating', 'email', 'pending'].includes(result.status)) attempt = null;
          await ui.load();
        }
      }});
    ui.main.append(checkout, operation(ui, 'К истории платежей', async button => {
      await ui.refresh();
      if (button.isConnected) ui.go('plans');
    }, {icon: 'order'}));
  }

  function orderScreen(ui, id) {
    ui.main.append(ui.header('Платёж', 'order'));
    const details = ui.el('section', 'tool');
    const retry = operation(ui, 'Проверить статус', update, {icon: 'refresh'});
    ui.main.append(details, retry);
    async function update() {
      if (!id || id.length > 128) {
        details.replaceChildren(ui.el('p', 'hint', 'Заказ не найден.'));
        retry.remove();
        return;
      }
      retry.disabled = true;
      details.setAttribute('aria-busy', 'true');
      try {
        const {order} = await action('payment_status', {orderId: id});
        if (!details.isConnected) return;
        details.replaceChildren(ui.readout([['Номер заказа', id], ['Тариф', order.label], ['Сумма', ui.amount.format(order.amount)],
          ['Статус', order.statusLabel]]));
        if (attempt?.orderId === id && ['paid', 'closed', 'refunded'].includes(order.status)) attempt = null;
        if (order.status === 'paid') {
          details.append(operation(ui, 'К подключению', async button => {
            await ui.refresh();
            if (button.isConnected) ui.go('home');
          }, {style: 'primary', icon: 'profile'}));
        } else if (order.status === 'creating' || order.status === 'granting') {
          details.append(ui.el('p', 'hint', 'Проверь статус через минуту.'));
        }
        if (order.status === 'review' || order.status === 'creating') {
          details.append(ui.key('Написать в поддержку', () => ui.go('questions/' + encodeURIComponent(id)), {icon: 'support'}));
        }
      } catch (error) {
        if (!details.isConnected) return;
        if (error.status === 401) ui.handleError(error);
        else details.replaceChildren(ui.el('p', 'hint', error.message));
      } finally {
        details.removeAttribute('aria-busy');
        retry.disabled = false;
      }
    }
    details.append(ui.el('p', 'hint', 'Проверяем заказ…'));
    update();
  }

  const referralCodes = new URLSearchParams(location.search).getAll('ref');
  const referral = referralCodes.length === 1 && /^[A-Za-z0-9_-]{16}$/.test(referralCodes[0]) ? referralCodes[0] : null;
  function action(name, args) {
    const body = {action: name, ...args};
    if (referral && ['trial', 'checkout', 'ask'].includes(name)) body.ref = referral;
    return post('action', body);
  }
  const state = () => post('state');
  // A return from the bank or a restored back-forward-cache page must re-read settlement/session.
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  window.keycapData = {browser: true, start: state, state, action, signIn, checkoutScreen, orderScreen, identityScreen,
    async profile(id) {
      const result = await action('profile', {profile: id});
      return externalUrl(result.url);
    }
  };
})();
