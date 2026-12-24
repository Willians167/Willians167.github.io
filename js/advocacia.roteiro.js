import { entre, faixa, limitar, suave } from './nucleo.js';
import { amostrar, tracar } from './advocacia.fio.js';
export const PONTOS = 640;
const grau = Math.PI / 180;
export const PILHA = [1, 4, 0, 3, 2, 5];
const FOTOS = [['contrato', 236, 334], ['recibo', 104, 330], ['foto', 264, 200], ['conversa', 232, 328], ['aviso', 292, 206], ['chave', 176, 168]];
const SOLTOS = [[640, 470, -17], [1130, 420, 24], [820, 640, 13], [985, 520, -9], [760, 300, 21], [1220, 660, -30]];
const EMBARACO = 'M -700 700 C -520 820 -260 790 -60 690 C 180 560 420 690 640 610 S 900 830 1010 690 S 800 420 930 360 S 1240 430 1180 600 S 900 520 1040 440 S 1420 300 1500 520 S 1640 700 1900 610 S 2300 420 2600 560';
const DESCIDA = 'M 1000 -20 C 760 -40 560 -8 400 -20 S 250 -30 190 -6 S 70 30 70 88 L 70 2800';
export const TEMPO = { sala: [.035, .2], cai: [.17, .3], fila: [.4, .5], costura: [.5, .73], geral: [.735, .79], fecha: [.85, .905], capa: [.895, .94], laco: [.93, .972], final: [.86, .945] };
const COSTURA_EM_PE = [.5, .83];
function deitado() {
    const fila = [[180, 500, -.8], [398, 498, 1], [872, 432, .8], [1158, 497, -.6], [1452, 436, .7], [1716, 432, 0]];
    const furos = [[180, 60], [398, 24], [872, 70], [1158, 60], [1452, 80], [1707, 17]];
    const leva = ([x, y, g]) => [950 + (x - 950) / 1.32, 534 + (y - 534) / 1.32, g];
    const furo = 1362, pasta = { x: furo + .38 * 360, y: 350 + .289 * 430, w: 360, h: 430 };
    const cabeca = (p) => entre(-80, 1820, faixa(TEMPO.costura[0], TEMPO.costura[1], p));
    return {
        emPe: false, furo, pasta, cabeca, sol: [950, 534, 2611],
        papeis: FOTOS.map(([foto, w, h], i) => ({ foto, w, h, solto: [...leva(SOLTOS[i]), 1], fila: [...fila[i], 1], furos: furos[i] })),
        caindo: tracar(PONTOS, t => { const y = -900 + t * 2900; return [948 + 26 * Math.sin(y / 120), y]; }),
        embaracado: levar(amostrar(EMBARACO, PONTOS), (x, y) => leva([x, y, 0])),
        esticado: tracar(PONTOS, t => { const x = -900 + t * 3700; return [x, 350 + 2.4 * Math.sin(x / 105)]; }),
        camera(p, largo, alto) {
            const u = largo / 1900, perto = Math.max(Math.min(2.25 * u, alto / 500), .7), metade = largo / 2 / perto, h = cabeca(p);
            const solta = { x: 950, y: 534, zoom: 1.32 * Math.min(u, alto / 1000) * entre(.86, 1, suave(.16, .34, p)) };
            const segue = { x: limitar(h, metade - 20, Math.max(metade - 20, 1890 - metade)), y: 432, zoom: perto };
            const longe = Math.max(u, Math.min(.7, alto / 620)), geral = { x: 945, y: Math.min(500, 302 + (alto / 2 - 98) / longe), zoom: longe };
            const zf = Math.min(.749 * alto / 430, .36 * largo / 360), fim = { x: pasta.x - .206 * largo / zf, y: pasta.y - .024 * alto / zf, zoom: zf };
            return passar(passar(passar(solta, segue, suave(.4, .51, p)), geral, suave(TEMPO.geral[0], TEMPO.geral[1], p)), fim, suave(TEMPO.final[0], TEMPO.final[1], p));
        },
    };
}
function emPe() {
    const fila = [[153, 133, -.8, .8], [98, 439, .8, .8], [160, 877, .8, .76], [151, 1124, -.6, .8], [149, 1365, .7, .6], [131, 1552, -90, .9]];
    const furos = [[133, 46], [439, 35], [877, 45], [1124, 56], [1365, 33], [1552, 12]];
    const k = .8 / 1.32, leva = ([x, y, g]) => [195 + (x - 900) * k, 250 + (y - 440) * k, g];
    const furo = 1218, pasta = { x: 70 + .38 * 288, y: furo + .289 * 344, w: 288, h: 344 };
    const cabeca = (p) => entre(-60, 1660, faixa(COSTURA_EM_PE[0], COSTURA_EM_PE[1], p));
    return {
        emPe: true, furo, pasta, cabeca, sol: [195, 260, 1150],
        papeis: FOTOS.map(([foto, w, h], i) => ({ foto: foto === 'recibo' ? 'recibo-pe' : foto, w, h, solto: [...leva(SOLTOS[i]), .8], fila: fila[i], furos: furos[i] })),
        caindo: tracar(PONTOS, t => { const y = -800 + t * 2100; return [195 + 16 * Math.sin(y / 90), y]; }),
        embaracado: inverter(levar(amostrar(EMBARACO, PONTOS), (x, y) => leva([x, y, 0]))),
        esticado: levar(amostrar(DESCIDA, PONTOS), (x, y) => [x + 2 * Math.sin(y / 85), y]),
        camera(p, largo, alto, livre) {
            const u = limitar(Math.min(largo / 390, alto / 844), .7, 1.6), topo = (alto / 2 - Math.max(.232 * alto, 164)) / u, h = cabeca(p);
            const solta = { x: 195, y: 250, zoom: .76 * u * entre(.88, 1, suave(.16, .34, p)) };
            const segue = { x: 195, y: limitar(h + 40, topo, Math.max(topo, 1700 - alto / 2 / u)), zoom: u };
            const cabe = Math.min(.5 * alto, livre - 96), zf = Math.min(.89 * largo / pasta.w, cabe / pasta.h), meio = Math.min(.37 * alto, livre - 18 - zf * pasta.h / 2), fim = { x: pasta.x, y: pasta.y + (alto / 2 - meio) / zf, zoom: zf };
            return passar(passar(solta, segue, suave(.4, .51, p)), fim, suave(TEMPO.final[0], TEMPO.final[1], p));
        },
    };
}
function levar(c, f) { for (let i = 0; i < c.length; i += 2) {
    const [x, y] = f(c[i], c[i + 1]);
    c[i] = x;
    c[i + 1] = y;
} return c; }
function inverter(c) { const n = c.length / 2; return tracar(n, t => { const i = Math.round((1 - t) * (n - 1)) * 2; return [c[i], c[i + 1]]; }); }
const passar = (a, b, t) => t <= 0 ? a : t >= 1 ? b : { x: entre(a.x, b.x, t), y: entre(a.y, b.y, t), zoom: a.zoom * (b.zoom / a.zoom) ** t };
export const montarRoteiro = (largo, alto) => largo < alto ? emPe() : deitado();
export function posar(r, i, p) {
    const { solto, fila } = r.papeis[i], vez = PILHA.indexOf(i);
    const cai = suave(TEMPO.cai[0] + vez * .012, TEMPO.cai[1] - .055 + vez * .012, p), entra = suave(TEMPO.fila[0] + i * .006, TEMPO.fila[1] - .03 + i * .006, p), junta = suave(TEMPO.fecha[0], TEMPO.fecha[1], p);
    const pose = {
        x: entre(solto[0] + (i % 2 ? 60 : -50), solto[0], cai), y: entre(solto[1] - (r.emPe ? 900 : 1000), solto[1], cai),
        giro: entre(solto[2] + (i % 2 ? 46 : -38), solto[2], cai), escala: solto[3], alto: (1 - cai) * 1.4,
    };
    if (entra > 0) {
        pose.x = entre(solto[0], fila[0], entra);
        pose.y = entre(solto[1], fila[1], entra);
        pose.giro = entre(solto[2], fila[2], entra);
        pose.escala = entre(solto[3], fila[3], entra);
        pose.alto = Math.sin(Math.PI * entra) * .8;
    }
    if (junta > 0) {
        if (r.emPe)
            pose.y = entre(fila[1], r.pasta.y + (i % 2 ? 4 : -3), junta);
        else
            pose.x = entre(fila[0], r.pasta.x + 4 + (i % 2 ? 3 : -3), junta);
        if (i === 5) {
            pose.giro = entre(fila[2], r.emPe ? -90 : 0, junta);
        }
    }
    pose.giro *= grau;
    return pose;
}
