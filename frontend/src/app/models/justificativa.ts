export type StatusJustificativa = 'Em Revisão' | 'Aprovada' | 'Indeferida';

export interface Justificativa {
    
  id: number;
  tipoJustificativa: string;
  motivo?:string;
  assuntoPessoal?: string;
  dataFalta: string;
  observacoes?: string;
  nomeArquivo?: string;
  arquivoBase64?: string; // Armazena a imagem/PDF para ser visualizado no Admin
  descricaoOutro?: string;
  status: StatusJustificativa;
  observacaoCoordenacao?: string;
  dataEnvio: string;

}

