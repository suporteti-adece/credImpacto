import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ViewAdminComponent } from './view-admin.component';
import { CadastroService } from '../../../services/cadastro.service';
import { CadastroPoloService } from '../../../services/cadastro-polo.service';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';

describe('ViewAdminComponent', () => {
  let component: ViewAdminComponent;
  let fixture: ComponentFixture<ViewAdminComponent>;

  beforeEach(async () => {
    const cadastroService = jasmine.createSpyObj<CadastroService>(
      'CadastroService',
      ['listarAgentes', 'getCitys', 'getProfiles'],
    );
    const cadastroPoloService = jasmine.createSpyObj<CadastroPoloService>(
      'CadastroPoloService',
      ['listarPolos', 'atualizarPoloAgente'],
    );
    cadastroService.listarAgentes.and.returnValue(of([]));
    cadastroService.getCitys.and.returnValue(of([]));
    cadastroService.getProfiles.and.returnValue(of([]));
    cadastroPoloService.listarPolos.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      declarations: [ViewAdminComponent],
      imports: [FormsModule, ReactiveFormsModule],
      providers: [
        { provide: CadastroService, useValue: cadastroService },
        { provide: CadastroPoloService, useValue: cadastroPoloService },
      ],
    })
      .compileComponents();

    fixture = TestBed.createComponent(ViewAdminComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('filters agents by polo name', () => {
    component.agentes = [
      { id: 1, nome: 'Agente A', ass_agente_polo: { nome_polo: 'Polo Cariri' } },
      { id: 2, nome: 'Agente B', ass_agente_polo: { nome_polo: 'Polo Norte' } },
    ];
    component.filtro = 'cariri';

    component.aplicarFiltro();

    expect(component.agentesFiltradas.map((agente) => agente.id)).toEqual([1]);
  });
});
