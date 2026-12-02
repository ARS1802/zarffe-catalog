-- Materiais reutilizáveis, com cor e descrição obrigatórias.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS material (
    id INT NOT NULL AUTO_INCREMENT,
    cor VARCHAR(100) NOT NULL,
    descricao VARCHAR(255) NOT NULL,

    PRIMARY KEY (id)
) ENGINE = InnoDB;
