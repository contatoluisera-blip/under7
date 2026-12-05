# Under7

Site da Under7 Escola de Artes: Next.js 16, Tailwind 4, Framer Motion, Firebase e Netlify.

## Under Premium (5 de dezembro)

| Rota | Quem usa |
|---|---|
| `/premium` | Pais e público, pelo QR Code: selfie, nome, quem veio assistir e um recado opcional |
| `/premium/telao` | Computador ligado ao projetor |
| `/premium/equipe` | Moderação pelo celular (login do Firebase) |

**Telão**
- **Ao vivo:** QR Code, contador e mosaico, com cada foto nova entrando em destaque.
- **Final:** abertura com o globo descendo; depois a colagem de recortes com todas as fotos aprovadas ("Para…" em cada cartão e o recado quando cabe) e a faixa da dedicatória embaixo. Passando do limite de fotos por tela (padrão 40, ajustável na equipe em "Textos e ajustes do telão"), as fotos se dividem em telas iguais que se revezam a cada 12 s. Fotos aprovadas durante o final entram sozinhas.
- **Pausa:** só a marca.
- O modo é trocado pela página da equipe ou pelas teclas `1`, `2` e `3`. `F` liga a tela cheia. No final: espaço pausa a troca de telas, ← → passam de tela, `R` recomeça da abertura.

**Modo demonstração:** acrescente `?demo` a qualquer rota (ex.: `/premium/telao?demo=40`) para ver com fotos de exemplo, sem ler nem gravar no Firebase. Qualquer e-mail entra na equipe em modo demo.

### Sessões do espetáculo

Na página da equipe, em **Sessões do espetáculo**, crie uma sessão para cada apresentação (ex.: "1ª sessão · 15h").
- A **sessão ativa** recebe as selfies novas e é a única que aparece no telão (ao vivo e final). Trocar a sessão ativa reinicia o telão com as fotos dela.
- Cada foto mostra a sessão a que pertence; dá para mover uma foto para outra sessão se ela caiu na errada. Fotos sem sessão aparecem no filtro "Sem sessão".
- Renomear e remover sessões também é por lá. Remover não apaga fotos: elas ficam "Sem sessão".
- Sem nenhuma sessão criada, tudo funciona como antes (todas as fotos juntas).
- `/premium/telao?sessao=<id>` fixa um telão numa sessão, independente da ativa.
- A sessão é gravada no campo `turma` da foto, que as regras do Firestore já aceitavam: não é preciso republicar as regras.

### Música do Under7

- `/premium/musica`: tela do lançamento *Los Callejeros* (UNDER7) com QR direto para o Spotify. Tecla `F` = tela cheia.
- No telão, é o modo **Música** (botão na equipe ou tecla `5`). A tela das fotos oficiais é o modo **Fotos oficiais** (tecla `4`).
- Link, título e capa ficam em `src/lib/musica.ts` e `public/musica/`.

### Fotos oficiais

- `/premium/divulgacao`: tela para o telão (num momento à parte), com QR para a página das fotos. Tecla `F` = tela cheia.
- `/premium/fotos`: página aberta pelo QR, com um botão por sessão. Enquanto a sessão não tem link, aparece "Em breve".
- Os links (Drive, álbum…) são preenchidos em cada sessão, no painel da equipe, e podem ser colocados depois do espetáculo. O texto da tela fica em "Textos e ajustes do telão".

## Rodar

```bash
cp .env.example .env.local   # preencha com a configuração Web do Firebase
npm install
npm run dev                   # http://localhost:3020
```

## Firebase

- **Firestore:** as fotos ficam na coleção `homenagens` (cerca de 100 KB cada, reduzidas no celular) e a configuração do telão em `config/under-premium-2026`. Não usa Storage.
- **Regras:** `firestore.rules`, publicadas no console. A equipe é qualquer conta criada em Authentication → Add user; mantenha desligado "Enable create (sign-up)" em Authentication → Settings → User actions. Para incluir ou tirar alguém, basta criar ou apagar o usuário.
- **Authentication:** login por E-mail/senha, com um usuário por moderador. Adicione o domínio do Netlify em Domínios autorizados.

## Netlify

Importe o repositório. O build já vem do `netlify.toml`, com o plugin do Next.js. Em Site configuration → Environment variables, crie as seis variáveis `NEXT_PUBLIC_FIREBASE_*` do `.env.example`.
