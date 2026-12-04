import { ComponentFixture, TestBed } from '@angular/core/testing';
import { VerPolosComponent } from './ver-polos.component';
import { CadastroPoloService } from '../../../services/cadastro-polo.service';
import { CadastroService } from '../../../services/cadastro.service';
import { ReactiveFormsModule } from '@angular/forms';
import { of } from 'rxjs';

describe('VerPolosComponent', () => {
  let component: VerPolosComponent;
  let fixture: ComponentFixture<VerPolosComponent>;
  let cadastroPoloService: jasmine.SpyObj<CadastroPoloService>;
  let cadastroService: jasmine.SpyObj<CadastroService>;

  beforeEach(async () => {
    cadastroPoloService = jasmine.createSpyObj<CadastroPoloService>(
      'CadastroPoloService',
      ['listarPolos', 'atualizarPolo'],
    );
    cadastroService = jasmine.createSpyObj<CadastroService>(
      'CadastroService',
      ['getCitys', 'getBairros'],
    );
    cadastroPoloService.listarPolos.and.returnValue(of([]));
    cadastroService.getCitys.and.returnValue(of([]));
    cadastroService.getBairros.and.returnValue(of([]));

    await TestBed.configureTestingModule({
      declarations: [VerPolosComponent],
      imports: [ReactiveFormsModule],
      providers: [
        { provide: CadastroPoloService, useValue: cadastroPoloService },
        { provide: CadastroService, useValue: cadastroService },
      ],
    })
      .compileComponents();

    fixture = TestBed.createComponent(VerPolosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('loads the registered poles', () => {
    expect(cadastroPoloService.listarPolos).toHaveBeenCalled();
    expect(component.polos).toEqual([]);
  });
});
