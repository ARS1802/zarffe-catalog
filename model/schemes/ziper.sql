-- Cadastra modelos de zíper com ferragem obrigatória e comprimento em centímetros inteiros.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS ziper (
    id INT AUTO_INCREMENT,
    ferragem_id INT NOT NULL,
    comprimento INT NOT NULL CHECK (comprimento > 0),
    -- Cada modelo de zíper possui um identificador único.
    PRIMARY KEY (id),
    -- Um zíper possui uma ferragem, que pode ser usada em vários zíperes.
    FOREIGN KEY (ferragem_id) REFERENCES ferragem (id)
) ENGINE = InnoDB;
