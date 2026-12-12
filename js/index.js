import { buscarHorarios } from './supabase.js';

// Dia de funcionamento (deve ser o mesmo configurado no Supabase)
const DATA_FUNCIONAMENTO = '2026-12-12';

const listaHorarios = document.getElementById('lista-horarios');
const mensagem = document.getElementById('mensagem');
const dataTexto = document.getElementById('data-funcionamento');

function formatarData(dataISO) {
  const [ano, mes, dia] = dataISO.split('-');
  return `${dia}/${mes}/${ano}`;
}

function formatarHora(hora) {
  // O Supabase devolve "11:00:00"; mostramos "11:00"
  return hora.slice(0, 5);
}

function mostrarMensagem(texto) {
  mensagem.textContent = texto;
  mensagem.hidden = false;
}

function esconderMensagem() {
  mensagem.textContent = '';
  mensagem.hidden = true;
}

function irParaAgendamento(hora) {
  const params = new URLSearchParams({
    data: DATA_FUNCIONAMENTO,
    hora: formatarHora(hora),
  });
  window.location.href = `agendar.html?${params.toString()}`;
}

function criarBotaoHorario({ hora, vagas_restantes }) {
  const botao = document.createElement('button');
  botao.type = 'button';
  botao.className = 'horario';

  const horaEl = document.createElement('span');
  horaEl.className = 'horario-hora';
  horaEl.textContent = formatarHora(hora);

  const vagasEl = document.createElement('span');
  vagasEl.className = 'horario-vagas';

  if (vagas_restantes <= 0) {
    botao.disabled = true;
    botao.classList.add('lotado');
    vagasEl.textContent = 'Lotado';
  } else {
    vagasEl.textContent =
      vagas_restantes === 1 ? '1 vaga' : `${vagas_restantes} vagas`;
    botao.addEventListener('click', () => irParaAgendamento(hora));
  }

  botao.append(horaEl, vagasEl);
  return botao;
}

async function carregarHorarios() {
  if (dataTexto) dataTexto.textContent = formatarData(DATA_FUNCIONAMENTO);

  listaHorarios.innerHTML = '';
  mostrarMensagem('Carregando horários...');

  try {
    const horarios = await buscarHorarios(DATA_FUNCIONAMENTO);

    if (!horarios || horarios.length === 0) {
      mostrarMensagem(
        'Não há horários disponíveis. Os agendamentos podem ter sido encerrados.'
      );
      return;
    }

    esconderMensagem();
    horarios.forEach((h) => listaHorarios.appendChild(criarBotaoHorario(h)));

    // Se todos estiverem lotados, avisa o cliente
    if (horarios.every((h) => h.vagas_restantes <= 0)) {
      mostrarMensagem('Todos os horários estão lotados.');
    }
  } catch (erro) {
    console.error(erro);
    mostrarMensagem(
      'Não foi possível carregar os horários. Tente novamente em instantes.'
    );
  }
}

carregarHorarios();