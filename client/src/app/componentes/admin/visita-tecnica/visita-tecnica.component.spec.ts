import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VisitaTecnicaComponent } from './visita-tecnica.component';

describe('VisitaTecnicaComponent', () => {
  let component: VisitaTecnicaComponent;
  let fixture: ComponentFixture<VisitaTecnicaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [VisitaTecnicaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VisitaTecnicaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
