-- Associa bolsas às suas ferragens, permitindo compartilhar modelos entre bolsas.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS bolsa_ferragem (
    bolsa_id INT NOT NULL,
    ferragem_id INT NOT NULL,
    -- Cada par de produto e componente pode ser associado apenas uma vez.
    PRIMARY KEY (bolsa_id, ferragem_id),
    -- Uma bolsa possui nenhuma ou várias ferragens.
    FOREIGN KEY (bolsa_id) REFERENCES bolsa (id),
    -- Uma ferragem pode ser usada em várias bolsas.
    FOREIGN KEY (ferragem_id) REFERENCES ferragem (id)
) ENGINE = InnoDB;
