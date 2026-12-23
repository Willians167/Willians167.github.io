export const limitar = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const faixa = (a, b, p) => limitar((p - a) / (b - a));
export const suave = (a, b, p) => { const v = faixa(a, b, p); return v * v * (3 - 2 * v); };
export const entre = (a, b, t) => a + (b - a) * t;
export class Pintor {
    gl;
    programas = {};
    constructor(gl, vertice, shaders) {
        this.gl = gl;
        for (const nome of Object.keys(shaders))
            this.programas[nome] = this.compilar(vertice, shaders[nome]);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
        gl.enableVertexAttribArray(0);
        gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    }
    compilar(vertice, fragmento) {
        const gl = this.gl, programa = gl.createProgram();
        for (const [tipo, fonte] of [[gl.VERTEX_SHADER, vertice], [gl.FRAGMENT_SHADER, fragmento]]) {
            const shader = gl.createShader(tipo);
            gl.shaderSource(shader, fonte);
            gl.compileShader(shader);
            if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS))
                throw Error(gl.getShaderInfoLog(shader) ?? 'Falha ao compilar shader');
            gl.attachShader(programa, shader);
        }
        gl.bindAttribLocation(programa, 0, 'q');
        gl.linkProgram(programa);
        const campos = {};
        for (let i = 0, n = gl.getProgramParameter(programa, gl.ACTIVE_UNIFORMS); i < n; i++) {
            const { name } = gl.getActiveUniform(programa, i);
            campos[name] = gl.getUniformLocation(programa, name);
        }
        return { programa, campos };
    }
    textura(imagem, { reduzida = false } = {}) {
        const gl = this.gl, textura = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, textura);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imagem);
        if (reduzida)
            gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, reduzida ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, reduzida ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        return textura;
    }
    async carregar(endereco) {
        const imagem = new Image();
        imagem.src = endereco;
        await imagem.decode();
        return this.textura(imagem, { reduzida: true });
    }
    pintar(nome, textura, R, V, valores = {}) {
        const gl = this.gl, { programa, campos } = this.programas[nome];
        gl.useProgram(programa);
        gl.bindTexture(gl.TEXTURE_2D, textura);
        gl.uniform4fv(campos.R, R);
        gl.uniform4fv(campos.V, V);
        for (const [campo, valor] of Object.entries(valores)) {
            if (!campos[campo])
                continue;
            if (Array.isArray(valor))
                gl.uniform3fv(campos[campo], valor);
            else
                gl.uniform1f(campos[campo], valor);
        }
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }
}
export const TOQUE = matchMedia('(pointer: coarse)').matches;
export function abrirTela(canvas) {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, preserveDrawingBuffer: !TOQUE });
    if (gl && TOQUE && canvas.closest('[data-cena]'))
        canvas.style.visibility = 'hidden';
    if (!gl)
        document.documentElement.classList.add('sem-cena');
    return gl;
}
export function iniciarCena(secao, canvas, desenhar, aoEscrever) {
    const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const textos = [...secao.querySelectorAll('[data-de]')].map(e => ({ e, de: Number(e.dataset.de), ate: Number(e.dataset.ate) }));
    const palco = canvas.parentElement, alvo = () => limitar(-secao.getBoundingClientRect().top / (secao.offsetHeight - palco.offsetHeight));
    const some = TOQUE ? .014 : .03;
    let escala = 1, lento = 0, antes = 0, pintado = 0, atual = alvo(), anterior = -1, sujo = true, visivel = true;
    const medir = () => {
        const d = Math.min(devicePixelRatio || 1, TOQUE ? 2.5 : 1.75) * escala, w = Math.round(canvas.clientWidth * d), h = Math.round(canvas.clientHeight * d);
        if (canvas.width === w && canvas.height === h)
            return;
        canvas.width = w;
        canvas.height = h;
        canvas.dataset.escala = escala.toFixed(2);
        sujo = true;
    };
    const escrever = (p) => {
        for (const { e, de, ate } of textos) {
            const v = suave(de, de + some, p) * (1 - suave(ate - some / 1.2, ate, p));
            e.style.opacity = String(v);
            e.style.visibility = v < .01 ? 'hidden' : 'visible';
            e.style.transform = calmo ? 'translateY(var(--meio))' : `translateY(calc(var(--meio) + ${((p < (de + ate) / 2 ? 1 : -1) * (1 - v) * 40).toFixed(1)}px))`;
        }
        aoEscrever?.(p);
    };
    let amostras = [], mediaAntes = 0, decidido = false, moveu = false;
    const avaliar = (dt) => {
        if (decidido || dt > 150 || performance.now() < 2500)
            return;
        if (amostras.push(dt) < 40)
            return;
        const media = amostras.sort((a, b) => a - b)[20];
        amostras = [];
        if (mediaAntes && media > mediaAntes * .88) {
            escala /= .8;
            decidido = true;
            medir();
            return;
        }
        if (media < 24 || escala < .7) {
            decidido = escala < .7;
            mediaAntes = 0;
            return;
        }
        mediaAntes = media;
        escala *= .8;
        medir();
    };
    const quadro = (ms) => {
        const dt = ms - antes;
        antes = ms;
        if (TOQUE) {
            if (visivel && !calmo && moveu)
                avaliar(dt);
        }
        else if (visivel && !calmo && dt < 200) {
            lento = entre(lento || dt, dt, .05);
            if (lento > 24 && escala > .5) {
                escala = Math.max(.5, escala * .8);
                lento = 16;
                medir();
            }
        }
        const a = alvo();
        atual = calmo || Math.abs(a - atual) < .00005 ? a : atual + (a - atual) * (TOQUE ? 1 - Math.exp(-Math.min(dt, 100) / 55) : .11);
        const descansa = TOQUE && !sujo && atual === anterior && ms - pintado < 30;
        if (visivel && !descansa && (!calmo || sujo || atual !== anterior)) {
            if (!pintado)
                canvas.style.visibility = '';
            pintado = ms;
            moveu = atual !== anterior;
            desenhar(atual, calmo ? 0 : ms / 1000);
            escrever(atual);
            anterior = atual;
            sujo = false;
        }
        requestAnimationFrame(quadro);
    };
    new IntersectionObserver(e => { visivel = e[e.length - 1].isIntersecting; }).observe(canvas);
    addEventListener('resize', medir);
    medir();
    requestAnimationFrame(quadro);
    return {
        redesenhar: () => { sujo = true; },
        irAoInicio: () => { scrollTo({ top: 0, behavior: 'instant' }); atual = 0; },
    };
}
