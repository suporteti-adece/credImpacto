import { cadastroEstaLiberado } from './cadastro-disponibilidade.guard';

describe('cadastroEstaLiberado', () => {
  it('keeps registration closed until midnight in Fortaleza on the release date', () => {
    expect(cadastroEstaLiberado(new Date('2027-01-10T02:59:59Z'))).toBeFalse();
    expect(cadastroEstaLiberado(new Date('2027-01-10T03:00:00Z'))).toBeTrue();
  });
});
