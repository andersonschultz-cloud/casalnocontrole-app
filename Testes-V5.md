# Validação da V5

O navegador Chromium foi automatizado com Playwright em 320, 390, 430 e 1440 pixels de largura. As chamadas do cliente Supabase foram simuladas para manter o banco real intacto. Os testes SQL usaram PostgreSQL local via PGlite com autenticação simulada e duas casas fictícias.

- Entrada e saída simuladas, navegação, três temas, abertura de Crônicas, edição e salvamento de lançamentos, ações de criação, edição e exclusão de bens e instalação do cache da PWA.
- T501 com totais, filtros, rateio, seleção, criação, edição, arquivamento, restauração e baixa de pagamento.
- Dois perfis pessoais, foto de teste, senha inválida, bloqueio ao navegar, criação, edição, exclusão, histórico, conflito de versão e reabertura dos dados cifrados. Nenhum estouro de largura detectado na área pessoal, T501 ou menu nas quatro larguras.
- Exemplo verificado com R$ 1.200,53 particulares e R$ 2.920,00 conjuntos. Resultado de R$ 2.660,53, sem somar o acerto de R$ 1.685,00.
- Janela de impressão substituída por captura automática. Quatro PDFs gerados pelo Chromium e conferidos por extração de texto, incluindo a separação de itens particulares e conjuntos.
- Migração SQL executada duas vezes. Verificados leitura e atualização próprias, bloqueio de outra casa, acesso anônimo, vínculo indevido, exclusão direta e duplicidade. Testadas também as funções antigas de mês vazio, clonagem e rejeição de clonagem repetida.

Não foram usados dados de produção para gravar testes, login real no Supabase, Safari físico, instalação no iPhone ou impressora física. O teste automatizado não cobre todas as combinações possíveis de ações. Confira a sincronização e impressão no dispositivo após a publicação.
