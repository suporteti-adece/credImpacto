import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormsModule } from '@angular/forms';
import { RouterTestingModule } from '@angular/router/testing';
import { of } from 'rxjs';

import { ViewInterviewComponent } from './view-interview.component';
import { InterviewService } from '../../../services/interview.service';
import { UserService } from '../../../services/user.service';

describe('ViewInterviewComponent', () => {
  let component: ViewInterviewComponent;
  let fixture: ComponentFixture<ViewInterviewComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ViewInterviewComponent],
      imports: [FormsModule, RouterTestingModule],
      providers: [{
        provide: InterviewService,
        useValue: { listarEntrevistas: () => of([]) },
      }, {
        provide: UserService,
        useValue: { getUser: () => ({ _profile_id: 1 }) },
      }],
    })
    .compileComponents();

    fixture = TestBed.createComponent(ViewInterviewComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
