const formEvento = document.getElementById('form-evento');
const tituloFormEvento = document.getElementById('titulo-form-evento');
const inputEventoId = document.getElementById('evento-id');
const inputTitulo = document.getElementById('titulo');
const inputData = document.getElementById('data');
const inputLocal = document.getElementById('local');
const inputVagas = document.getElementById('vagas');
const inputDescricao = document.getElementById('descricao');
const btnSalvarEvento = document.getElementById('btn-salvar-evento');
const btnCancelarEdicao = document.getElementById('btn-cancelar-edicao');
const msgEvento = document.getElementById('msg-evento');

const formInscricao = document.getElementById('form-inscricao');
const selectEvento = document.getElementById('select-evento');
const inputNome = document.getElementById('nome');
const inputEmail = document.getElementById('email');
const btnInscrever = document.getElementById('btn-inscrever');
const msgInscricao = document.getElementById('msg-inscricao');

const listaEventos = document.getElementById('lista-eventos');
const filtroEvento = document.getElementById('filtro-evento');
const listaInscricoes = document.getElementById('lista-inscricoes');
const msgListaInscricoes = document.getElementById('msg-lista-inscricoes');

let eventosCache = [];

function exibirMensagem(elemento, texto, tipo) {
  elemento.textContent = texto;
  elemento.className = tipo ? `mensagem ${tipo}` : 'mensagem';
}

function formatarData(dataIso) {
  if (!dataIso || !dataIso.includes('-')) return dataIso || '';
  const [ano, mes, dia] = dataIso.split('-');
  return `${dia}/${mes}/${ano}`;
}

function formatarDataHora(texto) {
  if (!texto) return '-';
  const [dataParte, horaParte] = texto.split(' ');
  const dataBr = formatarData(dataParte);
  return horaParte ? `${dataBr} ${horaParte.slice(0, 5)}` : dataBr;
}

async function requisicao(url, opcoes = {}) {
  try {
    const resposta = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...opcoes
    });

    if (resposta.status === 204) {
      return null;
    }

    const dados = await resposta.json().catch(() => ({}));
    if (!resposta.ok) {
      throw new Error(dados.erro || 'Erro ao processar requisição.');
    }

    return dados;
  } catch (err) {
    if (err.name === 'TypeError') {
      throw new Error('Falha de conexão com o servidor.');
    }
    throw err;
  }
}

function atualizarBotaoInscricao() {
  const idSelecionado = Number(selectEvento.value);
  const evento = eventosCache.find((e) => e.id === idSelecionado);
  btnInscrever.disabled = Boolean(evento && evento.vagasRestantes <= 0);
}

function preencherSelects(eventos) {
  const valorSelectAtual = selectEvento.value;
  const valorFiltroAtual = filtroEvento.value;

  selectEvento.replaceChildren();
  filtroEvento.replaceChildren();

  const optPadrao = document.createElement('option');
  optPadrao.value = '';
  optPadrao.textContent = eventos.length ? 'Selecione um evento' : 'Nenhum evento disponível';
  selectEvento.appendChild(optPadrao);

  const optFiltroPadrao = document.createElement('option');
  optFiltroPadrao.value = '';
  optFiltroPadrao.textContent = eventos.length ? 'Selecione um evento' : 'Nenhum evento disponível';
  filtroEvento.appendChild(optFiltroPadrao);

  eventos.forEach((ev) => {
    const lotado = ev.vagasRestantes <= 0;

    const opt1 = document.createElement('option');
    opt1.value = String(ev.id);
    opt1.textContent = lotado
      ? `${ev.titulo} (LOTADO)`
      : `${ev.titulo} (${ev.vagasRestantes} de ${ev.vagas} vagas)`;
    opt1.disabled = lotado;
    selectEvento.appendChild(opt1);

    const opt2 = document.createElement('option');
    opt2.value = String(ev.id);
    opt2.textContent = ev.titulo;
    filtroEvento.appendChild(opt2);
  });

  if (eventos.some((e) => String(e.id) === valorSelectAtual && e.vagasRestantes > 0)) {
    selectEvento.value = valorSelectAtual;
  }

  if (eventos.some((e) => String(e.id) === valorFiltroAtual)) {
    filtroEvento.value = valorFiltroAtual;
  } else if (eventos.length > 0) {
    filtroEvento.value = String(eventos[0].id);
  }

  atualizarBotaoInscricao();
}

function renderizarEventos(eventos) {
  listaEventos.replaceChildren();

  if (eventos.length === 0) {
    const vazio = document.createElement('p');
    vazio.textContent = 'Nenhum evento acadêmico cadastrado até o momento.';
    listaEventos.appendChild(vazio);
    return;
  }

  eventos.forEach((ev) => {
    const lotado = ev.vagasRestantes <= 0;

    const card = document.createElement('article');
    card.className = lotado ? 'evento-item lotado' : 'evento-item';

    const info = document.createElement('div');

    const titulo = document.createElement('h3');
    titulo.className = 'evento-titulo';
    titulo.textContent = ev.titulo;

    const meta = document.createElement('p');
    meta.className = 'evento-meta';
    meta.textContent = `Data: ${formatarData(ev.data)} | Local: ${ev.local}`;

    const vagas = document.createElement('p');
    vagas.className = 'vagas';
    vagas.textContent = lotado
      ? `0 de ${ev.vagas} vagas disponíveis (Evento lotado)`
      : `${ev.vagasRestantes} de ${ev.vagas} vagas disponíveis`;

    info.appendChild(titulo);
    info.appendChild(meta);

    if (ev.descricao) {
      const desc = document.createElement('p');
      desc.className = 'evento-desc';
      desc.textContent = ev.descricao;
      info.appendChild(desc);
    }

    info.appendChild(vagas);

    const acoes = document.createElement('div');
    acoes.className = 'evento-acoes';

    const btnInscreverCard = document.createElement('button');
    btnInscreverCard.type = 'button';
    btnInscreverCard.className = 'btn selecionar';
    btnInscreverCard.textContent = lotado ? 'Lotado' : 'Inscrever-se';
    btnInscreverCard.disabled = lotado;
    btnInscreverCard.addEventListener('click', () => {
      selectEvento.value = String(ev.id);
      filtroEvento.value = String(ev.id);
      atualizarBotaoInscricao();
      carregarInscricoes(ev.id);
      inputNome.focus();
    });

    const btnEditar = document.createElement('button');
    btnEditar.type = 'button';
    btnEditar.className = 'btn editar';
    btnEditar.textContent = 'Editar';
    btnEditar.addEventListener('click', () => preencherEdicao(ev));

    const btnExcluir = document.createElement('button');
    btnExcluir.type = 'button';
    btnExcluir.className = 'btn perigo';
    btnExcluir.textContent = 'Excluir';
    btnExcluir.addEventListener('click', () => excluirEvento(ev));

    acoes.appendChild(btnInscreverCard);
    acoes.appendChild(btnEditar);
    acoes.appendChild(btnExcluir);

    card.appendChild(info);
    card.appendChild(acoes);
    listaEventos.appendChild(card);
  });
}

function preencherEdicao(ev) {
  inputEventoId.value = String(ev.id);
  inputTitulo.value = ev.titulo;
  inputData.value = ev.data;
  inputLocal.value = ev.local;
  inputVagas.value = String(ev.vagas);
  inputDescricao.value = ev.descricao || '';

  tituloFormEvento.textContent = 'Editar Evento Acadêmico';
  btnSalvarEvento.textContent = 'Atualizar Evento';
  btnCancelarEdicao.hidden = false;
  exibirMensagem(msgEvento, '', '');
  inputTitulo.focus();
}

function resetarFormEvento() {
  formEvento.reset();
  inputEventoId.value = '';
  tituloFormEvento.textContent = 'Novo Evento Acadêmico';
  btnSalvarEvento.textContent = 'Salvar Evento';
  btnCancelarEdicao.hidden = true;
}

async function excluirEvento(ev) {
  const confirmou = window.confirm(
    `Deseja realmente excluir o evento "${ev.titulo}" e todas as suas inscrições?`
  );
  if (!confirmou) return;

  try {
    await requisicao(`/api/eventos/${ev.id}`, { method: 'DELETE' });
    if (Number(inputEventoId.value) === ev.id) {
      resetarFormEvento();
    }
    exibirMensagem(msgEvento, 'Evento excluído com sucesso.', 'ok');
    await carregarDados();
  } catch (err) {
    exibirMensagem(msgEvento, err.message, 'erro');
  }
}

async function carregarInscricoes(eventoId) {
  listaInscricoes.replaceChildren();
  exibirMensagem(msgListaInscricoes, '', '');

  if (!eventoId) {
    const tr = document.createElement('tr');
    const td = document.createElement('td');
    td.colSpan = 4;
    td.textContent = 'Selecione um evento para visualizar os inscritos.';
    tr.appendChild(td);
    listaInscricoes.appendChild(tr);
    return;
  }

  try {
    const inscricoes = await requisicao(`/api/eventos/${eventoId}/inscricoes`);

    if (inscricoes.length === 0) {
      const tr = document.createElement('tr');
      const td = document.createElement('td');
      td.colSpan = 4;
      td.textContent = 'Nenhuma inscrição registrada para este evento.';
      tr.appendChild(td);
      listaInscricoes.appendChild(tr);
      return;
    }

    inscricoes.forEach((ins) => {
      const tr = document.createElement('tr');

      const tdNome = document.createElement('td');
      tdNome.textContent = ins.nome;

      const tdEmail = document.createElement('td');
      tdEmail.textContent = ins.email;

      const tdData = document.createElement('td');
      tdData.textContent = formatarDataHora(ins.criadaEm);

      const tdAcao = document.createElement('td');
      const btnCancelar = document.createElement('button');
      btnCancelar.type = 'button';
      btnCancelar.className = 'btn perigo';
      btnCancelar.textContent = 'Cancelar';
      btnCancelar.addEventListener('click', () => cancelarInscricao(ins.id));
      tdAcao.appendChild(btnCancelar);

      tr.appendChild(tdNome);
      tr.appendChild(tdEmail);
      tr.appendChild(tdData);
      tr.appendChild(tdAcao);
      listaInscricoes.appendChild(tr);
    });
  } catch (err) {
    exibirMensagem(msgListaInscricoes, err.message, 'erro');
  }
}

async function cancelarInscricao(inscricaoId) {
  try {
    await requisicao(`/api/inscricoes/${inscricaoId}`, { method: 'DELETE' });
    exibirMensagem(msgListaInscricoes, 'Inscrição cancelada com sucesso.', 'ok');
    await carregarDados();
  } catch (err) {
    exibirMensagem(msgListaInscricoes, err.message, 'erro');
  }
}

async function carregarDados() {
  try {
    const eventos = await requisicao('/api/eventos');
    eventosCache = eventos;
    preencherSelects(eventos);
    renderizarEventos(eventos);
    await carregarInscricoes(filtroEvento.value);
  } catch (err) {
    exibirMensagem(msgEvento, err.message, 'erro');
  }
}

formEvento.addEventListener('submit', async (e) => {
  e.preventDefault();
  exibirMensagem(msgEvento, '', '');

  const payload = {
    titulo: inputTitulo.value.trim(),
    data: inputData.value,
    local: inputLocal.value.trim(),
    vagas: Number(inputVagas.value),
    descricao: inputDescricao.value.trim()
  };

  if (payload.titulo.length < 3) {
    exibirMensagem(msgEvento, 'O título deve ter no mínimo 3 caracteres.', 'erro');
    return;
  }

  const idEdicao = inputEventoId.value;
  const url = idEdicao ? `/api/eventos/${idEdicao}` : '/api/eventos';
  const method = idEdicao ? 'PUT' : 'POST';

  try {
    await requisicao(url, {
      method,
      body: JSON.stringify(payload)
    });

    resetarFormEvento();
    exibirMensagem(
      msgEvento,
      idEdicao ? 'Evento atualizado com sucesso.' : 'Evento cadastrado com sucesso.',
      'ok'
    );
    await carregarDados();
  } catch (err) {
    exibirMensagem(msgEvento, err.message, 'erro');
  }
});

btnCancelarEdicao.addEventListener('click', () => {
  resetarFormEvento();
  exibirMensagem(msgEvento, '', '');
});

selectEvento.addEventListener('change', () => {
  atualizarBotaoInscricao();
  if (selectEvento.value) {
    filtroEvento.value = selectEvento.value;
    carregarInscricoes(selectEvento.value);
  }
});

filtroEvento.addEventListener('change', () => {
  carregarInscricoes(filtroEvento.value);
});

formInscricao.addEventListener('submit', async (e) => {
  e.preventDefault();
  exibirMensagem(msgInscricao, '', '');

  const eventoId = selectEvento.value;
  if (!eventoId) {
    exibirMensagem(msgInscricao, 'Selecione um evento para realizar a inscrição.', 'erro');
    return;
  }

  const payload = {
    nome: inputNome.value.trim(),
    email: inputEmail.value.trim()
  };

  try {
    await requisicao(`/api/eventos/${eventoId}/inscricoes`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });

    formInscricao.reset();
    selectEvento.value = eventoId;
    filtroEvento.value = eventoId;
    exibirMensagem(msgInscricao, 'Inscrição realizada com sucesso!', 'ok');
    await carregarDados();
  } catch (err) {
    exibirMensagem(msgInscricao, err.message, 'erro');
  }
});

carregarDados();
