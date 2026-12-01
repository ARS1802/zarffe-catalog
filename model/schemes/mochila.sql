-- Cadastra mochilas e informa se possuem compartimento para notebook, usando 0 (não) ou 1 (sim).
-- Ferragens e zíperes ficam nas tabelas intermediárias; mochilas não cadastram alças.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS mochila (
    id INT AUTO_INCREMENT,
    nome VARCHAR(50) NOT NULL UNIQUE,
    material_id INT NOT NULL,
    tamanho ENUM('PP', 'P', 'M', 'G', 'GG') NOT NULL,
    dimensoes VARCHAR(30) NULL,
    notebookSleeve BOOLEAN NOT NULL CHECK (notebookSleeve IN (0, 1)),
    -- Cada mochila possui um identificador único.
    PRIMARY KEY (id),
    -- Uma mochila é feita de um material, que pode ser usado em várias mochilas.
    FOREIGN KEY (material_id) REFERENCES material (id)
) ENGINE = InnoDB;
