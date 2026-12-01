-- Cadastra cintos com um material, uma alça e uma ferragem obrigatórios.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS cinto (
    id INT AUTO_INCREMENT,
    nome VARCHAR(50) NOT NULL UNIQUE,
    material_id INT NOT NULL,
    alca_id INT NOT NULL,
    ferragem_id INT NOT NULL,
    tamanho ENUM('PP', 'P', 'M', 'G', 'GG') NOT NULL,
    dimensoes VARCHAR(30) NULL,
    genero ENUM('feminino', 'masculino', 'unissex') NOT NULL,
    -- Cada cinto possui um identificador único.
    PRIMARY KEY (id),
    -- Um cinto é feito de um material, que pode ser usado em vários cintos.
    FOREIGN KEY (material_id) REFERENCES material (id),
    -- Um cinto possui uma alça obrigatória, que pode ser usada em vários cintos.
    FOREIGN KEY (alca_id) REFERENCES alca (id),
    -- Um cinto possui uma ferragem obrigatória, que pode ser usada em vários cintos.
    FOREIGN KEY (ferragem_id) REFERENCES ferragem (id)
) ENGINE = InnoDB;
