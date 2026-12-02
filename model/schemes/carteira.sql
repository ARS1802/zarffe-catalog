-- Carteiras com material obrigatório e zíper opcional.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS carteira (
    id INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(200) NOT NULL,
    material_id INT NOT NULL,
    ziper_id INT NULL,
    dimensoes VARCHAR(30) NULL,
    genero ENUM('feminino', 'masculino', 'unissex') NULL,

    PRIMARY KEY (id),
    FOREIGN KEY (material_id) REFERENCES material (id),
    FOREIGN KEY (ziper_id) REFERENCES ziper (id)
) ENGINE = InnoDB;
