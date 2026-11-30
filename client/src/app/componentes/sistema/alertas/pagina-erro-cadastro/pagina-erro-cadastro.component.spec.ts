import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PaginaErroCadastroComponent } from './pagina-erro-cadastro.component';

describe('PaginaErroCadastroComponent', () => {
  let component: PaginaErroCadastroComponent;
  let fixture: ComponentFixture<PaginaErroCadastroComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PaginaErroCadastroComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PaginaErroCadastroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
