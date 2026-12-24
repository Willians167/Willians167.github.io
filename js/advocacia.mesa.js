import { entre, faixa, limitar, suave } from './nucleo.js';
import { FOTO_DO_FIO, TRAMA, amaciar, misturar } from './advocacia.fio.js';
import { FIO, LACO, MESA, PECA, SALA, SOMBRA, SOMBRA_FIO, VERTICE, VERTICE_FIO } from './advocacia.shaders.js';
import { PILHA, PONTOS, TEMPO, montarRoteiro, posar } from './advocacia.roteiro.js';
export const respiro = () => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
const FOLGA = 24, GROSSURA = 7, SOBRA = .22, FITA = PONTOS * 2;
export async function abrirMesa(gl) {
    const compilar = (vertice, fragmento) => {
        const p = gl.createProgram(), campos = new Map();
        for (const [tipo, fonte] of [[gl.VERTEX_SHADER, vertice], [gl.FRAGMENT_SHADER, fragmento]]) {
            const s = gl.createShader(tipo);
            gl.shaderSource(s, fonte);
            gl.compileShader(s);
            if (!gl.getShaderParameter(s, gl.COMPILE_STATUS))
                throw Error(gl.getShaderInfoLog(s) ?? 'Falha ao compilar o desenho');
            gl.attachShader(p, s);
        }
        ['q', 'a', 'b'].forEach((nome, i) => gl.bindAttribLocation(p, i, nome));
        gl.linkProgram(p);
        for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) {
            const nome = gl.getActiveUniform(p, i).name;
            campos.set(nome.replace('[0]', ''), gl.getUniformLocation(p, nome));
        }
        return { p, campos };
    };
    const usar = ({ p, campos }, valores) => {
        gl.useProgram(p);
        for (const [nome, v] of Object.entries(valores)) {
            const onde = campos.get(nome);
            if (!onde)
                continue;
            if (typeof v === 'number')
                gl.uniform1f(onde, v);
            else if (v.length === 4)
                gl.uniform4fv(onde, v);
            else
                gl.uniform2fv(onde, v);
        }
    };
    let fila = Promise.resolve();
    const carregar = async (nome, espelhar = false) => {
        const r = await fetch(nome.startsWith('/') ? nome : `/advocacia/${nome}.webp`);
        if (!r.ok)
            throw Error(`${nome}: ${r.status}`);
        const i = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'premultiply' }), vez = fila;
        fila = vez.then(respiro);
        await vez;
        const t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        for (const lado of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T])
            gl.texParameteri(gl.TEXTURE_2D, lado, espelhar ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE);
        const foto = { t, w: i.width, h: i.height };
        i.close();
        return foto;
    };
    const mesa = compilar(VERTICE, MESA), peca = compilar(VERTICE, PECA), sombra = compilar(VERTICE, SOMBRA), laco = compilar(VERTICE, LACO), sala = compilar(VERTICE, SALA), fio = compilar(VERTICE_FIO, FIO), sombraFio = compilar(VERTICE_FIO, SOMBRA_FIO);
    const quadro = gl.createVertexArray(), fita = gl.createVertexArray(), pontos = gl.createBuffer(), dados = new Float32Array(FITA * 6), caminho = new Float32Array(FITA);
    gl.bindVertexArray(quadro);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    gl.bindVertexArray(fita);
    gl.bindBuffer(gl.ARRAY_BUFFER, pontos);
    gl.bufferData(gl.ARRAY_BUFFER, dados.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 0);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 24, 16);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    const furo = (() => {
        const c = document.createElement('canvas'), g = c.getContext('2d'), d = g.createRadialGradient(16, 16, 0, 16, 16, 15), t = gl.createTexture();
        c.width = c.height = 32;
        d.addColorStop(0, '#160b08');
        d.addColorStop(.62, '#160b08');
        d.addColorStop(1, '#160b0800');
        g.fillStyle = d;
        g.fillRect(0, 0, 32, 32);
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.generateMipmap(gl.TEXTURE_2D);
        return t;
    })();
    let salaPronta = innerWidth < innerHeight ? 'sala-pe' : 'sala';
    const fotos = { [salaPronta]: await carregar(salaPronta) };
    const resto = Promise.all([...['contrato', 'recibo', 'recibo-pe', 'foto', 'conversa', 'aviso', 'chave', 'pasta', 'laco'].map(async (n) => { fotos[n] = await carregar(n); }), carregar('mesa', true).then(f => { fotos.mesa = f; }), carregar(FOTO_DO_FIO, true).then(f => { fotos.fio = f; })]);
    const pedirSala = (nome) => { if (nome !== salaPronta && !fotos[nome]) {
        salaPronta = nome;
        void carregar(nome).then(f => { fotos[nome] = f; });
    } };
    function pintarSala(r, p, largo, alto) {
        const nome = r.emPe ? 'sala-pe' : 'sala', f = fotos[nome] ?? Object.values(fotos)[0];
        pedirSala(nome);
        const base = Math.max(largo / f.w, alto / f.h), t = suave(TEMPO.sala[0], TEMPO.sala[1], p), zoom = base * 3.8 ** t * (1 + .03 * faixa(0, .06, p));
        const alvo = r.emPe ? [.55 * f.w, .85 * f.h] : [.492 * f.w, .83 * f.h], centro = [f.w / 2, r.emPe ? f.h - alto / 2 / base - (f.h - alto / base) * .3 : alto / 2 / base + (f.h - alto / base) * (alto < 500 ? .05 : .4)];
        const cx = limitar(alvo[0] - (alvo[0] - centro[0]) * base * (1 - t) / zoom, largo / 2 / zoom, f.w - largo / 2 / zoom), cy = limitar(alvo[1] - (alvo[1] - centro[1]) * base * (1 - t) / zoom, alto / 2 / zoom, f.h - alto / 2 / zoom);
        usar(sala, { C: [cx, cy, 2 * zoom / largo, -2 * zoom / alto], P: [f.w / 2, f.h / 2, f.w, f.h], G: [1, 0], sobra: 0, forca: 1 - suave(.15, .2, p), veu: r.emPe ? .8 * (1 - faixa(.05, .12, p)) : 0, alto: gl.drawingBufferHeight });
        gl.bindVertexArray(quadro);
        gl.bindTexture(gl.TEXTURE_2D, f.t);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        return { x: cx, y: cy, zoom, w: f.w };
    }
    function pintarMesa(r, p, t, cam, largo, alto) {
        const C = [cam.x, cam.y, 2 * cam.zoom / largo, -2 * cam.zoom / alto], tela = [gl.drawingBufferWidth, gl.drawingBufferHeight];
        const [sx, sy] = r.sol, segue = r.emPe ? .82 : .5;
        const S = [entre(sx, cam.x, segue) - 60 * p + 2.5 * Math.sin(t * .6), entre(sy, cam.y, segue), r.sol[2], (.93 + .07 * Math.sin(t * .43)) * entre(1, .5, suave(.88, .95, p))], cena = { C, S, tela };
        const px = tela[0] / largo * cam.zoom;
        gl.bindVertexArray(quadro);
        const madeira = r.emPe ? [-500, -240, 1190, 804] : [-20, -100, 1900, 1284];
        usar(mesa, { ...cena, P: [cam.x, cam.y, largo / cam.zoom, alto / cam.zoom], G: [1, 0], sobra: 0, madeira });
        gl.bindTexture(gl.TEXTURE_2D, fotos.mesa.t);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        const cobrir = (f, w, h, folga, pose, { com = peca, extra = {} } = {}) => {
            const e = pose.escala * (1 + pose.alto * .06), W = (w + 2 * folga) * e, H = (h + 2 * folga) * e, G = [Math.cos(pose.giro), Math.sin(pose.giro)];
            gl.bindTexture(gl.TEXTURE_2D, f.t);
            if (com === peca) {
                const dx = 4 + 46 * pose.alto, dy = 9 + 78 * pose.alto, borrado = 11 + 26 * pose.alto, lx = (dx * G[0] + dy * G[1]) / W, ly = (dy * G[0] - dx * G[1]) / H;
                usar(sombra, { C, P: [pose.x, pose.y, W, H], G, sobra: SOBRA + pose.alto * .3, desvio: [lx, ly], raio: [borrado / W, borrado / H], nivel: Math.log2(Math.max(1, borrado * .55 * f.w / W)), forca: Number(extra.forca ?? 1) / (1 + pose.alto * .8) });
                gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
            }
            usar(com, { ...cena, P: [pose.x, pose.y, W, H], G, sobra: 0, forca: 1, ...extra });
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        };
        const embaraca = suave(.21, .31, p), estica = suave(.405, .495, p);
        if (estica > 0)
            misturar(r.embaracado, r.esticado, estica, caminho);
        else
            misturar(r.caindo, r.embaracado, embaraca, caminho);
        amaciar(caminho, Math.round(16 * Math.sin(Math.PI * (estica || embaraca))));
        const altura = .16 + 1.1 * Math.sin(Math.PI * embaraca) + .9 * Math.sin(Math.PI * estica), cabeca = p < TEMPO.fila[1] - .004 ? -1e5 : r.cabeca(p);
        let andado = 0;
        for (let i = 0; i < PONTOS; i++) {
            const a = Math.max(0, i - 1) * 2, b = Math.min(PONTOS - 1, i + 1) * 2, dx = caminho[b] - caminho[a], dy = caminho[b + 1] - caminho[a + 1], l = Math.hypot(dx, dy) || 1, x = caminho[i * 2], y = caminho[i * 2 + 1];
            if (i)
                andado += Math.hypot(x - caminho[i * 2 - 2], y - caminho[i * 2 - 1]);
            for (const lado of [-1, 1])
                dados.set([x, y, -dy / l, dx / l, lado, andado * TRAMA / GROSSURA], (i * 2 + (lado + 1) / 2) * 6);
        }
        gl.bindBuffer(gl.ARRAY_BUFFER, pontos);
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, dados);
        const fecha = suave(TEMPO.fecha[0], TEMPO.fecha[1], p), amarra = suave(TEMPO.laco[0], TEMPO.laco[1], p), eixo = r.emPe ? 1 : 0, comeco = (eixo ? cam.y : cam.x) - (eixo ? alto : largo) / 2 / cam.zoom - 20;
        const poses = r.papeis.map((_, i) => posar(r, i, p)), trecho = [amarra > 0 ? entre(comeco, r.furo + 6, amarra) : -1e5, fecha > 0 ? entre(eixo ? 2400 : 2700, r.furo + 30, fecha) : 1e5];
        const F = r.papeis.flatMap(({ furos, fila }, i) => [poses[i][eixo ? 'y' : 'x'] + furos[0] - fila[eixo], furos[1]]);
        const passarFio = (camada) => {
            gl.bindVertexArray(fita);
            gl.bindTexture(gl.TEXTURE_2D, fotos.fio.t);
            const comum = { ...cena, eixo, cabeca, camada, trecho }, solto = camada && cabeca > -1e4 ? .5 : 1, d = [2.2 * solto + 26 * (altura - .16), 4.6 * solto + 52 * (altura - .16)];
            for (const programa of [sombraFio, fio]) {
                gl.useProgram(programa.p);
                gl.uniform2fv(programa.campos.get('F'), F);
            }
            usar(sombraFio, { ...comum, desvio: d, meia: 3.6 * solto + 9 * altura, forca: .62 / (1 + altura * 1.4) });
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, FITA);
            usar(fio, { ...comum, desvio: [0, 0], meia: Math.max(GROSSURA / 2, 3.2 / px) });
            gl.drawArrays(gl.TRIANGLE_STRIP, 0, FITA);
            gl.bindVertexArray(quadro);
        };
        if (cabeca > -1e4)
            passarFio(0);
        const capa = suave(TEMPO.capa[0], TEMPO.capa[1], p);
        if (capa < 1)
            for (const i of PILHA) {
                const { foto, w, h, furos, fila } = r.papeis[i], pose = poses[i];
                if (pose.y < cam.y - alto / cam.zoom / 2 - 420)
                    continue;
                cobrir(fotos[foto], w, h, FOLGA, pose);
                if (i === 5 || cabeca < -1e4)
                    continue;
                gl.bindTexture(gl.TEXTURE_2D, furo);
                for (const lado of [-1, 1]) {
                    const onde = furos[0] + lado * furos[1], v = limitar((cabeca - onde + 26) / 20);
                    if (!v)
                        continue;
                    const ao = onde + poses[i][eixo ? 'y' : 'x'] - fila[eixo], lateral = eixo ? 70 : 350;
                    usar(peca, { ...cena, P: eixo ? [lateral, ao, 8, 8] : [ao, lateral, 8, 8], G: [1, 0], sobra: 0, forca: v });
                    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
                }
            }
        if (capa < 1)
            passarFio(1);
        if (capa > 0) {
            const { x, y, w, h } = r.pasta, chega = 1 - (1 - faixa(TEMPO.capa[0], TEMPO.capa[1], p)) ** 3, pose = { x: x + (1 - chega) * (largo / cam.zoom * .75 + w * .4), y, giro: (1 - chega) * .16, escala: 1, alto: (1 - capa) * .9 };
            cobrir(fotos.pasta, w, h, FOLGA, pose);
            if (amarra > 0) {
                const e = w * .36, f = fotos.laco;
                cobrir({ ...f, h: f.h / 2 }, e, h, 0, { ...pose, x: x - w / 2 + e / 2, y }, { com: laco, extra: { ate: amarra * 1.06 - .03 } });
            }
        }
    }
    function ensaiar(pintar) {
        const quadro = gl.createFramebuffer(), t = gl.createTexture();
        gl.bindTexture(gl.TEXTURE_2D, t);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 8, 8, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
        gl.bindFramebuffer(gl.FRAMEBUFFER, quadro);
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
        gl.viewport(0, 0, 8, 8);
        pintar();
        gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
        gl.bindFramebuffer(gl.FRAMEBUFFER, null);
        gl.deleteFramebuffer(quadro);
        gl.deleteTexture(t);
    }
    return {
        async preparar(r) {
            ensaiar(() => pintarSala(r, 0, 800, 600));
            await respiro();
        },
        pronta: resto.then(async (r) => {
            await respiro();
            const roteiro = montarRoteiro(innerWidth, innerHeight);
            ensaiar(() => { for (const p of [.6, .96])
                pintarMesa(roteiro, p, 0, roteiro.camera(p, 1200, 800, 600), 1200, 800); });
            return r;
        }),
        pintar(r, p, t, largo, alto, livre) {
            gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
            const cam = r.camera(p, largo, alto, livre), temMesa = !!(fotos.mesa && fotos.fio && fotos.laco && fotos.pasta && r.papeis.every(x => fotos[x.foto]));
            if (p > .15 && temMesa)
                pintarMesa(r, p, t, cam, largo, alto);
            const sala = p < .2 || !temMesa ? pintarSala(r, temMesa ? p : Math.min(p, .149), largo, alto) : null;
            return { cam, sala, temMesa };
        },
    };
}
