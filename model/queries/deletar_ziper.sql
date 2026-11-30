-- Exclui um registro de ziper e todos os produtos que o utilizam, inclusive indiretamente.
-- Substitua NULL pelo ID desejado; NULL não exclui nenhum registro.
-- Execute na mesma conexão. Em qualquer erro, pare e execute ROLLBACK, sem chegar ao COMMIT.
USE zarffe_catalog;
SET @ziper_id = NULL;

-- As tabelas temporárias guardam os IDs antes de remover os vínculos.
DROP TEMPORARY TABLE IF EXISTS excluir_ziper_bolsa;
CREATE TEMPORARY TABLE excluir_ziper_bolsa (id INT PRIMARY KEY) ENGINE = InnoDB;
DROP TEMPORARY TABLE IF EXISTS excluir_ziper_carteira;
CREATE TEMPORARY TABLE excluir_ziper_carteira (id INT PRIMARY KEY) ENGINE = InnoDB;
DROP TEMPORARY TABLE IF EXISTS excluir_ziper_mochila;
CREATE TEMPORARY TABLE excluir_ziper_mochila (id INT PRIMARY KEY) ENGINE = InnoDB;

START TRANSACTION;

-- Bloqueia o componente enquanto os produtos relacionados são removidos.
SELECT id FROM ziper WHERE id = @ziper_id FOR UPDATE;

INSERT INTO excluir_ziper_bolsa (id)
SELECT id FROM bolsa
WHERE id IN (SELECT bolsa_id FROM bolsa_ziper WHERE ziper_id = @ziper_id)
FOR UPDATE;

INSERT INTO excluir_ziper_carteira (id)
SELECT id FROM carteira
WHERE id IN (SELECT carteira_id FROM carteira_ziper WHERE ziper_id = @ziper_id)
FOR UPDATE;

INSERT INTO excluir_ziper_mochila (id)
SELECT id FROM mochila
WHERE id IN (SELECT mochila_id FROM mochila_ziper WHERE ziper_id = @ziper_id)
FOR UPDATE;

-- Remove todos os vínculos dos produtos afetados, inclusive com outros componentes.
DELETE FROM bolsa_alca
WHERE bolsa_id IN (SELECT id FROM excluir_ziper_bolsa);

DELETE FROM bolsa_ferragem
WHERE bolsa_id IN (SELECT id FROM excluir_ziper_bolsa);

DELETE FROM bolsa_ziper
WHERE bolsa_id IN (SELECT id FROM excluir_ziper_bolsa);

DELETE FROM carteira_ziper
WHERE carteira_id IN (SELECT id FROM excluir_ziper_carteira);

DELETE FROM mochila_ferragem
WHERE mochila_id IN (SELECT id FROM excluir_ziper_mochila);

DELETE FROM mochila_ziper
WHERE mochila_id IN (SELECT id FROM excluir_ziper_mochila);

-- Remove os produtos que utilizavam o componente.
DELETE FROM bolsa WHERE id IN (SELECT id FROM excluir_ziper_bolsa);
DELETE FROM carteira WHERE id IN (SELECT id FROM excluir_ziper_carteira);
DELETE FROM mochila WHERE id IN (SELECT id FROM excluir_ziper_mochila);

-- Remove os componentes dependentes e, por último, o componente solicitado.
DELETE FROM ziper WHERE id = @ziper_id;

COMMIT;

DROP TEMPORARY TABLE excluir_ziper_bolsa;
DROP TEMPORARY TABLE excluir_ziper_carteira;
DROP TEMPORARY TABLE excluir_ziper_mochila;
