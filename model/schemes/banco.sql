-- Cria o banco do catálogo Zarffe com suporte a textos em português.
-- Siga a ordem de execução em docs/banco-de-dados.md; estes arquivos não alteram tabelas existentes.
CREATE DATABASE IF NOT EXISTS zarffe_catalog
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;
