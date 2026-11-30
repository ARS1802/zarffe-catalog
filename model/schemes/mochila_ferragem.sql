-- Associa mochilas às suas ferragens, permitindo compartilhar modelos entre mochilas.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS mochila_ferragem (
    mochila_id INT NOT NULL,
    ferragem_id INT NOT NULL,
    -- Cada par de produto e componente pode ser associado apenas uma vez.
    PRIMARY KEY (mochila_id, ferragem_id),
    -- Uma mochila possui nenhuma ou várias ferragens.
    FOREIGN KEY (mochila_id) REFERENCES mochila (id),
    -- Uma ferragem pode ser usada em várias mochilas.
    FOREIGN KEY (ferragem_id) REFERENCES ferragem (id)
) ENGINE = InnoDB;
