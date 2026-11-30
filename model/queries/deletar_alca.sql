-- Exclui um registro de alca e todos os produtos que o utilizam, inclusive indiretamente.
-- Substitua NULL pelo ID desejado; NULL não exclui nenhum registro.
-- Execute na mesma conexão. Em qualquer erro, pare e execute ROLLBACK, sem chegar ao COMMIT.
USE zarffe_catalog;
SET @alca_id = NULL;

-- As tabelas temporárias guardam os IDs antes de remover os vínculos.
DROP TEMPORARY TABLE IF EXISTS excluir_alca_bolsa;
CREATE TEMPORARY TABLE excluir_alca_bolsa (id INT PRIMARY KEY) ENGINE = InnoDB;
DROP TEMPORARY TABLE IF EXISTS excluir_alca_cinto;
CREATE TEMPORARY TABLE excluir_alca_cinto (id INT PRIMARY KEY) ENGINE = InnoDB;

START TRANSACTION;

-- Bloqueia o componente enquanto os produtos relacionados são removidos.
SELECT id FROM alca WHERE id = @alca_id FOR UPDATE;

INSERT INTO excluir_alca_bolsa (id)
SELECT id FROM bolsa
WHERE id IN (SELECT bolsa_id FROM bolsa_alca WHERE alca_id = @alca_id)
FOR UPDATE;

INSERT INTO excluir_alca_cinto (id)
SELECT id FROM cinto
WHERE alca_id = @alca_id
FOR UPDATE;

-- Remove todos os vínculos dos produtos afetados, inclusive com outros componentes.
DELETE FROM bolsa_alca
WHERE bolsa_id IN (SELECT id FROM excluir_alca_bolsa);

DELETE FROM bolsa_ferragem
WHERE bolsa_id IN (SELECT id FROM excluir_alca_bolsa);

DELETE FROM bolsa_ziper
WHERE bolsa_id IN (SELECT id FROM excluir_alca_bolsa);

-- Remove os produtos que utilizavam o componente.
DELETE FROM bolsa WHERE id IN (SELECT id FROM excluir_alca_bolsa);
DELETE FROM cinto WHERE id IN (SELECT id FROM excluir_alca_cinto);

-- Remove os componentes dependentes e, por último, o componente solicitado.
DELETE FROM alca WHERE id = @alca_id;

COMMIT;

DROP TEMPORARY TABLE excluir_alca_bolsa;
DROP TEMPORARY TABLE excluir_alca_cinto;
