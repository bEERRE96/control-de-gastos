-- =========================================================
-- SCHEMA COMPLETO (versión corregida)
-- Usalo para crear la base desde cero.
-- Si ya tenés la base creada, corré solamente migracion_001.sql
-- =========================================================

CREATE DATABASE IF NOT EXISTS gestion_gastos;
USE gestion_gastos;

-- 1. USUARIOS
CREATE TABLE IF NOT EXISTS usuarios (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    nombre VARCHAR(100) NOT NULL,
    apellido VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 2. MONEDAS
CREATE TABLE IF NOT EXISTS monedas (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    descripcion VARCHAR(50) NOT NULL UNIQUE,
    abreviatura VARCHAR(50) NOT NULL UNIQUE
);

INSERT IGNORE INTO monedas (descripcion, abreviatura) VALUES
    ('Peso argentino', 'ARS'),
    ('Dólar estadounidense', 'USD');

-- 3. CATEGORIAS
-- NUEVO: columna "tipo" para separar categorías de gastos y de ingresos
CREATE TABLE IF NOT EXISTS categorias (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT UNSIGNED NOT NULL,
    descripcion VARCHAR(100) NOT NULL,
    tipo ENUM('GASTO', 'INGRESO') NOT NULL DEFAULT 'GASTO',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_categorias_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,

    CONSTRAINT uk_categoria_usuario_desc_tipo
        UNIQUE (usuario_id, descripcion, tipo)
);

-- 4. GASTOS
CREATE TABLE IF NOT EXISTS gastos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT UNSIGNED NOT NULL,
    categoria_id INT UNSIGNED NOT NULL,
    moneda_id INT UNSIGNED NOT NULL,
    descripcion VARCHAR(255) NOT NULL,
    importe_total DECIMAL(15,2) NOT NULL,
    fecha DATE NOT NULL,
    cantidad_cuotas INT UNSIGNED NOT NULL DEFAULT 1,
    observaciones TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_gastos_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    CONSTRAINT fk_gastos_categoria
        FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT,
    -- CORREGIDO: antes decía FOREIGN KEY (tipo_moneda), columna que no existe
    CONSTRAINT fk_gastos_moneda
        FOREIGN KEY (moneda_id) REFERENCES monedas(id) ON DELETE RESTRICT,

    INDEX idx_gastos_usuario_fecha (usuario_id, fecha)
);

-- 5. CUOTAS
CREATE TABLE IF NOT EXISTS cuotas (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    gasto_id INT UNSIGNED NOT NULL,
    moneda_id INT UNSIGNED NOT NULL,
    numero INT UNSIGNED NOT NULL,
    importe DECIMAL(15,2) NOT NULL,
    fecha_vencimiento DATE NOT NULL,
    estado ENUM('PENDIENTE', 'PAGADA', 'VENCIDA') NOT NULL DEFAULT 'PENDIENTE',
    fecha_pago DATE NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_cuotas_gasto
        FOREIGN KEY (gasto_id) REFERENCES gastos(id) ON DELETE CASCADE,
    -- CORREGIDO: antes decía FOREIGN KEY (tipo_moneda)
    CONSTRAINT fk_cuotas_moneda
        FOREIGN KEY (moneda_id) REFERENCES monedas(id) ON DELETE RESTRICT,
    CONSTRAINT uk_cuota_gasto_numero
        UNIQUE (gasto_id, numero),

    INDEX idx_cuotas_vencimiento (fecha_vencimiento)
);

-- 6. INGRESOS
CREATE TABLE IF NOT EXISTS ingresos (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT UNSIGNED NOT NULL,
    categoria_id INT UNSIGNED NOT NULL,
    moneda_id INT UNSIGNED NOT NULL,
    descripcion VARCHAR(255) NOT NULL,
    importe DECIMAL(15,2) NOT NULL,
    fecha DATE NOT NULL,
    observaciones TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

    CONSTRAINT fk_ingresos_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    CONSTRAINT fk_ingresos_categoria
        FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE RESTRICT,
    -- CORREGIDO: antes decía FOREIGN KEY (tipo_moneda)
    CONSTRAINT fk_ingresos_moneda
        FOREIGN KEY (moneda_id) REFERENCES monedas(id) ON DELETE RESTRICT,

    INDEX idx_ingresos_usuario_fecha (usuario_id, fecha)
);

-- 7. CHAT_CONVERSACIONES (sin cambios, no se usa todavía)
CREATE TABLE IF NOT EXISTS chat_conversaciones (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    usuario_id INT UNSIGNED NOT NULL,
    titulo VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_chat_conversaciones_usuario
        FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

-- 8. CHAT_MENSAJES (sin cambios, no se usa todavía)
CREATE TABLE IF NOT EXISTS chat_mensajes (
    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
    conversacion_id INT UNSIGNED NOT NULL,
    rol ENUM('USER', 'ASSISTANT', 'TOOL') NOT NULL,
    contenido TEXT NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_chat_mensajes_conversacion
        FOREIGN KEY (conversacion_id) REFERENCES chat_conversaciones(id) ON DELETE CASCADE
);
