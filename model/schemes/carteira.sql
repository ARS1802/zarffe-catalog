-- Cadastra carteira com os IDs dos componentes diretamente no produto.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS carteira (
    id INT AUTO_INCREMENT,
    nome VARCHAR(200) NOT NULL,
    material_id INT NOT NULL,
    ziper_id INT NULL,
    dimensoes VARCHAR(30) NULL,
    genero ENUM('feminino', 'masculino', 'unissex') NULL,
    -- Cada carteira possui um identificador único.
    PRIMARY KEY (id),
    -- Uma carteira é feita de um material, que pode ser usado em várias carteiras.
    FOREIGN KEY (material_id) REFERENCES material (id),
    FOREIGN KEY (ziper_id) REFERENCES ziper (id)
) ENGINE = InnoDB;
