# Café Quente · portal de notícias

Portal jornalístico do Café Quente (São Luís, MA): site público, painel da redação e base para a automação editorial.

- **Next.js 16 + TypeScript** no site público
- **Payload CMS 3** no painel (`/admin`) e na API (`/api`), dentro do mesmo app
- **PostgreSQL** (Supabase em produção) com busca em português sem acentos
- **Python** para a coleta de fontes (`services/collector`), agendada no GitHub Actions

## Rodar localmente

```bash
cp .env.example .env          # preencha DATABASE_URL e PAYLOAD_SECRET
pnpm install
pnpm seed                     # opcional: conteúdo de demonstração e usuários de teste
pnpm dev                      # http://localhost:3000 e http://localhost:3000/admin
```

O banco precisa da extensão `unaccent` para a busca: `create extension if not exists unaccent;`
Sem ela, a busca continua funcionando, só que sem ignorar acentos.

## Usuários de demonstração

Criados pelo `pnpm seed`. A senha é a de `SEED_DEMO_PASSWORD` (padrão `CafeDemo#2026`). **Troque antes de usar com o cliente.**

| E-mail | Perfil |
| --- | --- |
| admin@cafequente.demo | Administrador |
| editor@cafequente.demo | Editor-chefe |
| jornalista@cafequente.demo | Jornalista |
| social@cafequente.demo | Social media |
| colaborador@cafequente.demo | Colaborador |

## Perfis e fluxo editorial

| Ação | Admin | Editor-chefe | Jornalista | Social media | Colaborador |
| --- | --- | --- | --- | --- | --- |
| Criar e salvar rascunho | sim | sim | sim | não | sim |
| Editar matéria de outra pessoa | sim | sim | não | não | não |
| Publicar ou agendar | sim | sim | só se o admin liberar e a matéria não for sensível nem da IA | não | não |
| Excluir matéria | sim | sim | não | não | não |
| Fila da automação | sim | sim | leitura | não | não |
| Posts para redes | sim | sim | leitura | sim | não |
| Anúncios, usuários, configurações | sim | não | não | não | não |

- Cada matéria tem etapa editorial (rascunho, em revisão, aprovada, devolvida). Toda mudança de etapa e toda publicação ficam em **Histórico de aprovações**.
- **Conteúdo sensível** (polícia, acusações, investigações, informação não confirmada) só é publicado por editor-chefe ou administrador. Matérias com origem **Automação (IA)** seguem a mesma regra.
- Versões: o Payload guarda até 50 versões por matéria, com comparação e restauração.
- Agendamento: escolha a data em "Agendar publicação" no painel. Na Vercel, a rota `/api/payload-jobs/run` é chamada pelo cron (`vercel.json`); no plano Hobby o cron roda uma vez por dia, no Pro pode rodar a cada minuto.
- Pré-visualização de rascunhos: botão "Pré-visualizar" no painel (só para quem está logado).

## Capa e editorias

- A capa se monta sozinha: a matéria marcada como **Manchete** vira a principal, as marcadas como **Destaque** ficam ao lado. Para fixar manualmente, use **Capa (home)** no painel.
- Editorias com "Bloco próprio na home" ganham um bloco na capa.
- Matérias sem foto recebem uma **capa ilustrada automática** na cor da editoria.

## Publicidade

Coleção **Anúncios**: banner direto (imagem + link, com contagem de cliques em `/anuncio/:id`) ou bloco do Google AdSense. Posições: topo, home entre blocos, lateral, dentro da matéria, rodapé. O ID do AdSense (`ca-pub-...`) fica em **Configurações do portal**. Sem anúncio ativo, o espaço mostra "Anuncie no Café Quente".

## SEO

Metadados por matéria, Open Graph e cartão do X, dados estruturados `NewsArticle`, `sitemap.xml`, `robots.txt`, RSS em `/feed.xml`, URLs `/editoria/titulo-da-materia` e imagem de compartilhamento gerada em `/og` para matérias sem foto.

## Deploy (Vercel + Supabase)

1. Vercel: **Add New → Project**, importe este repositório (framework Next.js é detectado sozinho).
2. Antes do primeiro deploy, em **Environment Variables**, defina `PAYLOAD_SECRET` e `CRON_SECRET` (textos aleatórios longos) e `NEXT_PUBLIC_SITE_URL` (ex.: `https://cafe-quente-portal.vercel.app`).
3. Banco: na aba **Storage** do projeto, conecte o **Supabase** (cria o banco e a variável `POSTGRES_URL`). Também funciona com `DATABASE_URL` manual (connection string do Transaction pooler).
4. Faça **Redeploy**. O script `vercel-build` roda `payload migrate` (cria as tabelas e a extensão `unaccent`), carrega a demonstração se o banco estiver vazio (`seed:auto`) e compila o site.
5. Imagens: crie um **Blob store** na Vercel (variável `BLOB_READ_WRITE_TOKEN`) ou use o Supabase Storage pela API S3 (`S3_*`).
6. Mudanças no schema: gere migrações com `pnpm payload migrate:create`; o próximo deploy aplica.

## Automação (Fase 4)

`services/collector/collector.py` lê as fontes ativas do painel (RSS), descarta duplicatas por URL e hash do título e grava na fila **Notícias recebidas** como "novo". Nada é publicado pela automação.

Para ativar:
1. No painel, crie um usuário "Automação" com perfil Editor-chefe e gere a **chave de API** dele.
2. No GitHub, em Settings > Secrets, crie `CMS_URL` e `CMS_API_KEY`; em Variables, crie `COLETA_ATIVA=true`.
3. Ative as fontes desejadas em **Fontes monitoradas**, conferindo os termos de uso de cada uma.

A análise por IA (editoria, município, pessoas e instituições, relevância, resumo, títulos sugeridos e pontos a confirmar) já tem os campos prontos na fila e será ligada quando o provedor (Claude, OpenAI ou Gemini) e a chave forem definidos.

## Distribuição (Fase 5)

A coleção **Distribuição social** guarda os textos por plataforma, com situação e agendamento. As integrações oficiais serão ligadas com as credenciais do cliente:
- **Telegram**: Bot API (gratuita).
- **Facebook e Instagram**: Graph API da Meta, com conta profissional e app aprovado.
- **WhatsApp**: Cloud API, só para listas de contatos com consentimento e modelos aprovados, cobrada por mensagem. Não publica em grupos nem em Canais.

## Licenças

Payload, Next.js, React, Tailwind CSS, lucide-react e os plugins usados têm licença MIT. Fontes do Google Fonts (Fraunces, Source Serif 4, Archivo) têm licença OFL. As referências citadas no planejamento (Astro Cactus, OpenNewsGrid, RSSbrew, Signal, Cruxwire) serviram de inspiração; nenhum código foi copiado delas.
