-- Associa carteiras aos seus zíperes; uma carteira sem zíper não precisa de registros nesta tabela.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS carteira_ziper (
    carteira_id INT NOT NULL,
    ziper_id INT NOT NULL,
    -- Cada par de produto e componente pode ser associado apenas uma vez.
    PRIMARY KEY (carteira_id, ziper_id),
    -- Uma carteira possui nenhum ou vários zíperes.
    FOREIGN KEY (carteira_id) REFERENCES carteira (id),
    -- Um modelo de zíper pode ser usado em várias carteiras.
    FOREIGN KEY (ziper_id) REFERENCES ziper (id)
) ENGINE = InnoDB;
