import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth.service';

interface DadosAluno {
  // Dados pessoais
  nome: string;
  email: string;
  dataNascimento: string;
  telefone: string;

  // Endereço
  endereco: string;
  numero: string;
  complemento: string;
  bairro: string;
  cidade: string;
  estado: string;
  cep: string;

  // Dados acadêmicos
  ra: string;
  curso: string;
  turma: string;
  serie: string;
  turno: string;
  anoLetivo: string;

  // Responsável
  nomeResponsavel: string;
  telefoneResponsavel: string;
  contatoEmergencia: string;
}

@Component({
  selector: 'app-perfil',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './perfil.html',
  styleUrl: './perfil.css'
})
export class Perfil implements OnInit {

  private authService = inject(AuthService);

  editando = false;
  mensagem = '';
  sucesso = false;

  dados: DadosAluno = this.dadosIniciais();

  private chavePerfil = '';

  private dadosOriginais: DadosAluno = this.dadosIniciais();

  // Estrutura inicial dos dados
  private dadosIniciais(): DadosAluno {
    return {
      nome: '',
      email: '',
      dataNascimento: '',
      telefone: '',

      endereco: '',
      numero: '',
      complemento: '',
      bairro: '',
      cidade: '',
      estado: '',
      cep: '',

      ra: '',
      curso: '',
      turma: '',
      serie: '',
      turno: '',
      anoLetivo: '',

      nomeResponsavel: '',
      telefoneResponsavel: '',
      contatoEmergencia: ''
    };
  }

  ngOnInit(): void {
    this.carregarPerfil();
  }

  // Carregar informações do aluno
  private carregarPerfil(): void {

    const usuario = this.authService.usuarioAtual();

    if (!usuario) {
      return;
    }

    this.chavePerfil = `perfil-aluno-${usuario.email}`;

    this.dados = this.dadosIniciais();

    this.dados.email = usuario.email;

    this.dados.nome = usuario.email.split('@')[0]
      .replace(/[._-]+/g, ' ')
      .replace(/\b\w/g, letra => letra.toUpperCase());

    const dadosSalvos = localStorage.getItem(this.chavePerfil);

    if (dadosSalvos) {
      try {
        const perfilSalvo = JSON.parse(dadosSalvos);

        this.dados = {
          ...this.dados,
          ...perfilSalvo,
          email: usuario.email
        };

      } catch {
        console.error('Erro ao carregar os dados do perfil.');
      }
    }

    this.dadosOriginais = { ...this.dados };
  }

  // Ativar edição
  editar(): void {
    this.dadosOriginais = { ...this.dados };
    this.editando = true;
    this.mensagem = '';
    this.sucesso = false;
  }

  // Cancelar edição
  cancelar(): void {
    this.dados = { ...this.dadosOriginais };
    this.editando = false;
    this.mensagem = '';
    this.sucesso = false;
  }

  // Salvar alterações
  salvar(): void {

    if (!this.chavePerfil) {
      this.sucesso = false;
      this.mensagem = 'Não foi possível identificar o aluno.';
      return;
    }

    if (
      !this.dados.nome.trim() ||
      !this.dados.ra.trim() ||
      !this.dados.telefone.trim()
    ) {
      this.sucesso = false;
      this.mensagem = 'Preencha nome, RA e telefone.';
      return;
    }

    try {
      localStorage.setItem(
        this.chavePerfil,
        JSON.stringify(this.dados)
      );

      this.dadosOriginais = { ...this.dados };
      this.editando = false;
      this.sucesso = true;
      this.mensagem = 'Seus dados foram atualizados com sucesso!';

    } catch {
      this.sucesso = false;
      this.mensagem = 'Erro ao salvar os dados do perfil.';
    }
  }
}