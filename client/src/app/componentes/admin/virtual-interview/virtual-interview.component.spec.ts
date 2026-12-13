import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { VirtualInterviewComponent } from './virtual-interview.component';
import { InterviewService } from '../../../services/interview.service';
import { UserService } from '../../../services/user.service';

describe('VirtualInterviewComponent', () => {
  let component: VirtualInterviewComponent;
  let fixture: ComponentFixture<VirtualInterviewComponent>;
  let interviewService: jasmine.SpyObj<InterviewService>;

  beforeEach(async () => {
    interviewService = jasmine.createSpyObj<InterviewService>(
      'InterviewService',
      ['obterEntrevista', 'salvarEntrevistaVirtual'],
    );
    interviewService.obterEntrevista.and.returnValue(of({
      empresa: { id: 1, nome_responsavel: 'Agente Teste', nome_empreendimento: 'Empresa Teste' },
      atribuicao: { agente_id: 5 },
      entrevista: null,
      entrevistaVirtual: null,
      entrevistaTecnica: null,
    }));
    interviewService.salvarEntrevistaVirtual.and.returnValue(of({ message: 'Salvo' }));

    await TestBed.configureTestingModule({
      declarations: [VirtualInterviewComponent],
      imports: [ReactiveFormsModule, RouterTestingModule],
      providers: [
        { provide: InterviewService, useValue: interviewService },
        { provide: UserService, useValue: { getUser: () => ({ _id: 5, _profile_id: 5 }) } },
        { provide: ActivatedRoute, useValue: { snapshot: { paramMap: { get: () => null } } } },
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(VirtualInterviewComponent);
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
      entrevista: null,
      entrevistaVirtual: null,
      entrevistaTecnica: null,
    };
    component.podeEditar = true;
    component.form.patchValue({
      data_entrevista: '2026-12-13',
      responsavel_entrevistado: 'Agente Teste',
    });

    component.salvar();

    expect(interviewService.salvarEntrevistaVirtual).toHaveBeenCalled();
    expect(component.form.get('responsavel_entrevistado')?.value).toBeNull();
    expect(router.navigate).toHaveBeenCalledWith(
      ['/admin/entrevistas'],
      { state: { successMessage: 'Entrevista virtual concluída com sucesso.' } },
    );
  });
});
