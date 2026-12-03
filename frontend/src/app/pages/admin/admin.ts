import { Component, OnInit, OnDestroy, computed, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { Justificativa, StatusJustificativa } from '../../models/justificativa';
import { JustificativaService } from '../../services/justificativa';
import { AuthFacade } from '../../core/facades/auth.facade';
import { Router, RouterLink } from '@angular/router';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './admin.html',
  styleUrls: ['./admin.css']
})
export class Admin implements OnInit, OnDestroy {

  justificativas: Justificativa[] = [];

  observacoes: { [key: number]: string } = {};

  private inscricao!: Subscription;

  constructor(
    private justificativaService: JustificativaService
  ) {}

  ngOnInit(): void {

    // RECEBER AS JUSTIFICATIVAS
    this.inscricao = this.justificativaService
      .getJustificativas()
      .subscribe(dados => {

        this.justificativas = dados.map(item => ({

          ...item,

          // RECUPERAR O ASSUNTO PESSOAL
          assuntoPessoal:
            item.assuntoPessoal ||
            (
              item.tipoJustificativa === 'Assuntos Pessoais'
                ? item.motivo || ''
                : ''
            )

        }));

      });
  }

  // RESPONDER JUSTIFICATIVA
  responder(
    id: number,
    status: StatusJustificativa
  ): void {

    const parecer = this.observacoes[id] || '';

    this.justificativaService.responderJustificativa(
      id,
      status,
      parecer
    );

    delete this.observacoes[id];
  }

  // ENCERRAR INSCRIÇÃO
  ngOnDestroy(): void {

    if (this.inscricao) {
      this.inscricao.unsubscribe();
    }
  }

  // AUTENTICAÇÃO
  private authFacade = inject(AuthFacade);

  private router = inject(Router);

  usuarioAtual = this.authFacade.usuarioAtual;

  mensagemPerfil = computed(() => {

    const usuario = this.usuarioAtual();

    if (!usuario) {
      return 'Nenhum usuário autenticado.';
    }

    return `Usuário autenticado como ${usuario.perfil}.`;
  });

  // SAIR
  sair(): void {

    this.authFacade.sair();

    this.router.navigateByUrl('/login');
  }
}