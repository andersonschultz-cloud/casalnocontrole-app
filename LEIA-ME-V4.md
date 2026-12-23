# Casal no Controle V4

Atualização da V3 com a aba T501 - Reserva Motta. Para atualizar a instalação existente, use somente o SQL privado da T501 no SQL Editor do Supabase. Mantenha esse arquivo fora do repositório. Os scripts e relatórios antigos são históricos. Não reaplique o esquema, a limpeza ou as migrações anteriores.

1. Faça um backup e confira a casa em public.households. O script reconhece uma única casa com os primeiros nomes Anderson e Luciana. Para especificar o destino, preencha a variável alvo com o UUID da casa entre aspas simples.
2. Execute o SQL privado completo. Na primeira carga, confira 31 registros. O campo origem evita duplicação na reexecução.
3. Publique o conteúdo do ZIP com index.html na raiz do GitHub Pages. Mantenha o config.js em uso se houver ajustes posteriores à V3. Os dados históricos já embutidos na configuração da V3 continuam visíveis no navegador.
4. Feche e reabra o aplicativo. Confira o total e o filtro Apartamento antes de registrar novas despesas.

Em Todos, cada compra é somada uma vez. Em Casal, aparecem só os gastos compartilhados integrais. Os filtros individuais permitem incluir a metade da pessoa. O formulário sempre trabalha com o valor integral. Marcar pago propõe a data de hoje, que pode ser alterada antes de salvar. Filtros e seleção afetam apenas esta tela. Um salvamento bem-sucedido limpa a seleção e os filtros. Use Atualizar para buscar alterações de outro dispositivo. Itens arquivados podem ser restaurados no fim da lista.

Mudaram index.html e sw.js. Foram incluídos t501.css, t501.js e este guia. A obra não entra no acerto mensal nem altera o patrimônio.
