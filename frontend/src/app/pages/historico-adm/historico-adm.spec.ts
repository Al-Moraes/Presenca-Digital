import { ComponentFixture, TestBed } from '@angular/core/testing';
import { HistoricoAdm } from './historico-adm';

describe('HistoricoAdm', () => {
  let component: HistoricoAdm;
  let fixture: ComponentFixture<HistoricoAdm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HistoricoAdm],
    }).compileComponents();

    fixture = TestBed.createComponent(HistoricoAdm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
