-- Cadastra alças com material obrigatório, ferragem opcional e comprimento em centímetros inteiros.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS alca (
    id INT AUTO_INCREMENT,
    material_id INT NOT NULL,
    ferragem_id INT NULL,
    tipo VARCHAR(100) NOT NULL,
    comprimento INT NOT NULL CHECK (comprimento > 0),
    -- Cada alça possui um identificador único.
    PRIMARY KEY (id),
    -- Uma alça é feita de um material, que pode ser usado em várias alças.
    FOREIGN KEY (material_id) REFERENCES material (id),
    -- Uma alça possui nenhuma ou uma ferragem, que pode ser usada em várias alças.
    FOREIGN KEY (ferragem_id) REFERENCES ferragem (id)
) ENGINE = InnoDB;
