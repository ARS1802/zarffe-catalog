-- Associa bolsas aos seus zíperes; uma bolsa sem zíper não precisa de registros nesta tabela.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS bolsa_ziper (
    bolsa_id INT NOT NULL,
    ziper_id INT NOT NULL,
    -- Cada par de produto e componente pode ser associado apenas uma vez.
    PRIMARY KEY (bolsa_id, ziper_id),
    -- Uma bolsa possui nenhum ou vários zíperes.
    FOREIGN KEY (bolsa_id) REFERENCES bolsa (id),
    -- Um modelo de zíper pode ser usado em várias bolsas.
    FOREIGN KEY (ziper_id) REFERENCES ziper (id)
) ENGINE = InnoDB;
