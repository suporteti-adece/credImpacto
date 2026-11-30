import { Injectable } from '@angular/core';
import { CanActivate, Router, UrlTree } from '@angular/router';

const DATA_LIBERACAO = '2027-01-10';

export function cadastroEstaLiberado(agora: Date = new Date()): boolean {
  const partesData = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Fortaleza',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(agora);
  const partes = Object.fromEntries(
    partesData.map(({ type, value }) => [type, value]),
  );
  const dataAtual = `${partes['year']}-${partes['month']}-${partes['day']}`;

  return dataAtual >= DATA_LIBERACAO;
}

@Injectable({ providedIn: 'root' })
export class CadastroDisponibilidadeGuard implements CanActivate {
  constructor(private router: Router) {}

  canActivate(): boolean | UrlTree {
    return (
      cadastroEstaLiberado() ||
      this.router.parseUrl('/cadastro-indisponivel')
    );
  }
}
