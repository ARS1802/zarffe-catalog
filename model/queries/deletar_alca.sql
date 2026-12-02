-- Exclui alca e os produtos que o utilizam, direta ou indiretamente.
-- Substitua NULL pelo ID desejado; NULL não exclui nenhum registro.
-- Execute na mesma conexão. Em caso de erro, execute ROLLBACK em vez de COMMIT.
USE zarffe_catalog;
SET @alca_id = NULL;

START TRANSACTION;

-- Impede novos usos destes componentes durante a exclusão.
SELECT id FROM alca WHERE id = @alca_id FOR UPDATE;

DELETE FROM bolsa
WHERE alca_id = @alca_id;

DELETE FROM cinto
WHERE alca_id = @alca_id;

DELETE FROM alca WHERE id = @alca_id;

COMMIT;
