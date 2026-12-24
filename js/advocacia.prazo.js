const UM_DIA = 864e5;
export const utc = (ano, mes, dia) => new Date(Date.UTC(ano, mes - 1, dia));
const seguinte = (d) => new Date(+d + UM_DIA);
function pascoa(ano) {
    const a = ano % 19, b = Math.floor(ano / 100), c = ano % 100, h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
    const l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - (c % 4)) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114;
    return utc(ano, Math.floor(n / 31), (n % 31) + 1);
}
const FIXOS = new Set([101, 421, 501, 907, 1012, 1102, 1115, 1120, 1225]);
export function tipoDoDia(d) {
    const numero = (d.getUTCMonth() + 1) * 100 + d.getUTCDate();
    if (numero >= 1220 || numero <= 120)
        return 'recesso';
    if (d.getUTCDay() % 6 === 0)
        return 'fim';
    return FIXOS.has(numero) || +d === +pascoa(d.getUTCFullYear()) - 2 * UM_DIA ? 'feriado' : 'util';
}
export function contarPrazo(saida, quantos) {
    if (tipoDoDia(saida) === 'recesso')
        return 'No recesso, a data da publicação depende do tribunal. Escolha outro dia.';
    if (tipoDoDia(saida) !== 'util')
        return 'O Diário sai em dia útil. Escolha outro dia.';
    let publicacao = seguinte(saida);
    while (tipoDoDia(publicacao) === 'fim' || tipoDoDia(publicacao) === 'feriado')
        publicacao = seguinte(publicacao);
    if (tipoDoDia(publicacao) === 'recesso')
        return 'Na véspera do recesso, a data da publicação depende do tribunal. Escolha outro dia.';
    const dias = [];
    let conta = 0, primeiro = publicacao;
    for (let data = saida; conta < quantos; data = seguinte(data)) {
        const tipo = tipoDoDia(data), vale = tipo === 'util' && +data > +publicacao;
        if (vale && ++conta === 1)
            primeiro = data;
        dias.push({ data, tipo, conta: vale ? conta : 0 });
    }
    return { saida, publicacao, primeiro, vence: dias[dias.length - 1].data, dias };
}
