export const hertz = (midi) => 440 * 2 ** ((midi - 69) / 12);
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
function corda(midi, dura, macio) {
    const chave = `${midi} ${macio}`, taxa = ctx.sampleRate, n = Math.round(taxa / hertz(midi));
    let b = cordas.get(chave);
    if (!b) {
        b = ctx.createBuffer(1, Math.round(taxa * dura), taxa);
        const d = b.getChannelData(0);
        let antes = 0, media = 0;
        for (let i = 0; i < n; i++) {
            antes += (Math.random() * 2 - 1 - antes) * macio;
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
        cordas.set(chave, b);
    }
    const f = ctx.createBufferSource();
    f.buffer = b;
    f.playbackRate.value = hertz(midi) * (n + .5) / taxa;
    return f;
}
function volume(pico, quando, ataque, dura) {
    const g = ctx.createGain();
    g.gain.setValueAtTime(.0001, quando);
    g.gain.exponentialRampToValueAtTime(pico, quando + ataque);
    g.gain.exponentialRampToValueAtTime(.0001, quando + dura);
    g.connect(saida);
    return g;
}
export function tocar(quem, midi, { forca = 1, dura = 1, atraso = 0 } = {}) {
    if (!ctx)
        return;
    const q = ctx.currentTime + .005 + atraso;
    if (quem === 'violao' || quem === 'baixo') {
        const grave = quem === 'baixo', f = corda(midi, grave ? 2.4 : 2.8, grave ? .18 : .55), g = ctx.createGain();
        g.gain.value = (grave ? .75 : .5) * forca;
        f.connect(g).connect(saida);
        f.start(q);
    }
    else if (quem === 'teclado') {
        const g = volume(.24 * forca, q, .006, Math.max(1.1, dura * 1.6));
        for (const [h, a] of [[1, 1], [2, .42], [3, .2], [4, .1], [5, .05]]) {
            const o = ctx.createOscillator(), v = ctx.createGain();
            o.frequency.value = hertz(midi) * h;
            v.gain.setValueAtTime(a, q);
            v.gain.exponentialRampToValueAtTime(a * .05, q + 1.6 / h);
            o.connect(v).connect(g);
            o.start(q);
            o.stop(q + Math.max(1.1, dura * 1.6));
        }
    }
    else if (quem === 'cajon') {
        const grave = midi < 50, r = ctx.createBufferSource(), n = Math.round(ctx.sampleRate * .2), b = ctx.createBuffer(1, n, ctx.sampleRate), d = b.getChannelData(0), f = ctx.createBiquadFilter();
        for (let i = 0; i < n; i++)
            d[i] = Math.random() * 2 - 1;
        f.type = grave ? 'lowpass' : 'bandpass';
        f.frequency.value = grave ? 260 : 2300;
        f.Q.value = .7;
        r.buffer = b;
        r.connect(f).connect(volume((grave ? .5 : .55) * forca, q, .002, grave ? .12 : .1));
        r.start(q);
        const o = ctx.createOscillator();
        o.frequency.setValueAtTime(grave ? 120 : 260, q);
        o.frequency.exponentialRampToValueAtTime(grave ? 62 : 190, q + .08);
        o.connect(volume((grave ? .9 : .2) * forca, q, .002, grave ? .28 : .09));
        o.start(q);
        o.stop(q + .3);
    }
    else {
        const o = ctx.createOscillator(), vib = ctx.createOscillator(), quanto = ctx.createGain(), g = ctx.createGain(), fim = q + Math.max(.35, dura);
        o.type = 'sawtooth';
        o.frequency.value = hertz(midi);
        vib.frequency.value = 5.2;
        quanto.gain.setValueAtTime(0, q);
        quanto.gain.linearRampToValueAtTime(hertz(midi) * .008, q + .4);
        vib.connect(quanto).connect(o.frequency);
        g.gain.setValueAtTime(0, q);
        g.gain.linearRampToValueAtTime(.3 * forca, q + .07);
        g.gain.setValueAtTime(.3 * forca, fim - .08);
        g.gain.linearRampToValueAtTime(0, fim);
        for (const [hz, a, Q] of [[800, 1, 7], [1200, .55, 9], [2800, .22, 12]]) {
            const f = ctx.createBiquadFilter(), v = ctx.createGain();
            f.type = 'bandpass';
            f.frequency.value = hz;
            f.Q.value = Q;
            v.gain.value = a;
            o.connect(f).connect(v).connect(g);
        }
        g.connect(saida);
        o.start(q);
        vib.start(q);
        o.stop(fim);
        vib.stop(fim);
    }
}
