import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Homeadm } from './homeadm';

describe('Homeadm', () => {
  let component: Homeadm;
  let fixture: ComponentFixture<Homeadm>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Homeadm],
    }).compileComponents();

    fixture = TestBed.createComponent(Homeadm);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
