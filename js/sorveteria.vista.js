import { suave } from './nucleo.js';
export const CENTRO = 1112;
export function vista(proporcao, p) {
    const zoom = 1 + .05 * suave(0, .6, p);
    let w, h;
    if (proporcao < .9) {
        w = Math.max(570, 1024 * proporcao * .98);
        h = w / proporcao;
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
