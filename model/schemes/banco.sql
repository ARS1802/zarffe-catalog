-- Cria a estrutura inicial do catálogo sem apagar um banco já existente.
-- Execute primeiro este arquivo e depois componentes e produtos na ordem do setup.
CREATE DATABASE IF NOT EXISTS zarffe_catalog
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;
