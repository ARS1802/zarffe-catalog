-- Cadastra os materiais e suas cores, reutilizáveis em produtos e alças.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS material (
    id INT AUTO_INCREMENT,
    cor VARCHAR(100) NOT NULL,
    descricao VARCHAR(255) NOT NULL,
    -- Cada material possui um identificador único.
    PRIMARY KEY (id)
) ENGINE = InnoDB;
