-- Cintos com material, alça e ferragem obrigatórios.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS cinto (
    id INT NOT NULL AUTO_INCREMENT,
    nome VARCHAR(200) NOT NULL,
    material_id INT NOT NULL,
    alca_id INT NOT NULL,
    ferragem_id INT NOT NULL,
    tamanho ENUM('PP', 'P', 'M', 'G', 'GG') NOT NULL,
    dimensoes VARCHAR(30) NULL,
    genero ENUM('feminino', 'masculino', 'unissex') NOT NULL,

    PRIMARY KEY (id),
    FOREIGN KEY (material_id) REFERENCES material (id),
    FOREIGN KEY (alca_id) REFERENCES alca (id),
    FOREIGN KEY (ferragem_id) REFERENCES ferragem (id)
) ENGINE = InnoDB;
