import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { JustificativaService } from '../../services/justificativa'

interface ItemPrioridade {
  id: number;
  tipoJustificativa: string;
  dataFalta: string | Date;
  tempoTexto: string;
  nivelUrgencia: 'normal' | 'atencao' | 'atrasado';
  rotuloUrgencia: string;
}

interface EstatisticaMotivo {
  motivo: string;
  quantidade: number;
  percentual: number;
}

@Component({
  selector: 'app-home-adm',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './homeadm.html',
  styleUrl: './homeadm.css'
})
export class Homeadm implements OnInit {
  private justificativaService = inject(JustificativaService);

  dataAtualFormatada: string = '';

  // Indicadores (KPIs)
  totalNoPrazo: number = 0;
  totalVenceHoje: number = 0;
  totalAtrasadas: number = 0;
  totalAvaliadas: number = 0;
  totalAprovadas: number = 0;
  totalIndeferidas: number = 0;

  // Listas dos painéis inferiores
  filaPrioridade: ItemPrioridade[] = [];
  distribuicaoMotivos: EstatisticaMotivo[] = [];

  ngOnInit(): void {
    this.definirDataAtual();
    this.carregarDadosDashboard();
  }

  private definirDataAtual(): void {
    const hoje = new Date();
    const texto = hoje.toLocaleDateString('pt-BR', {
      weekday: 'long',
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
    this.dataAtualFormatada = texto.charAt(0).toUpperCase() + texto.slice(1);
  }

  carregarDadosDashboard(): void {
    this.justificativaService.getJustificativas().subscribe((lista: any[]) => {
      const agora = new Date().getTime();
      const umDiaMs = 1000 * 60 * 60 * 24;

      let noPrazo = 0;
      let venceHoje = 0;
      let atrasadas = 0;
      let aprovadas = 0;
      let indeferidas = 0;

      const pendentesMapeadas: (ItemPrioridade & { horasEspera: number })[] = [];
      const contagemMotivos: { [motivo: string]: number } = {};

      for (const item of lista) {
        // Contagem por motivo (para o painel direito)
        const nomeMotivo = item.tipoJustificativa || item.motivo || 'Outros';
        contagemMotivos[nomeMotivo] = (contagemMotivos[nomeMotivo] || 0) + 1;

        const status = (item.status || 'PENDENTE').toUpperCase();
        const ehPendente = status === 'PENDENTE' || status === 'EM REVISÃO';

        if (!ehPendente) {
          if (status === 'DEFERIDO' || status === 'DEFERIDA' || status === 'APROVADA') {
            aprovadas++;
          } else {
            indeferidas++;
          }
          continue;
        }

        // Cálculo do tempo de espera (SLA de 2 a 3 dias)
        const dataEnvio = item.dataEnvio ? new Date(item.dataEnvio).getTime() : agora;
        const diffMs = Math.max(0, agora - dataEnvio);
        const horasEspera = diffMs / (1000 * 60 * 60);
        const diasEspera = Math.floor(diffMs / umDiaMs);

        let nivelUrgencia: 'normal' | 'atencao' | 'atrasado' = 'normal';
        let rotuloUrgencia = 'No prazo';

        if (horasEspera > 72) {
          atrasadas++;
          nivelUrgencia = 'atrasado';
          rotuloUrgencia = 'Prazo excedido';
        } else if (horasEspera >= 48) {
          venceHoje++;
          nivelUrgencia = 'atencao';
          rotuloUrgencia = 'Vence hoje';
        } else {
          noPrazo++;
        }

        const tempoTexto =
          diasEspera === 0
            ? 'Enviada hoje'
            : diasEspera === 1
            ? 'Enviada há 1 dia'
            : `Enviada há ${diasEspera} dias`;

        pendentesMapeadas.push({
          id: item.id,
          tipoJustificativa: nomeMotivo,
          dataFalta: item.dataFalta || item.dataAusencia,
          tempoTexto,
          nivelUrgencia,
          rotuloUrgencia,
          horasEspera
        });
      }

      // Atualiza os KPIs
      this.totalNoPrazo = noPrazo;
      this.totalVenceHoje = venceHoje;
      this.totalAtrasadas = atrasadas;
      this.totalAprovadas = aprovadas;
      this.totalIndeferidas = indeferidas;
      this.totalAvaliadas = aprovadas + indeferidas;

      // Ordena da mais antiga para a mais recente e pega as 5 primeiras
      this.filaPrioridade = pendentesMapeadas
        .sort((a, b) => b.horasEspera - a.horasEspera)
        .slice(0, 5);

      // Calcula os percentuais de motivos frequentes
      const totalGeral = lista.length;
      this.distribuicaoMotivos = Object.entries(contagemMotivos)
        .map(([motivo, quantidade]) => ({
          motivo,
          quantidade,
          percentual: totalGeral > 0 ? Math.round((quantidade / totalGeral) * 100) : 0
        }))
        .sort((a, b) => b.quantidade - a.quantidade);
    });
  }
}