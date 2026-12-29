# Casal no Controle V5

Atualização para quem já usa a V4 com a T501 instalada. Os arquivos são estáticos e não precisam de compilação.

## Atualização

1. Guarde uma cópia do site e do banco. Confira se o histórico das Crônicas já consta no Supabase. Se tiver apenas o histórico embutido na V4, preserve essa cópia e confira as diferenças antes de publicar. Não reimporte lançamentos já existentes.
2. Execute somente o arquivo separado V5-Pessoal.sql no SQL Editor do mesmo projeto. A consulta final deve retornar rls_ativa igual a true. O script cria public.pessoal_v5 e suas permissões. Pode ser reaplicado. Não execute os SQL antigos.
3. Extraia o ZIP e envie os arquivos para a pasta publicada pelo Pages, com index.html na raiz dessa pasta. Mantenha o CNAME e configurações próprias do repositório, se existirem. Não publique backups, SQL de carga nem PDFs privados. A URL e chave pública correspondem à configuração da V4 recebida.
4. Depois da publicação, feche e reabra o site ou PWA. Se necessário, recarregue uma segunda vez para ativar o novo cache. Confira Crônicas e T501 antes de cadastrar despesas.
5. Em Pessoal, configurem os dois perfis juntos no primeiro acesso. Cada um cria a própria senha, guarda em local seguro e toca em Alterar foto. Faça um lançamento pequeno, bloqueie e entre novamente para conferir a sincronização. Depois exclua o teste.

## Como conferir o total

Os valores salvos do apartamento, Schultz Bank e Sicredi Black são somados como nas Crônicas. Quando não há lançamentos detalhados, usa-se o total histórico consolidado do mês, se houver. A divisão é feita em centavos. O centavo ímpar fica com o titular. Somam-se à metade apenas os gastos particulares da pessoa. O acerto entre vocês e a T501 permanecem separados. Salve alterações conjuntas antes de entrar em Pessoal. Use Atualizar valores se outra pessoa alterar o conjunto.

Se sua fatura inclui compras da casa já registradas, lance apenas o valor particular restante. Evite repetir a fatura e as compras que a compõem. O histórico permite escolher o mês para consultar, editar e imprimir. Os totais conjuntos são recalculados quando os dados da casa mudam.

## Impressão e PDF

- Em Gastos, Imprimir mês usa os valores atuais da tela, inclusive edições sem salvar.
- Em Pessoal, Particular inclui seus itens e o resumo da sua metade. Particular + conjunto também mostra o detalhamento da casa. Nenhum deles abre o histórico da outra pessoa.
- Na T501, escolha Apartamento para excluir a residência temporária. Confira filtros, rateio e marcações antes de imprimir a seleção. Para ver o custo integral do apartamento, use Todos e marque todos os itens desse destino.
- A impressora abre a janela nativa. Escolha uma impressora ou Salvar como PDF. No iPhone, abra a prévia de impressão, amplie com dois dedos e use Compartilhar e Salvar em Arquivos. Os arquivos exportados são legíveis sem senha.

## Privacidade

As fotos são visíveis aos dois usuários da casa. O histórico individual é cifrado por perfil com AES-GCM e chave derivada da senha por PBKDF2-SHA256 com 600 mil iterações. A chave fica em memória. Sem a senha não há recuperação pelo aplicativo. Use uma frase longa e exclusiva e evite salvar senhas em dispositivo compartilhado. O perfil bloqueia ao trocar de aba do app, sair, após cinco minutos de inatividade ou ao retornar de mais de um minuto em segundo plano. Toque em Bloquear antes de entregar o celular.

O login compartilhado permite que qualquer pessoa com a conta inicialize um perfil ainda vazio e acesse as fotos e os blocos cifrados da casa. A proteção de leitura não impede adulteração ou perda de dados por quem controla a conta ou o código do site. Mantenha backups. Em conflito entre dispositivos, reabra o perfil antes de tentar novamente. O histórico inteiro do perfil é cifrado a cada gravação, com limite de 16 milhões de caracteres no bloco codificado.

## Arquivos comparados à V4

- Alterados — index.html, t501.js, sw.js, config.js e README.md. A configuração mantém URL e chave e remove a cópia pública de dados históricos e a interface de importação inicial. Isso não apaga o histórico de commits do Git.
- Novos — pessoal.js, pessoal.css, Prompt-V5.md e Testes-V5.md. V5-Pessoal.sql é entregue separado.
- Preservados — visual.css, t501.css, manifest.json, icon.svg, icon-192.png, icon-512.png e logoburn.png.
- O pacote de publicação omite documentos antigos ALTERACOES-V2.md, LEIA-ME-V4.md, RELATORIO-TESTES.md e os SQL legados de supabase/. Não é necessário removê-los para o app funcionar.
