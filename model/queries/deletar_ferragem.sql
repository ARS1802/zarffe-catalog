-- Exclui um registro de ferragem e todos os produtos que o utilizam, inclusive indiretamente.
-- Substitua NULL pelo ID desejado; NULL não exclui nenhum registro.
-- Execute na mesma conexão. Em qualquer erro, pare e execute ROLLBACK, sem chegar ao COMMIT.
USE zarffe_catalog;
SET @ferragem_id = NULL;

-- As tabelas temporárias guardam os IDs antes de remover os vínculos.
DROP TEMPORARY TABLE IF EXISTS excluir_ferragem_bolsa;
CREATE TEMPORARY TABLE excluir_ferragem_bolsa (id INT PRIMARY KEY) ENGINE = InnoDB;
DROP TEMPORARY TABLE IF EXISTS excluir_ferragem_cinto;
CREATE TEMPORARY TABLE excluir_ferragem_cinto (id INT PRIMARY KEY) ENGINE = InnoDB;
DROP TEMPORARY TABLE IF EXISTS excluir_ferragem_carteira;
CREATE TEMPORARY TABLE excluir_ferragem_carteira (id INT PRIMARY KEY) ENGINE = InnoDB;
DROP TEMPORARY TABLE IF EXISTS excluir_ferragem_mochila;
CREATE TEMPORARY TABLE excluir_ferragem_mochila (id INT PRIMARY KEY) ENGINE = InnoDB;

START TRANSACTION;

-- Bloqueia o componente enquanto os produtos relacionados são removidos.
SELECT id FROM ferragem WHERE id = @ferragem_id FOR UPDATE;
SELECT id FROM alca WHERE ferragem_id = @ferragem_id FOR UPDATE;
SELECT id FROM ziper WHERE ferragem_id = @ferragem_id FOR UPDATE;

INSERT INTO excluir_ferragem_bolsa (id)
SELECT id FROM bolsa
WHERE id IN (SELECT bolsa_id FROM bolsa_ferragem WHERE ferragem_id = @ferragem_id)
OR id IN (
    SELECT bolsa_id FROM bolsa_alca
    WHERE alca_id IN (SELECT id FROM alca WHERE ferragem_id = @ferragem_id)
)
OR id IN (
    SELECT bolsa_id FROM bolsa_ziper
    WHERE ziper_id IN (SELECT id FROM ziper WHERE ferragem_id = @ferragem_id)
)
FOR UPDATE;

INSERT INTO excluir_ferragem_cinto (id)
SELECT id FROM cinto
WHERE ferragem_id = @ferragem_id OR alca_id IN (
    SELECT id FROM alca WHERE ferragem_id = @ferragem_id
)
FOR UPDATE;

INSERT INTO excluir_ferragem_carteira (id)
SELECT id FROM carteira
WHERE id IN (
    SELECT carteira_id FROM carteira_ziper
    WHERE ziper_id IN (SELECT id FROM ziper WHERE ferragem_id = @ferragem_id)
)
FOR UPDATE;

INSERT INTO excluir_ferragem_mochila (id)
SELECT id FROM mochila
WHERE id IN (SELECT mochila_id FROM mochila_ferragem WHERE ferragem_id = @ferragem_id)
OR id IN (
    SELECT mochila_id FROM mochila_ziper
    WHERE ziper_id IN (SELECT id FROM ziper WHERE ferragem_id = @ferragem_id)
)
FOR UPDATE;

-- Remove todos os vínculos dos produtos afetados, inclusive com outros componentes.
DELETE FROM bolsa_alca
WHERE bolsa_id IN (SELECT id FROM excluir_ferragem_bolsa);

DELETE FROM bolsa_ferragem
WHERE bolsa_id IN (SELECT id FROM excluir_ferragem_bolsa);

DELETE FROM bolsa_ziper
WHERE bolsa_id IN (SELECT id FROM excluir_ferragem_bolsa);

DELETE FROM carteira_ziper
WHERE carteira_id IN (SELECT id FROM excluir_ferragem_carteira);

DELETE FROM mochila_ferragem
WHERE mochila_id IN (SELECT id FROM excluir_ferragem_mochila);

DELETE FROM mochila_ziper
WHERE mochila_id IN (SELECT id FROM excluir_ferragem_mochila);

-- Remove os produtos que utilizavam o componente.
DELETE FROM bolsa WHERE id IN (SELECT id FROM excluir_ferragem_bolsa);
DELETE FROM cinto WHERE id IN (SELECT id FROM excluir_ferragem_cinto);
DELETE FROM carteira WHERE id IN (SELECT id FROM excluir_ferragem_carteira);
DELETE FROM mochila WHERE id IN (SELECT id FROM excluir_ferragem_mochila);

-- Remove os componentes dependentes e, por último, o componente solicitado.
DELETE FROM alca WHERE ferragem_id = @ferragem_id;
DELETE FROM ziper WHERE ferragem_id = @ferragem_id;
DELETE FROM ferragem WHERE id = @ferragem_id;

COMMIT;

DROP TEMPORARY TABLE excluir_ferragem_bolsa;
DROP TEMPORARY TABLE excluir_ferragem_cinto;
DROP TEMPORARY TABLE excluir_ferragem_carteira;
DROP TEMPORARY TABLE excluir_ferragem_mochila;
