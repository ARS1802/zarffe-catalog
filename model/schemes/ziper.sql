-- Zíperes com ferragem obrigatória e comprimento positivo em centímetros.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS ziper (
    id INT NOT NULL AUTO_INCREMENT,
    ferragem_id INT NOT NULL,
    comprimento INT NOT NULL CHECK (comprimento > 0),

    PRIMARY KEY (id),
    FOREIGN KEY (ferragem_id) REFERENCES ferragem (id)
) ENGINE = InnoDB;
