const TAMANHO = 8, MAIOR = 20, VISITAS = 40;
export function criarMinhoca(colunas, linhas, sorte = Math.random) {
    const total = colunas * linhas, veio = new Int32Array(total), fila = new Int32Array(total);
    const commits = new Map(), meio = Math.floor(linhas / 2) * colunas;
    const corpo = Array.from({ length: Math.min(TAMANHO, colunas) }, (_, i, n = Math.min(TAMANHO, colunas)) => meio + n - 1 - i);
    let primeira = 0, ultima = linhas;
    function vizinhas(casa) {
        const x = casa % colunas, v = [];
        if (x < colunas - 1)
            v.push(casa + 1);
        if (casa + colunas < total)
            v.push(casa + colunas);
        if (x > 0)
            v.push(casa - 1);
        if (casa >= colunas)
            v.push(casa - colunas);
        return v;
    }
    function buscar(inicio, serve, parede) {
        veio.fill(-1);
        veio[inicio] = inicio;
        fila[0] = inicio;
        for (let i = 0, fim = 1; i < fim; i++) {
            const casa = fila[i];
            if (serve(casa))
                return casa;
            for (const v of vizinhas(casa))
                if (veio[v] < 0 && !parede?.has(v)) {
                    veio[v] = casa;
                    fila[fim++] = v;
                }
        }
        return -1;
    }
    function proxima() {
        const cabeca = corpo[0], parede = new Set(corpo.slice(0, -1)), lista = [...commits];
        const naTela = (c) => c >= primeira * colunas && c < ultima * colunas;
        const quer = lista.some(([, m]) => m.seu) ? (c) => !!commits.get(c)?.seu : lista.some(([c]) => naTela(c)) ? (c) => commits.has(c) && naTela(c) : (c) => commits.has(c);
        let casa = buscar(cabeca, quer, parede);
        if (casa >= 0) {
            while (veio[casa] !== cabeca)
                casa = veio[casa];
            return casa;
        }
        const v = vizinhas(cabeca), livres = v.filter(c => !parede.has(c)), reto = 2 * cabeca - corpo[1];
        if (livres.includes(reto) && sorte() < .8)
            return reto;
        const opcoes = livres.length ? livres : v;
        return opcoes[Math.floor(sorte() * opcoes.length)];
    }
    const minhoca = {
        corpo, antes: [...corpo], commits,
        por(casa, commit) {
            const seus = commit.seu ? [...commits].filter(([, c]) => c.seu) : [];
            if (seus.length >= VISITAS)
                commits.delete(seus[0][0]);
            const onde = buscar(casa, c => !corpo.includes(c) && !commits.get(c)?.seu);
            if (onde >= 0)
                commits.set(onde, commit);
            return onde;
        },
        olhar(de, ate) { primeira = de; ultima = ate; },
        andar() {
            minhoca.antes = [...corpo];
            const casa = proxima(), commit = commits.get(casa);
            corpo.unshift(casa);
            if (commit?.seu && corpo.length <= MAIOR)
                minhoca.antes.push(minhoca.antes[minhoca.antes.length - 1]);
            else
                corpo.pop();
            if (!commit)
                return null;
            commits.delete(casa);
            return { casa, commit };
        },
    };
    return minhoca;
}
