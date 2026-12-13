import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { HomeAdminComponent } from './home-admin/home-admin.component';
import { CadastroAdminComponent } from './cadastro-admin/cadastro-admin.component';
import { ViewAdminComponent } from './view-admin/view-admin.component';
import { CadastroPoloComponent } from './cadastro-polo/cadastro-polo.component';
import { DashboardAdminComponent } from './dashboard-admin/dashboard-admin.component';
import { VerPolosComponent } from './ver-polos/ver-polos.component';
import { ViewInterviewComponent } from './view-interview/view-interview.component';
import { VirtualInterviewComponent } from './virtual-interview/virtual-interview.component';
import { VisitaTecnicaComponent } from './visita-tecnica/visita-tecnica.component';
import { AtribuicaoComponent } from './atribuicao/atribuicao.component';

const routes: Routes = [
  { path: 'admin', component: HomeAdminComponent },
  { path: 'cadastro', component: CadastroAdminComponent },
  { path: 'viewadmin', component: ViewAdminComponent },
  { path: 'cadastropolo', component: CadastroPoloComponent },
  { path: 'dashboard', component: DashboardAdminComponent },
  { path: 'verpolos', component: VerPolosComponent },
  { path: 'atribuicao', component: AtribuicaoComponent },
  { path: 'entrevistas', component: ViewInterviewComponent },
  { path: 'visitatecnica/:cadastroId', component: VisitaTecnicaComponent },
  { path: 'virtualentrevista/:cadastroId', component: VirtualInterviewComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AdminRoutingModule { }
