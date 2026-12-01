USE cloudbarber_db;

CREATE TABLE IF NOT EXISTS clientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    edad INT NOT NULL,
    telefono VARCHAR(20) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE citas
ADD COLUMN cliente_id INT NULL,
ADD CONSTRAINT fk_citas_cliente
FOREIGN KEY (cliente_id) REFERENCES clientes(id);