-- Exclui material e os produtos que o utilizam, direta ou indiretamente.
-- Substitua NULL pelo ID desejado; NULL não exclui nenhum registro.
-- Execute na mesma conexão. Em caso de erro, execute ROLLBACK em vez de COMMIT.
USE zarffe_catalog;
SET @material_id = NULL;

START TRANSACTION;

-- Impede novos usos destes componentes durante a exclusão.
SELECT id FROM material WHERE id = @material_id FOR UPDATE;
SELECT id FROM alca WHERE material_id = @material_id FOR UPDATE;

DELETE FROM bolsa
WHERE material_id = @material_id OR alca_id IN (SELECT id FROM alca WHERE material_id = @material_id);

DELETE FROM carteira
WHERE material_id = @material_id;

DELETE FROM cinto
WHERE material_id = @material_id OR alca_id IN (SELECT id FROM alca WHERE material_id = @material_id);

DELETE FROM mochila
WHERE material_id = @material_id;

DELETE FROM alca WHERE material_id = @material_id;
DELETE FROM material WHERE id = @material_id;

COMMIT;
