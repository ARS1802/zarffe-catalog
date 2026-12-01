-- Cadastra carteiras; seus zíperes são associados pela tabela carteira_ziper.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS carteira (
    id INT AUTO_INCREMENT,
    nome VARCHAR(50) NOT NULL UNIQUE,
    material_id INT NOT NULL,
    dimensoes VARCHAR(30) NULL,
    genero ENUM('feminino', 'masculino', 'unissex') NULL,
    -- Cada carteira possui um identificador único.
    PRIMARY KEY (id),
    -- Uma carteira é feita de um material, que pode ser usado em várias carteiras.
    FOREIGN KEY (material_id) REFERENCES material (id)
) ENGINE = InnoDB;
