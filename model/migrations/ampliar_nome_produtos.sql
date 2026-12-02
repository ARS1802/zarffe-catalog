-- Para bancos existentes; o setup também faz essa ampliação quando MYSQL_MOCK_DATA=1.
USE zarffe_catalog;
ALTER TABLE bolsa MODIFY COLUMN nome VARCHAR(200) NOT NULL;
ALTER TABLE carteira MODIFY COLUMN nome VARCHAR(200) NOT NULL;
ALTER TABLE cinto MODIFY COLUMN nome VARCHAR(200) NOT NULL;
ALTER TABLE mochila MODIFY COLUMN nome VARCHAR(200) NOT NULL;
