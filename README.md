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

## Estúdio Under7: pré-agendamento

Site separado para quem quer alugar o estúdio por hora (ensaio fotográfico, vídeo/conteúdo para redes, portfólio de aluno). É um **pedido de horário**, não uma reserva: a equipe confirma pelo WhatsApp.

| Rota | Quem usa |
|---|---|
| `/estudio` | Público: escolhe o tipo de sessão, a duração, o dia e o horário numa agenda, o número de pessoas, vê a estimativa e deixa nome, WhatsApp, e-mail (opcional), se é aluno(a) e uma observação |
| `/estudio/equipe` | Equipe (mesmo login do Firebase): pedidos do mais novo para o mais antigo, filtro por status, **Chamar no WhatsApp** com mensagem pronta (marca o pedido como "Em conversa"), **Confirmar** (ocupa o horário na agenda pública), Perdido, apagar dados, ajustes de preço/horários/mensagem, bloqueio manual de horários e limpeza LGPD |
| `/privacidade` | Política de Privacidade (LGPD) |

**Modo demonstração:** `/estudio?demo` e `/estudio/equipe?demo` funcionam com dados de exemplo só na memória (preço de exemplo R$ 150/h; qualquer e-mail entra na equipe).

**Firestore**
- `agendamentos/{id}`: um documento por pedido, com `finalidade`, `data` (AAAA-MM-DD), `inicio` e `duracao` (horas cheias), `pessoas`, `estimativa`, `nome`, `whatsapp` (só dígitos, DDD + número), `email?`, `aluno`, `observacao?`, `consentimento` (sempre `true`), `marketing`, `politicaVersao`, `consentimentoEm`, `status` (`novo` | `contatado` | `confirmado` | `perdido`) e `criadoEm`. O público só cria; só a equipe lê, muda e apaga.
- `estudio-ocupado/{id}`: só `data`, `inicio` e `fim`, sem nenhum dado pessoal. Leitura pública, para a agenda acinzentar o que já está reservado. A equipe grava ao confirmar um pedido (o id é o mesmo do pedido) ou num bloqueio manual (`bloq-…`).
- `config/estudio`: `precoHora` (0 mostra "sob consulta"), `funcionamento` (`dom`…`sab`, cada um com `aberto`, `abre`, `fecha` em horas cheias), `duracaoMin`, `duracaoMax`, `antecedenciaHoras`, `diasAFrente`, `maxPessoas` e `textoWhatsApp` (aceita `{nome} {finalidade} {data} {horario} {duracao} {pessoas} {valor}`). É criado ao salvar o painel "Preço, horários e mensagem" na página da equipe; sem ele valem os padrões de `src/lib/estudio-base.ts`. Horários sempre no fuso de Brasília.

**Antes de divulgar**
1. **Publique as regras novas:** copie o `firestore.rules` inteiro no console do Firebase (Firestore → Regras) e publique. O bloco do estúdio foi acrescentado no fim; as regras do mural continuam iguais. Confira que os e-mails reais da equipe estão em `equipe()` no console (no repositório fica só o exemplo).
2. **Preencha a política:** em `src/app/privacidade/page.tsx`, troque os trechos em amarelo (razão social, CNPJ, endereço e contato do encarregado/DPO). Se mudar o texto depois, atualize `POLITICA_VERSAO` e `POLITICA_DATA` em `src/lib/estudio-base.ts`.
3. **Defina o preço e os horários** em `/estudio/equipe` → "Preço, horários e mensagem".

**LGPD, resumo do que o site faz:** coleta só os campos acima; caixa de consentimento obrigatória e desmarcada, com finalidade e link para a política; caixa separada e opcional para promoções; versão da política e horário do aceite gravados pelo servidor em cada pedido; aviso curto ao lado do formulário; sem cookies de rastreamento, sem analytics e sem dados na URL; agenda pública sem dados pessoais; botão para apagar os dados de uma pessoa e limpeza dos pedidos não convertidos com mais de 6 meses.

## Rodar

```bash
cp .env.example .env.local   # preencha com a configuração Web do Firebase
npm install
npm run dev                   # http://localhost:3020
```

## Firebase

- **Firestore:** as fotos ficam na coleção `homenagens` (cerca de 100 KB cada, reduzidas no celular) e a configuração do telão em `config/under-premium-2026`. Não usa Storage.
- **Regras:** `firestore.rules`. Troque o e-mail da lista `equipe()` pelos e-mails dos moderadores e publique no console.
- **Authentication:** login por E-mail/senha, com um usuário por moderador. Adicione o domínio do Netlify em Domínios autorizados.

## Netlify

Importe o repositório. O build já vem do `netlify.toml`, com o plugin do Next.js. Em Site configuration → Environment variables, crie as seis variáveis `NEXT_PUBLIC_FIREBASE_*` do `.env.example`.
