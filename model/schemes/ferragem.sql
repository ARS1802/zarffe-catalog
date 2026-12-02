-- Cadastra as ferragens e seus banhos; nome e metal são opcionais.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS ferragem (
    id INT AUTO_INCREMENT,
    nome VARCHAR(255) NULL,
    metal VARCHAR(50) NULL,
    banho VARCHAR(50) NOT NULL,
    -- Cada ferragem possui um identificador único.
    PRIMARY KEY (id)
) ENGINE = InnoDB;
