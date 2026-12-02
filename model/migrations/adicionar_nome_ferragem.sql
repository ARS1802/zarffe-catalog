-- Adiciona nome opcional às ferragens existentes sem alterar seus demais dados.
-- Execute uma única vez, somente se a tabela ainda não possuir a coluna nome.
USE zarffe_catalog;

ALTER TABLE ferragem ADD COLUMN nome VARCHAR(255) NULL AFTER id;
