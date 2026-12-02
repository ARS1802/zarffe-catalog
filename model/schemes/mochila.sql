-- Cadastra mochila com os IDs dos componentes diretamente no produto.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS mochila (
    id INT AUTO_INCREMENT,
    nome VARCHAR(200) NOT NULL,
    material_id INT NOT NULL,
    ferragem_id INT NULL,
    ziper_id INT NOT NULL,
    tamanho ENUM('PP', 'P', 'M', 'G', 'GG') NOT NULL,
    dimensoes VARCHAR(30) NULL,
    notebookSleeve BOOLEAN NOT NULL CHECK (notebookSleeve IN (0, 1)),
    -- Cada mochila possui um identificador único.
    PRIMARY KEY (id),
    -- Uma mochila é feita de um material, que pode ser usado em várias mochilas.
    FOREIGN KEY (material_id) REFERENCES material (id),
    FOREIGN KEY (ferragem_id) REFERENCES ferragem (id),
    FOREIGN KEY (ziper_id) REFERENCES ziper (id)
) ENGINE = InnoDB;
