-- Cadastra bolsa com os IDs dos componentes diretamente no produto.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS bolsa (
    id INT AUTO_INCREMENT,
    nome VARCHAR(200) NOT NULL,
    material_id INT NOT NULL,
    alca_id INT NULL,
    ferragem_id INT NULL,
    ziper_id INT NULL,
    tamanho ENUM('PP', 'P', 'M', 'G', 'GG') NOT NULL,
    dimensoes VARCHAR(30) NULL,
    genero ENUM('feminino', 'masculino', 'unissex') NOT NULL,
    -- Cada bolsa possui um identificador único.
    PRIMARY KEY (id),
    -- Uma bolsa é feita de um material, que pode ser usado em várias bolsas.
    FOREIGN KEY (material_id) REFERENCES material (id),
    FOREIGN KEY (alca_id) REFERENCES alca (id),
    FOREIGN KEY (ferragem_id) REFERENCES ferragem (id),
    FOREIGN KEY (ziper_id) REFERENCES ziper (id)
) ENGINE = InnoDB;
