-- Exclui ferragem e os produtos que o utilizam, direta ou indiretamente.
-- Substitua NULL pelo ID desejado; NULL não exclui nenhum registro.
-- Execute na mesma conexão. Em caso de erro, execute ROLLBACK em vez de COMMIT.
USE zarffe_catalog;
SET @ferragem_id = NULL;

START TRANSACTION;

-- Impede novos usos destes componentes durante a exclusão.
SELECT id FROM ferragem WHERE id = @ferragem_id FOR UPDATE;
SELECT id FROM alca WHERE ferragem_id = @ferragem_id FOR UPDATE;
SELECT id FROM ziper WHERE ferragem_id = @ferragem_id FOR UPDATE;

DELETE FROM bolsa
WHERE ferragem_id = @ferragem_id OR alca_id IN (SELECT id FROM alca WHERE ferragem_id = @ferragem_id) OR ziper_id IN (SELECT id FROM ziper WHERE ferragem_id = @ferragem_id);

DELETE FROM carteira
WHERE ziper_id IN (SELECT id FROM ziper WHERE ferragem_id = @ferragem_id);

DELETE FROM cinto
WHERE ferragem_id = @ferragem_id OR alca_id IN (SELECT id FROM alca WHERE ferragem_id = @ferragem_id);

DELETE FROM mochila
WHERE ferragem_id = @ferragem_id OR ziper_id IN (SELECT id FROM ziper WHERE ferragem_id = @ferragem_id);

DELETE FROM alca WHERE ferragem_id = @ferragem_id;
DELETE FROM ziper WHERE ferragem_id = @ferragem_id;
DELETE FROM ferragem WHERE id = @ferragem_id;

COMMIT;
