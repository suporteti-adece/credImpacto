import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { UserService } from '../../../../services/user.service';

@Component({
  selector: 'app-sidebar',
  standalone: false,
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.css'
})
export class SidebarComponent implements OnInit {
  collapsed = false;
  menuOpen: any = {};
  perfil_id: number = 0;

  menu = [
    {
      label: 'Administração',
      icon: 'fa-shield-alt',
      roles: [1],
      children: [
        { label: 'Empresas', route: '/admin/admin', icon: 'fa-user' },
        { label: 'Agentes', route: '/admin/viewadmin', icon: 'fa-building' },
        { label: 'Pólos', route: '/admin/verpolos' }
      ],
    },
    {
      label: 'Cadastros',
      icon: 'fa-folder',
      roles: [1,2,3],
      children: [
        { label: 'Admin', route: '/admin/cadastro', icon: 'fa-paw' },
        { label: 'Cadastro Polo', route: '/admin/cadastropolo', icon: 'fa-paw' },
      ],
    },
    // {
    //   label: 'Operacional',
    //   icon: 'fa-cogs',
    //   roles: [1, 2, 3],
    //   children: [
    //     { label: 'Lotes', route: '/cadastrolotes' },
    //     { label: 'Movimentação', route: '/movimentacao' },
    //     { label: 'Consumo de Ração', route: '/consumoracao' },
    //     { label: 'Aplicação de Vacinas', route: '/aplicacaovacina' },
    //     { label: 'Custos', route: '/custos' },
    //   ],
    // },
    {
      label: 'Dashboard',
      icon: 'fa-chart-simple',
      roles: [1, 2, 3],
      children: [
        { label: 'Gráficos', route: '/admin/dashboard' },
        // { label: 'Tabela', route: '/controle' },
      ],
    },
    {
      label: 'Entrevistas',
      icon: 'fa-clipboard-question',
      roles: [1, 2, 3, 5],
      children: [
        { label: 'Ver Entrevistas', route: '/admin/entrevistas' },
        // { label: 'Tabela', route: '/controle' },
      ],
    },
  ];

  constructor(
    private router: Router,
    private serviceUser: UserService
  ) {}

  isActive(route: string): boolean {
    return this.router.url.includes(route);
  }

  isParentActive(children: any[]): boolean {
    return children.some((child) => this.router.url.includes(child.route));
  }

  ngOnInit() {
    const saved = localStorage.getItem('sidebar_collapsed');
    this.collapsed = saved === 'true';

    const user = this.serviceUser.getUser();
    this.perfil_id = user._profile_id|| 0;

    this.abrirMenuAtivo();
  }

  abrirMenuAtivo() {
    this.menu.forEach((item) => {
      if (this.isParentActive(item.children)) {
        this.menuOpen[item.label] = true;
      }
    });
  }

  toggleSidebar() {
    this.collapsed = !this.collapsed;
    localStorage.setItem('sidebar_collapsed', String(this.collapsed));
  }

  toggleMenu(label: string) {
    this.menuOpen[label] = !this.menuOpen[label];
  }

  hasAccess(item: any) {
    return item.roles.includes(this.perfil_id);
  }

}
