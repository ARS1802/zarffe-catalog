-- Bolsas com material obrigatório e alça, ferragem e zíper opcionais.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS bolsa (
    id INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(200) NOT NULL,
    material_id INT NOT NULL,
    alca_id INT NULL,
    ferragem_id INT NULL,
    ziper_id INT NULL,
    tamanho ENUM('PP', 'P', 'M', 'G', 'GG') NOT NULL,
    dimensoes VARCHAR(30) NULL,
    genero ENUM('feminino', 'masculino', 'unissex') NOT NULL,

    PRIMARY KEY (id),
    FOREIGN KEY (material_id) REFERENCES material (id),
    FOREIGN KEY (alca_id) REFERENCES alca (id),
    FOREIGN KEY (ferragem_id) REFERENCES ferragem (id),
    FOREIGN KEY (ziper_id) REFERENCES ziper (id)
) ENGINE = InnoDB;
