-- Alças com material obrigatório, ferragem opcional e comprimento positivo em centímetros.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS alca (
    id INT NOT NULL AUTO_INCREMENT,
    material_id INT NOT NULL,
    ferragem_id INT NULL,
    tipo VARCHAR(100) NOT NULL,
    comprimento INT NOT NULL CHECK (comprimento > 0),

    PRIMARY KEY (id),
    FOREIGN KEY (material_id) REFERENCES material (id),
    FOREIGN KEY (ferragem_id) REFERENCES ferragem (id)
) ENGINE = InnoDB;
