import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { JustificativaService } from '../../services/justificativa';

@Component({
  selector: 'app-justificativa',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './justificativa.html',
  styleUrls: ['./justificativa.css']
})
export class Justificativa implements OnInit {

  dataFalta: string = '';
  minData: string = '';
  maxData: string = '';

  justificativaEmEdicao: any = null;
  arquivoBase64Atual = '';

  constructor(
    private router: Router,
    private justificativaService: JustificativaService
  ) {}

  // TIPOS DE JUSTIFICATIVA
  tiposJustificativa = [
    'Atestado Médico',
    'Compromisso Familiar',
    'Projeto Fora da Escola',
    'Aulas Extra Curriculares',
    'Greve de Ônibus',
    'Perda do Ônibus',
    'Falecimento de Parente',
    'Assuntos Pessoais',
    'Outros'
  ];

  tipoJustificativa = '';

  // ASSUNTOS PESSOAIS
  assuntosPessoais = [
    'Ciclo menstrual (incluindo cólicas intensas)',
    'Luto e perda recente (pais, irmãos e avós)',
    'Problemas familiares delicados',
    'Questões emocionais e psicológicas',
    'Mal-estar físico',
    'Emergência pessoal',
    'Acompanhamento de familiar em situação emergencial',
    'Situações pessoais delicadas'
  ];

  assuntoPessoal = '';

  // OUTROS
  outraJustificativa = '';
  descricaoOutro = '';

  // OBSERVAÇÕES
  observacoes = '';

  // ARQUIVOS
  arquivoSelecionado: File | null = null;
  nomeArquivo = '';

  // MENSAGENS
  mensagemErro = '';
  mensagemSucesso = '';

  ngOnInit(): void {

    const hoje = new Date();

    this.maxData = this.formatarDataIso(hoje);

    const limitePassado = new Date();
    limitePassado.setDate(hoje.getDate() - 14);

    this.minData = this.formatarDataIso(limitePassado);

    // VERIFICA SE ESTÁ EDITANDO UMA JUSTIFICATIVA
    this.justificativaEmEdicao =
      history.state?.justificativaEditar;

    if (this.justificativaEmEdicao) {

      const j = this.justificativaEmEdicao;

      this.tipoJustificativa = j.tipoJustificativa;
      this.dataFalta = j.dataFalta?.substring(0, 10) || '';
      this.observacoes = j.observacoes || '';
      this.nomeArquivo = j.nomeArquivo || '';
      this.arquivoBase64Atual = j.arquivoBase64 || '';
      this.descricaoOutro = j.descricaoOutro || '';

      // RECUPERAR ASSUNTO PESSOAL NA EDIÇÃO
      this.assuntoPessoal =
        j.assuntoPessoal ||
        (j.tipoJustificativa === 'Assuntos Pessoais'
          ? j.motivo || ''
          : '');
    }
  }

  // ALTERAÇÃO DO TIPO DE JUSTIFICATIVA
  alterarTipoJustificativa(): void {

    this.mensagemErro = '';

    this.assuntoPessoal = '';
    this.descricaoOutro = '';
    this.outraJustificativa = '';
  }

  // VALIDAÇÃO DA DATA
  validarData(): void {

    if (!this.dataFalta) return;

    const [ano, mes, dia] =
      this.dataFalta.split('-').map(Number);

    const dataSelecionada =
      new Date(ano, mes - 1, dia);

    const diaSemana = dataSelecionada.getDay();

    if (diaSemana === 0 || diaSemana === 6) {

      alert(
        'Selecione apenas dias úteis / letivos (segunda a sexta-feira).'
      );

      this.dataFalta = '';
    }
  }

  private formatarDataIso(data: Date): string {

    const ano = data.getFullYear();
    const mes = String(data.getMonth() + 1).padStart(2, '0');
    const dia = String(data.getDate()).padStart(2, '0');

    return `${ano}-${mes}-${dia}`;
  }

  voltarInicio(): void {
    this.router.navigate(['/home']);
  }

  // OUTROS
  selecionarOutro(): void {

    this.mensagemErro = '';
    this.outraJustificativa = '';
    this.descricaoOutro = '';
  }

  adicionarOutraJustificativa(): void {

    const justificativa = this.outraJustificativa.trim();

    if (!justificativa) {

      this.mensagemErro =
        'Digite uma justificativa antes de adicionar.';

      return;
    }

    this.descricaoOutro = justificativa;
    this.tipoJustificativa = 'Outros';
    this.outraJustificativa = '';
    this.mensagemErro = '';
  }

  // SELECIONAR ARQUIVO
  selecionarArquivo(event: Event): void {

    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      return;
    }

    const arquivo = input.files[0];

    const tiposPermitidos = [
      'application/pdf',
      'image/jpeg',
      'image/png'
    ];

    if (!tiposPermitidos.includes(arquivo.type)) {

      this.mensagemErro =
        'Formato inválido. Envie um arquivo PDF, JPG ou PNG.';

      input.value = '';
      return;
    }

    if (arquivo.size > 10 * 1024 * 1024) {

      this.mensagemErro =
        'O arquivo não pode ter mais de 10 MB.';

      input.value = '';
      return;
    }

    this.arquivoSelecionado = arquivo;
    this.nomeArquivo = arquivo.name;
    this.mensagemErro = '';
  }

  // REMOVER ARQUIVO
  removerArquivo(): void {

    this.arquivoSelecionado = null;
    this.nomeArquivo = '';
    this.arquivoBase64Atual = '';
  }

  // CONVERTER ARQUIVO PARA BASE64
  private converterArquivoParaBase64(
    file: File
  ): Promise<string> {

    return new Promise((resolve, reject) => {

      const reader = new FileReader();

      reader.readAsDataURL(file);

      reader.onload = () => {
        resolve(reader.result as string);
      };

      reader.onerror = error => {
        reject(error);
      };

    });
  }

  // ENVIAR JUSTIFICATIVA
  async enviarJustificativa(): Promise<void> {

    this.mensagemErro = '';
    this.mensagemSucesso = '';

    // VERIFICAR TIPO
    if (!this.tipoJustificativa) {

      this.mensagemErro =
        'Selecione o tipo de justificativa.';

      return;
    }

    // VERIFICAR OUTROS
    if (
      this.tipoJustificativa === 'Outros' &&
      !this.descricaoOutro.trim()
    ) {

      this.mensagemErro =
        'Informe qual é a sua justificativa.';

      return;
    }

    // VERIFICAR ASSUNTOS PESSOAIS
    if (
      this.tipoJustificativa === 'Assuntos Pessoais' &&
      !this.assuntoPessoal
    ) {

      this.mensagemErro =
        'Selecione um assunto pessoal.';

      return;
    }

    // VERIFICAR DATA
    if (!this.dataFalta) {

      this.mensagemErro =
        'Selecione a data da falta.';

      return;
    }

    // DOCUMENTO OBRIGATÓRIO, EXCETO ASSUNTOS PESSOAIS
    if (
      this.tipoJustificativa !== 'Assuntos Pessoais' &&
      !this.arquivoSelecionado &&
      !this.arquivoBase64Atual
    ) {

      this.mensagemErro =
        'Anexe um documento para continuar.';

      return;
    }

    try {

      let arquivoBase64 = this.arquivoBase64Atual;

      if (this.arquivoSelecionado) {

        arquivoBase64 =
          await this.converterArquivoParaBase64(
            this.arquivoSelecionado
          );
      }

      // ORGANIZAR E SALVAR OS DADOS
      const dados = {

        tipoJustificativa: this.tipoJustificativa,

        motivo:
          this.tipoJustificativa === 'Outros'
            ? this.descricaoOutro.trim()
            : this.tipoJustificativa === 'Assuntos Pessoais'
              ? this.assuntoPessoal
              : this.tipoJustificativa,

        // CAMPO PRINCIPAL DA ALTERAÇÃO
        assuntoPessoal:
          this.tipoJustificativa === 'Assuntos Pessoais'
            ? this.assuntoPessoal
            : '',

        dataFalta: this.dataFalta,

        observacoes: this.observacoes,

        nomeArquivo: this.nomeArquivo,

        arquivoBase64: arquivoBase64,

        descricaoOutro: this.descricaoOutro

      };

      // ATUALIZAR OU ADICIONAR
      if (this.justificativaEmEdicao) {

        this.justificativaService.atualizarJustificativa(
          this.justificativaEmEdicao.id,
          dados
        );

      } else {

        this.justificativaService.adicionarJustificativa(
          dados
        );
      }

      this.mensagemSucesso =
        'Justificativa enviada com sucesso para a Coordenação!';

      // LIMPAR CAMPOS
      this.tipoJustificativa = '';
      this.assuntoPessoal = '';
      this.outraJustificativa = '';
      this.descricaoOutro = '';
      this.dataFalta = '';
      this.observacoes = '';
      this.arquivoSelecionado = null;
      this.nomeArquivo = '';
      this.arquivoBase64Atual = '';

      this.router.navigate(['/solicitacoes']);

    } catch (error) {

      this.mensagemErro =
        'Erro ao processar o arquivo anexado.';

    }
  }
}