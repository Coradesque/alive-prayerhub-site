// Exclusão da conta pelo site. Os dados vão direto para a função account-deletion do Supabase do Livety Dwell,
// que confere tudo no banco (nome completo, nascimento, e-mail, pergunta e resposta) e exclui a conta.
(function () {
  'use strict';
  var endpoint = 'https://kgqfxykcuziunqnzbqtc.supabase.co/functions/v1/account-deletion';
  var form = document.getElementById('exclusao');
  var fields = {
    nome: document.getElementById('nome'),
    nascimento: document.getElementById('nascimento'),
    email: document.getElementById('email'),
    pergunta: document.getElementById('pergunta'),
    resposta: document.getElementById('resposta'),
    definitiva: document.getElementById('definitiva'),
  };
  var send = document.getElementById('enviar');
  var result = document.getElementById('resultado');
  var done = document.getElementById('concluido');
  var doneText = document.getElementById('concluido-texto');
  var show = document.getElementById('mostrar');
  var tried = false;

  // 08031985 → 08/03/1985, como no aplicativo.
  fields.nascimento.addEventListener('input', function () {
    var digits = fields.nascimento.value.replace(/\D/g, '').slice(0, 8);
    fields.nascimento.value = [digits.slice(0, 2), digits.slice(2, 4), digits.slice(4)].filter(Boolean).join('/');
  });

  show.addEventListener('click', function () {
    var visible = fields.resposta.type === 'password';
    fields.resposta.type = visible ? 'text' : 'password';
    show.textContent = visible ? 'Ocultar' : 'Mostrar';
    show.setAttribute('aria-pressed', String(visible));
  });

  /** "dd/mm/aaaa" de uma data que existe → "aaaa-mm-dd". */
  function isoDate(text) {
    var match = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(text.trim());
    if (!match) return null;
    var day = Number(match[1]), month = Number(match[2]), year = Number(match[3]);
    var check = new Date(Date.UTC(year, month - 1, day));
    if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return null;
    if (year < 1900 || check.getTime() > Date.now()) return null;
    return match[3] + '-' + match[2] + '-' + match[1];
  }

  function errors() {
    var email = fields.email.value.trim();
    var answer = fields.resposta.value.trim();
    var name = fields.nome.value.trim();
    return {
      nome: !name ? 'Informe seu nome completo.' : name.length < 2 ? 'Use pelo menos 2 caracteres.' : null,
      nascimento: !fields.nascimento.value.trim() ? 'Informe a data de nascimento.' : isoDate(fields.nascimento.value) ? null : 'Informe uma data válida, como 08/03/1985.',
      email: !email ? 'Informe o e-mail da conta.' : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? null : 'Informe um e-mail válido, como nome@exemplo.com.',
      pergunta: fields.pergunta.value ? null : 'Escolha a pergunta secreta.',
      resposta: !answer ? 'Informe a resposta.' : answer.length < 2 ? 'Use pelo menos 2 caracteres.' : null,
      definitiva: fields.definitiva.checked ? null : 'Confirme que entende que a exclusão é definitiva.',
    };
  }

  function paint() {
    var found = errors();
    var first = null;
    Object.keys(found).forEach(function (key) {
      var note = document.getElementById(key + '-erro');
      note.textContent = found[key] || '';
      note.hidden = !found[key];
      fields[key].setAttribute('aria-invalid', found[key] ? 'true' : 'false');
      if (found[key] && !first) first = fields[key];
    });
    return first;
  }

  Object.keys(fields).forEach(function (key) {
    fields[key].addEventListener(key === 'pergunta' || key === 'definitiva' ? 'change' : 'input', function () { if (tried) paint(); });
  });

  function say(text, tone) {
    result.textContent = text;
    result.className = tone === 'error' ? 'status error-box' : 'status';
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    tried = true;
    var first = paint();
    if (first) { first.focus(); return; }
    send.disabled = true;
    send.textContent = 'Conferindo os dados…';
    say('Conferindo os dados. Isso leva alguns segundos.', 'info');
    var email = fields.email.value.trim();
    fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: fields.nome.value.trim(),
        birthDate: isoDate(fields.nascimento.value),
        email: email,
        question: Number(fields.pergunta.value),
        answer: fields.resposta.value,
        confirm: true,
      }),
    }).then(function (response) {
      return response.json().catch(function () { return { status: 'unavailable' }; });
    }).then(function (data) {
      if (data.status === 'deleted') {
        form.hidden = true;
        doneText.textContent = data.mailed
          ? 'Sua conta foi excluída. Enviamos a confirmação para ' + email.toLowerCase() + '.'
          : 'Sua conta foi excluída. Não foi possível enviar o e-mail de confirmação agora; se precisar de um comprovante, escreva para alive.prayerhub@gmail.com.';
        done.hidden = false;
        done.focus();
        return;
      }
      fields.resposta.value = '';
      if (data.status === 'locked') say('Muitas tentativas erradas para este e-mail. Por segurança, novas tentativas ficam bloqueadas por um tempo, que aumenta se os erros continuarem. Tente mais tarde ou exclua a conta pelo aplicativo.', 'error');
      else if (data.status === 'throttled') say('O servidor recebeu muitas tentativas em pouco tempo. Aguarde e tente novamente mais tarde.', 'error');
      else if (data.status === 'mismatch') say('Os dados não conferem. Confira o nome completo, a data de nascimento, o e-mail, a pergunta e a resposta, exatamente como no cadastro.', 'error');
      else if (data.status === 'invalid') say('Preencha todos os campos e tente novamente.', 'error');
      else say('Não foi possível falar com o servidor agora. Tente novamente em alguns minutos.', 'error');
    }).catch(function () {
      say('Sem conexão com o servidor. Confira a internet e tente novamente.', 'error');
    }).then(function () {
      send.disabled = false;
      send.textContent = 'Excluir minha conta';
    });
  });
})();
