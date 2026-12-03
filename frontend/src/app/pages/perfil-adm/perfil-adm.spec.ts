import { ComponentFixture, TestBed } from '@angular/core/testing';
import { PerfilAdm } from './perfil-adm';

describe('PerfilAdm', () => {
  let component: PerfilAdm;
  let fixture: ComponentFixture<PerfilAdm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PerfilAdm],
    }).compileComponents();

    fixture = TestBed.createComponent(PerfilAdm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
