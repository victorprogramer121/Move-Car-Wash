import { criarAgendamento } from './supabase.js';

const VALOR = 50;
const MODELOS_VALIDOS = ['hatch', 'sedan', 'suv', 'caminhonete'];
const REGEX_PLACA = /^[A-Z]{3}[0-9][A-Z0-9][0-9]{2}$/;

// Elementos da página
const resumoData = document.getElementById('resumo-data');
const resumoHora = document.getElementById('resumo-hora');
const resumoValor = document.getElementById('resumo-valor');
const form = document.getElementById('form-agendamento');
const inputNome = document.getElementById('nome');
const inputPlaca = document.getElementById('placa');
const selectModelo = document.getElementById('modelo');
const botao = document.getElementById('btn-confirmar');
const mensagem = document.getElementById('mensagem');
const areaForm = document.getElementById('area-form');
const areaSucesso = document.getElementById('area-sucesso');
const dadosSucesso = document.getElementById('dados-sucesso');

// Dados vindos da página anterior (agendar.html?data=2026-12-12&hora=11:00)
const params = new URLSearchParams(window.location.search);
const data = params.get('data');
const hora = params.get('hora');

function formatarData(dataISO) {
  const [ano, mes, dia] = dataISO.split('-');
  return `${dia}/${mes}/${ano}`;
}

function formatarValor(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

function limparPlaca(valor) {
  return valor.toUpperCase().replace(/[^A-Z0-9]/g, '');
}

function mostrarMensagem(texto, tipo = 'erro') {
  mensagem.textContent = texto;
  mensagem.className = `mensagem ${tipo}`;
  mensagem.hidden = false;
}

function esconderMensagem() {
  mensagem.textContent = '';
  mensagem.hidden = true;
}

function nomeDoModelo(modelo) {
  const nomes = {
    hatch: 'Hatch',
    sedan: 'Sedan',
    suv: 'SUV',
    caminhonete: 'Caminhonete',
  };
  return nomes[modelo] || modelo;
}

// Se acessarem a página sem escolher um horário, volta para o início
function validarParametros() {
  const dataOk = /^\d{4}-\d{2}-\d{2}$/.test(data || '');
  const horaOk = /^\d{2}:\d{2}$/.test(hora || '');

  if (!dataOk || !horaOk) {
    window.location.replace('index.html');
    return false;
  }
  return true;
}

function mostrarSucesso({ nome, placa, modelo }) {
  areaForm.hidden = true;
  areaSucesso.hidden = false;

  dadosSucesso.innerHTML = '';
  const linhas = [
    ['Nome', nome],
    ['Placa', placa],
    ['Modelo', nomeDoModelo(modelo)],
    ['Data', formatarData(data)],
    ['Horário', hora],
    ['Valor', formatarValor(VALOR)],
  ];

  linhas.forEach(([rotulo, valor]) => {
    const p = document.createElement('p');
    const strong = document.createElement('strong');
    strong.textContent = `${rotulo}: `;
    p.append(strong, document.createTextNode(valor));
    dadosSucesso.appendChild(p);
  });
}

async function enviarFormulario(evento) {
  evento.preventDefault();
  esconderMensagem();

  const nome = inputNome.value.trim();
  const placa = limparPlaca(inputPlaca.value);
  const modelo = selectModelo.value;

  // Validações no navegador (o banco valida de novo)
  if (nome.length < 2) {
    mostrarMensagem('Informe seu nome.');
    return;
  }
  if (!REGEX_PLACA.test(placa)) {
    mostrarMensagem('Placa inválida. Exemplos: ABC1234 ou ABC1D23.');
    return;
  }
  if (!MODELOS_VALIDOS.includes(modelo)) {
    mostrarMensagem('Escolha o modelo do carro.');
    return;
  }

  botao.disabled = true;
  const textoOriginal = botao.textContent;
  botao.textContent = 'Agendando...';

  try {
    await criarAgendamento({ data, hora, nome, placa, modelo });
    mostrarSucesso({ nome, placa, modelo });
  } catch (erro) {
    console.error(erro);
    // As mensagens das funções do Supabase já vêm em português
    mostrarMensagem(
      erro.message || 'Não foi possível concluir o agendamento. Tente novamente.'
    );
    botao.disabled = false;
    botao.textContent = textoOriginal;
  }
}

function iniciar() {
  if (!validarParametros()) return;

  resumoData.textContent = formatarData(data);
  resumoHora.textContent = hora;
  if (resumoValor) resumoValor.textContent = formatarValor(VALOR);

  // Placa sempre em maiúsculas, sem traço ou espaço, no máximo 7 caracteres
  inputPlaca.addEventListener('input', () => {
    inputPlaca.value = limparPlaca(inputPlaca.value).slice(0, 7);
  });

  form.addEventListener('submit', enviarFormulario);
}

iniciar();