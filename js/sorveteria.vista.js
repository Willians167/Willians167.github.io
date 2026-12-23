import { suave } from './nucleo.js';
export const CENTRO = 1112;
export function vista(proporcao, p) {
    const zoom = 1 + .05 * suave(0, .6, p);
    let w, h;
    if (proporcao < .9) {
        h = Math.max(570 / proporcao, 1024 * .98);
        h += Math.max(0, Math.min(h * .2, 1375 - h)) * suave(.3, .46, p);
        w = h * proporcao;
        return [CENTRO - w / 2, 1010 - h, w, h];
    }
    if (proporcao >= 1.5) {
        w = 1536;
        h = w / proporcao;
    }
    else {
        h = 1000;
        w = h * proporcao;
    }
    w /= zoom;
    h /= zoom;
    const base = 1024 - h, y = base + (Math.min(base, 58) - base) * suave(.2, .5, p);
    return [Math.max(0, (1536 - w) * .82), y, w, h];
}
