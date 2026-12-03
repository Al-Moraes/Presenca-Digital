import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { AcessibilidadeWidgetComponent } from './shared/acessibilidade/acessibilidade';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, AcessibilidadeWidgetComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('frontend');
}