-- =========================================================
-- MIGRACIÓN 001 — correr UNA sola vez sobre la base existente
-- (si creás la base desde cero con schema.sql, no hace falta)
-- =========================================================
USE gestion_gastos;

-- 1) Monedas que usa la app
INSERT IGNORE INTO monedas (descripcion, abreviatura) VALUES
    ('Peso argentino', 'ARS'),
    ('Dólar estadounidense', 'USD');

-- 2) Las categorías ahora distinguen si son de GASTO o de INGRESO
ALTER TABLE categorias
    ADD COLUMN tipo ENUM('GASTO', 'INGRESO') NOT NULL DEFAULT 'GASTO' AFTER descripcion;

ALTER TABLE categorias
    ADD CONSTRAINT uk_categoria_usuario_desc_tipo UNIQUE (usuario_id, descripcion, tipo);

-- 3) Índices para que los filtros por fecha sean rápidos
ALTER TABLE gastos   ADD INDEX idx_gastos_usuario_fecha (usuario_id, fecha);
ALTER TABLE ingresos ADD INDEX idx_ingresos_usuario_fecha (usuario_id, fecha);
ALTER TABLE cuotas   ADD INDEX idx_cuotas_vencimiento (fecha_vencimiento);
