import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://cxyjiwxccdkrpldhxvpp.supabase.co';
const SUPABASE_KEY = 'sb_publishable_fN8GuCeGNjEy3oVe5-ZOvA_Ez6lq-WJ';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// Busca os horários de uma data
export async function buscarHorarios(data) {
  const { data: horarios, error } = await supabase.rpc('horarios_disponiveis', {
    p_data: data,
  });
  if (error) throw error;
  return horarios;
}

// Cria um agendamento
export async function criarAgendamento({ data, hora, nome, placa, modelo }) {
  const { data: id, error } = await supabase.rpc('criar_agendamento', {
    p_data: data,
    p_hora: hora,
    p_nome: nome,
    p_placa: placa,
    p_modelo: modelo,
  });
  if (error) throw error;
  return id;
}