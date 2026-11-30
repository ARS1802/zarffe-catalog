-- Associa bolsas às suas alças, permitindo compartilhar modelos entre bolsas.
USE zarffe_catalog;

CREATE TABLE IF NOT EXISTS bolsa_alca (
    bolsa_id INT NOT NULL,
    alca_id INT NOT NULL,
    -- Cada par de produto e componente pode ser associado apenas uma vez.
    PRIMARY KEY (bolsa_id, alca_id),
    -- Uma bolsa possui nenhuma ou várias alças.
    FOREIGN KEY (bolsa_id) REFERENCES bolsa (id),
    -- Uma alça pode ser usada em várias bolsas.
    FOREIGN KEY (alca_id) REFERENCES alca (id)
) ENGINE = InnoDB;
