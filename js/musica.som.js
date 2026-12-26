const hertz = (midi) => 440 * 2 ** ((midi - 69) / 12);
let ctx = null, saida;
const cordas = new Map();
export function ligarSom(contexto) {
    if (contexto || !ctx) {
        ctx = contexto ?? new AudioContext();
        const c = ctx.createDynamicsCompressor(), v = ctx.createGain();
        v.gain.value = .8;
        c.connect(v).connect(ctx.destination);
        saida = c;
        cordas.clear();
    }
    if (ctx instanceof AudioContext && ctx.state === 'suspended')
        void ctx.resume();
}
function corda(midi) {
    const taxa = ctx.sampleRate, n = Math.round(taxa / hertz(midi));
    let b = cordas.get(midi);
    if (!b) {
        b = ctx.createBuffer(1, Math.round(taxa * 2.8), taxa);
        const d = b.getChannelData(0);
        let antes = 0, media = 0;
        for (let i = 0; i < n; i++) {
            antes += (Math.random() * 2 - 1 - antes) * .55;
            d[i] = antes;
            media += antes / n;
        }
        for (let i = 0; i < n; i++)
            d[i] -= media;
        for (let i = n; i < d.length; i++)
            d[i] = .998 * .5 * (d[i - n] + d[i - n - 1 < 0 ? 0 : i - n - 1]);
        let pico = 0;
        for (const v of d)
            pico = Math.max(pico, Math.abs(v));
        for (let i = 0; i < d.length; i++)
            d[i] *= Math.min(1, (d.length - i) / 2000) / pico;
        cordas.set(midi, b);
    }
    const f = ctx.createBufferSource();
    f.buffer = b;
    f.playbackRate.value = hertz(midi) * (n + .5) / taxa;
    return f;
}
const CORPO = [[290, 1, 3], [470, .9, 4], [1000, .5, 3], [2700, .55, 2.5]];
export function tocar(quem, midi, { forca = 1, dura = 1, atraso = 0 } = {}) {
    if (!ctx)
        return;
    const q = ctx.currentTime + .005 + atraso;
    if (quem === 'violao') {
        const f = corda(midi), g = ctx.createGain();
        g.gain.value = .5 * forca;
        f.connect(g).connect(saida);
        f.start(q);
        return;
    }
    const g = ctx.createGain();
    g.connect(saida);
    if (quem === 'piano') {
        const fim = q + Math.max(1.1, dura * 1.6);
        g.gain.setValueAtTime(.0001, q);
        g.gain.exponentialRampToValueAtTime(.24 * forca, q + .006);
        g.gain.exponentialRampToValueAtTime(.0001, fim);
        for (const [h, a] of [[1, 1], [2, .42], [3, .2], [4, .1], [5, .05]]) {
            const o = ctx.createOscillator(), v = ctx.createGain();
            o.frequency.value = hertz(midi) * h;
            v.gain.setValueAtTime(a, q);
            v.gain.exponentialRampToValueAtTime(a * .05, q + 1.6 / h);
            o.connect(v).connect(g);
            o.start(q);
            o.stop(fim);
        }
        return;
    }
    const fim = q + Math.max(.3, dura), o = ctx.createOscillator(), vib = ctx.createOscillator(), quanto = ctx.createGain(), pico = .3 * forca;
    o.type = 'sawtooth';
    o.frequency.value = hertz(midi);
    vib.frequency.value = 5.8;
    quanto.gain.setValueAtTime(0, q);
    quanto.gain.linearRampToValueAtTime(hertz(midi) * .006, q + .4);
    vib.connect(quanto).connect(o.frequency);
    g.gain.setValueAtTime(0, q);
    g.gain.linearRampToValueAtTime(pico, q + .06);
    g.gain.setValueAtTime(pico, fim - .08);
    g.gain.linearRampToValueAtTime(0, fim);
    for (const [hz, a, Q] of CORPO) {
        const f = ctx.createBiquadFilter(), v = ctx.createGain();
        f.type = 'bandpass';
        f.frequency.value = hz;
        f.Q.value = Q;
        v.gain.value = a;
        o.connect(f).connect(v).connect(g);
    }
    o.start(q);
    vib.start(q);
    o.stop(fim);
    vib.stop(fim);
}
