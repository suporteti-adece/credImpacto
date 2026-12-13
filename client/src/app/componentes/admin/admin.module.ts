import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { AdminRoutingModule } from './admin-routing.module';
import { HomeAdminComponent } from './home-admin/home-admin.component';
import { CadastroAdminComponent } from './cadastro-admin/cadastro-admin.component';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ViewAdminComponent } from './view-admin/view-admin.component';
import { DiretivasModule } from '../../directives/diretivas.module';
import { CadastroPoloComponent } from './cadastro-polo/cadastro-polo.component';
import { DashboardAdminComponent } from './dashboard-admin/dashboard-admin.component';
import { VerPolosComponent } from './ver-polos/ver-polos.component';
import { ViewInterviewComponent } from './view-interview/view-interview.component';
import { VirtualInterviewComponent } from './virtual-interview/virtual-interview.component';
import { VisitaTecnicaComponent } from './visita-tecnica/visita-tecnica.component';
import { AtribuicaoComponent } from './atribuicao/atribuicao.component';


@NgModule({
  declarations: [
    HomeAdminComponent,
    CadastroAdminComponent,
    ViewAdminComponent,
    CadastroPoloComponent,
    DashboardAdminComponent,
    VerPolosComponent,
    ViewInterviewComponent,
    VirtualInterviewComponent,
    VisitaTecnicaComponent,
    AtribuicaoComponent
  ],
  imports: [
    CommonModule,
    AdminRoutingModule,
    FormsModule,
    ReactiveFormsModule,
    DiretivasModule
  ]
})
export class AdminModule { }
