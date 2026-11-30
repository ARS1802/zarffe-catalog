-- Associa mochilas aos seus zíperes, permitindo compartilhar modelos entre mochilas.
-- A aplicação deve garantir pelo menos um vínculo por mochila; as chaves abaixo não exigem esse mínimo.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS mochila_ziper (
    mochila_id INT NOT NULL,
    ziper_id INT NOT NULL,
    -- Cada par de produto e componente pode ser associado apenas uma vez.
    PRIMARY KEY (mochila_id, ziper_id),
    -- Uma mochila possui um ou vários zíperes, registrados nesta tabela.
    FOREIGN KEY (mochila_id) REFERENCES mochila (id),
    -- Um modelo de zíper pode ser usado em várias mochilas.
    FOREIGN KEY (ziper_id) REFERENCES ziper (id)
) ENGINE = InnoDB;
