import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { VisitaTecnicaComponent } from './visita-tecnica.component';
import { InterviewService } from '../../../services/interview.service';
import { UserService } from '../../../services/user.service';

describe('VisitaTecnicaComponent', () => {
  let component: VisitaTecnicaComponent;
  let fixture: ComponentFixture<VisitaTecnicaComponent>;
  let interviewService: jasmine.SpyObj<InterviewService>;

  beforeEach(async () => {
    interviewService = jasmine.createSpyObj<InterviewService>(
      'InterviewService',
      ['obterEntrevista', 'salvarVisitaTecnica'],
    );
    interviewService.obterEntrevista.and.returnValue(of({
      empresa: { id: 1, nome_responsavel: 'Agente Teste', nome_empreendimento: 'Empresa Teste' },
      atribuicao: { agente_id: 5 },
      entrevista: { status_intvirtual: true, status_intvtec: false },
      entrevistaVirtual: { lacunas_visita: 'Verificar estoque' },
      entrevistaTecnica: null,
    }));
    interviewService.salvarVisitaTecnica.and.returnValue(of({ message: 'Salvo' }));

    await TestBed.configureTestingModule({
      declarations: [VisitaTecnicaComponent],
      imports: [ReactiveFormsModule, RouterTestingModule],
      providers: [
        { provide: InterviewService, useValue: interviewService },
        { provide: UserService, useValue: { getUser: () => ({ _id: 5, _profile_id: 5 }) } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => null } } } },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(VisitaTecnicaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('resets the form and returns to the list after saving successfully', () => {
    const router = TestBed.inject(Router);
    spyOn(router, 'navigate').and.returnValue(Promise.resolve(true));
    component.detalhes = {
      empresa: { id: 1, nome_responsavel: 'Agente Teste', nome_empreendimento: 'Empresa Teste' },
      atribuicao: { agente_id: 5 },
      entrevista: { status_intvirtual: true, status_intvtec: false },
      entrevistaVirtual: { lacunas_visita: 'Verificar estoque' },
      entrevistaTecnica: null,
    };
    component.podeEditar = true;
    component.form.patchValue({
      data_visita: '2026-12-13',
      responsavel_entrevistado: 'Agente Teste',
    });

    component.salvar();

    expect(interviewService.salvarVisitaTecnica).toHaveBeenCalled();
    expect(component.form.get('responsavel_entrevistado')?.value).toBeNull();
    expect(component.planoAplicacao.length).toBe(0);
    expect(router.navigate).toHaveBeenCalledWith(
      ['/admin/entrevistas'],
      { state: { successMessage: 'Visita técnica concluída com sucesso.' } },
    );
  });

  it('calculates the payment capacity using the low-risk commitment percentage', () => {
    component.form.patchValue({
      receitas_operacionais: 1000,
      custo_mercadorias: 100,
      custo_insumos: 50,
      custo_outros_insumos: 50,
      despesa_pessoal: 100,
      parcelas_dividas: 50,
      pro_labore: 150,
      ...Object.fromEntries(component.riskFields.map((field) => [field, 3])),
    });

    expect(component.form.get('disponibilidade_liquida')?.value).toBe(500);
    expect(component.form.get('faixa_risco')?.value).toBe(1);
    expect(component.form.get('percentual_comprometimento')?.value).toBe(70);
    expect(component.form.get('capacidade_pagamento_mensal')?.value).toBe(350);
  });

  it('denies payment capacity in the highest-risk band', () => {
    component.form.patchValue({
      disponibilidade_liquida: 500,
      ...Object.fromEntries(component.riskFields.map((field) => [field, 1])),
    });

    expect(component.form.get('faixa_risco')?.value).toBe(4);
    expect(component.form.get('percentual_comprometimento')?.value).toBe(0);
    expect(component.form.get('capacidade_pagamento_mensal')?.value).toBe(0);
  });
});
