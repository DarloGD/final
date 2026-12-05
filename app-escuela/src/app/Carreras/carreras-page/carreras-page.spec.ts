import { ComponentFixture, TestBed } from '@angular/core/testing';
import { CarrerasPage } from './carreras-page';

describe('CarrerasPage', () => {
  let component: CarrerasPage;
  let fixture: ComponentFixture<CarrerasPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CarrerasPage],
    }).compileComponents();

    fixture = TestBed.createComponent(CarrerasPage);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
