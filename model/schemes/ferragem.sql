-- Cadastra as ferragens e seus banhos; informar o metal é opcional.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS ferragem (
    id INT AUTO_INCREMENT,
    metal VARCHAR(50) NULL,
    banho VARCHAR(50) NOT NULL,
    -- Cada ferragem possui um identificador único.
    PRIMARY KEY (id)
) ENGINE = InnoDB;
