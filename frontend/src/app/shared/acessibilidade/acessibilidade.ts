import { Component, OnInit, signal, inject, PLATFORM_ID } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';

@Component({
  selector: 'app-acessibilidade-widget',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="a11y-wrapper">
      <button
        type="button"
        class="a11y-trigger"
        (click)="painelAberto.set(!painelAberto())"
        [attr.aria-expanded]="painelAberto()"
        aria-controls="painel-acessibilidade"
        aria-label="Abrir opções de acessibilidade visual">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
          stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <circle cx="12" cy="4.5" r="1.8"/>
          <path d="M5 8.5c4.7 1.3 9.3 1.3 14 0M12 9v5m0 0-3 6m3-6 3 6"/>
        </svg>
        <span class="a11y-label">Acessibilidade</span>
      </button>

      @if (painelAberto()) {
        <aside
          id="painel-acessibilidade"
          class="a11y-panel"
          role="dialog"
          aria-label="Ferramentas de acessibilidade">
          
          <div class="a11y-header">
            <h2>Acessibilidade</h2>
            <button
              type="button"
              class="a11y-close"
              (click)="painelAberto.set(false)"
              aria-label="Fechar painel de acessibilidade">
              ✕
            </button>
          </div>

          <div class="a11y-group">
            <span>Baixa Visão • Tamanho do Texto ({{ tamanhoFonte() }}%)</span>
            <div class="a11y-font-controls">
              <button type="button" (click)="alterarFonte(-10)" aria-label="Diminuir tamanho do texto">A-</button>
              <button type="button" (click)="resetarFonte()" aria-label="Tamanho padrão do texto">100%</button>
              <button type="button" (click)="alterarFonte(10)" aria-label="Aumentar tamanho do texto">A+</button>
            </div>
          </div>

          <div class="a11y-options">
            <button
              type="button"
              class="a11y-opt-btn"
              [attr.aria-pressed]="modoEscuro()"
              (click)="alternarModoEscuro()">
              🌙 Modo Escuro
            </button>

            <button
              type="button"
              class="a11y-opt-btn"
              [attr.aria-pressed]="altoContraste()"
              (click)="alternarAltoContraste()">
              ◐ Alto Contraste
            </button>
          </div>

          <button type="button" class="a11y-reset" (click)="resetarTudo()">
            Restaurar Padrão
          </button>
        </aside>
      }
    </div>
  `,
  styles: [`
    .a11y-wrapper {
      position: fixed;
      right: 16px;
      bottom: 88px;
      z-index: 9998;
    }

    /* Botão recolhido: só o ícone; expande ao passar o mouse ou focar com o teclado */
    .a11y-trigger {
      display: flex;
      align-items: center;
      gap: 10px;
      width: 48px;
      height: 48px;
      padding: 0 12px;
      box-sizing: border-box;
      overflow: hidden;
      white-space: nowrap;
      background-color: #0b1f5c;
      color: #ffffff;
      border: 2px solid #ffffff;
      border-radius: 24px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
      box-shadow: 0 4px 12px rgba(11, 31, 92, 0.3);
      transition: width 0.25s ease, background-color 0.2s;
    }
    .a11y-trigger svg { width: 20px; height: 20px; flex: none; }
    .a11y-trigger:hover,
    .a11y-trigger:focus-visible { width: 168px; background-color: #1558e8; }
    .a11y-trigger:focus-visible { outline: 3px solid #60a5fa; outline-offset: 2px; }

    .a11y-panel {
      position: absolute;
      bottom: 60px;
      right: 0;
      width: 265px;
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 12px;
      padding: 16px;
      box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .a11y-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 8px;
    }
    .a11y-header h2 { font-size: 15px; font-weight: 700; margin: 0; color: #0f172a; }
    .a11y-close { background: none; border: none; font-size: 16px; cursor: pointer; color: #64748b; }
    .a11y-group span { display: block; font-size: 12px; font-weight: 600; color: #475569; margin-bottom: 6px; }
    .a11y-font-controls { display: flex; gap: 6px; }
    .a11y-font-controls button {
      flex: 1;
      padding: 8px;
      border: 1px solid #cbd5e1;
      background: #f8fafc;
      color: #0f172a;
      border-radius: 6px;
      font-weight: 700;
      cursor: pointer;
    }
    .a11y-options { display: flex; flex-direction: column; gap: 8px; }
    .a11y-opt-btn {
      width: 100%;
      text-align: left;
      padding: 10px 12px;
      border: 1px solid #e2e8f0;
      background: #f8fafc;
      color: #1e293b;
      border-radius: 8px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .a11y-opt-btn[aria-pressed="true"] { background: #eff6ff; border-color: #2563eb; color: #1d4ed8; }
    .a11y-reset {
      margin-top: 4px;
      padding: 8px;
      background: #fee2e2;
      color: #b91c1c;
      border: none;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 600;
      cursor: pointer;
    }

    /* ===== Modo escuro ===== */
    :host-context(html.a11y-modo-escuro) .a11y-panel { background: #1e293b; border-color: #475569; }
    :host-context(html.a11y-modo-escuro) .a11y-header { border-bottom-color: #475569; }
    :host-context(html.a11y-modo-escuro) .a11y-header h2 { color: #f1f5f9; }
    :host-context(html.a11y-modo-escuro) .a11y-close { color: #cbd5e1; }
    :host-context(html.a11y-modo-escuro) .a11y-group span { color: #cbd5e1; }
    :host-context(html.a11y-modo-escuro) .a11y-font-controls button,
    :host-context(html.a11y-modo-escuro) .a11y-opt-btn { background: #0f172a; border-color: #475569; color: #f1f5f9; }
    :host-context(html.a11y-modo-escuro) .a11y-opt-btn[aria-pressed="true"] { background: #1e3a8a; border-color: #60a5fa; color: #ffffff; }
    :host-context(html.a11y-modo-escuro) .a11y-reset { background: #450a0a; color: #fecaca; }

    /* ===== Alto contraste ===== */
    :host-context(html.a11y-alto-contraste) .a11y-trigger { background-color: #000000; color: #ffff00; border-color: #ffff00; }
    :host-context(html.a11y-alto-contraste) .a11y-trigger:hover,
    :host-context(html.a11y-alto-contraste) .a11y-trigger:focus-visible { background-color: #1a1a1a; }
    :host-context(html.a11y-alto-contraste) .a11y-panel { background: #000000; border: 2px solid #ffff00; }
    :host-context(html.a11y-alto-contraste) .a11y-header { border-bottom-color: #ffff00; }
    :host-context(html.a11y-alto-contraste) .a11y-header h2,
    :host-context(html.a11y-alto-contraste) .a11y-group span { color: #ffffff; }
    :host-context(html.a11y-alto-contraste) .a11y-close { color: #ffff00; }
    :host-context(html.a11y-alto-contraste) .a11y-font-controls button,
    :host-context(html.a11y-alto-contraste) .a11y-opt-btn { background: #000000; border: 1px solid #ffffff; color: #ffffff; }
    :host-context(html.a11y-alto-contraste) .a11y-opt-btn[aria-pressed="true"] { background: #ffff00; border-color: #ffff00; color: #000000; }
    :host-context(html.a11y-alto-contraste) .a11y-reset { background: #000000; border: 1px solid #ff9a9a; color: #ff9a9a; }
  `]
})
export class AcessibilidadeWidgetComponent implements OnInit {
  private platformId = inject(PLATFORM_ID);

  painelAberto = signal(false);
  tamanhoFonte = signal(100);
  modoEscuro = signal(false);
  altoContraste = signal(false);

  private eNavegador(): boolean {
    return isPlatformBrowser(this.platformId) && typeof window !== 'undefined' && typeof localStorage !== 'undefined';
  }

  ngOnInit(): void {
    if (!this.eNavegador()) return;

    try {
      const salvo = localStorage.getItem('presenca_a11y');
      if (salvo) {
        const cfg = JSON.parse(salvo);
        if (cfg.tamanhoFonte) this.aplicarZoom(cfg.tamanhoFonte);
        if (cfg.modoEscuro) this.aplicarModoEscuro(true);
        if (cfg.altoContraste) this.aplicarAltoContraste(true);
      }
    } catch {
      // Ignora falhas de leitura do storage
    }
  }

  alterarFonte(delta: number): void {
    const novo = Math.min(140, Math.max(80, this.tamanhoFonte() + delta));
    this.aplicarZoom(novo);
    this.salvarPreferencias();
  }

  resetarFonte(): void {
    this.aplicarZoom(100);
    this.salvarPreferencias();
  }

  private aplicarZoom(percentual: number): void {
    this.tamanhoFonte.set(percentual);
    if (!this.eNavegador()) return;
    document.documentElement.style.fontSize = `${percentual}%`;
    (document.body.style as any).zoom = `${percentual}%`;
  }

  alternarModoEscuro(): void {
    const ativar = !this.modoEscuro();
    if (ativar && this.altoContraste()) this.aplicarAltoContraste(false);
    this.aplicarModoEscuro(ativar);
    this.salvarPreferencias();
  }

  alternarAltoContraste(): void {
    const ativar = !this.altoContraste();
    if (ativar && this.modoEscuro()) this.aplicarModoEscuro(false);
    this.aplicarAltoContraste(ativar);
    this.salvarPreferencias();
  }

  private aplicarModoEscuro(ativo: boolean): void {
    this.modoEscuro.set(ativo);
    if (!this.eNavegador()) return;
    document.documentElement.classList.toggle('a11y-modo-escuro', ativo);
  }

  private aplicarAltoContraste(ativo: boolean): void {
    this.altoContraste.set(ativo);
    if (!this.eNavegador()) return;
    document.documentElement.classList.toggle('a11y-alto-contraste', ativo);
  }

  resetarTudo(): void {
    this.aplicarZoom(100);
    this.aplicarModoEscuro(false);
    this.aplicarAltoContraste(false);
    if (this.eNavegador()) {
      localStorage.removeItem('presenca_a11y');
    }
  }

  private salvarPreferencias(): void {
    if (!this.eNavegador()) return;
    try {
      localStorage.setItem('presenca_a11y', JSON.stringify({
        tamanhoFonte: this.tamanhoFonte(),
        modoEscuro: this.modoEscuro(),
        altoContraste: this.altoContraste()
      }));
    } catch {
      // Ignora falhas de escrita
    }
  }
}