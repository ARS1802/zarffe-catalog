-- Exclui ziper e os produtos que o utilizam, direta ou indiretamente.
-- Substitua NULL pelo ID desejado; NULL não exclui nenhum registro.
-- Execute na mesma conexão. Em caso de erro, execute ROLLBACK em vez de COMMIT.
USE zarffe_catalog;
SET @ziper_id = NULL;

START TRANSACTION;

-- Impede novos usos destes componentes durante a exclusão.
SELECT id FROM ziper WHERE id = @ziper_id FOR UPDATE;

DELETE FROM bolsa
WHERE ziper_id = @ziper_id;

DELETE FROM carteira
WHERE ziper_id = @ziper_id;

DELETE FROM mochila
WHERE ziper_id = @ziper_id;

DELETE FROM ziper WHERE id = @ziper_id;

COMMIT;
