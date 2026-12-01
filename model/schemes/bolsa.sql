-- Cadastra bolsas; alças, ferragens e zíperes são associados pelas tabelas intermediárias.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS bolsa (
    id INT AUTO_INCREMENT,
    nome VARCHAR(50) NOT NULL UNIQUE,
    material_id INT NOT NULL,
    tamanho ENUM('PP', 'P', 'M', 'G', 'GG') NOT NULL,
    dimensoes VARCHAR(30) NULL,
    genero ENUM('feminino', 'masculino', 'unissex') NOT NULL,
    -- Cada bolsa possui um identificador único.
    PRIMARY KEY (id),
    -- Uma bolsa é feita de um material, que pode ser usado em várias bolsas.
    FOREIGN KEY (material_id) REFERENCES material (id)
) ENGINE = InnoDB;
