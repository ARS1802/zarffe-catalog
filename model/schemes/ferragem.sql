-- Ferragens reutilizáveis, com banho obrigatório e nome e metal opcionais.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS ferragem (
    id INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(255) NULL,
    metal VARCHAR(50) NULL,
    banho VARCHAR(50) NOT NULL,

    PRIMARY KEY (id)
) ENGINE = InnoDB;
