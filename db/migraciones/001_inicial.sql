-- Migración 001: tablas iniciales.
-- Sirve igual para el MySQL local y para TiDB Cloud (compatible con MySQL 8). Se corre con `npm run db:migrar`.
-- Ninguna tabla guarda nombres, teléfonos, correos, direcciones IP ni datos de salud.

-- Registro de la decisión de cada visitante en el banner de cookies (Aceptar o Rechazar).
-- El id es un identificador aleatorio que genera el navegador del visitante (crypto.randomUUID) y que sólo él conoce.
CREATE TABLE IF NOT EXISTS consentimientos (
  id               CHAR(36)                      NOT NULL,
  decision         ENUM('aceptado', 'rechazado') NOT NULL,
  version_politica VARCHAR(20)                   NOT NULL COMMENT 'Versión de la política de cookies que vio (clinica.ts)',
  creado_en        DATETIME                      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en   DATETIME                      NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_consentimientos_actualizado (actualizado_en)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;

-- Estadísticas por día que el panel /admin trae de Google Analytics (Etapa 3).
CREATE TABLE IF NOT EXISTS estadisticas_diarias (
  fecha          DATE         NOT NULL,
  usuarios       INT UNSIGNED NOT NULL DEFAULT 0,
  sesiones       INT UNSIGNED NOT NULL DEFAULT 0,
  paginas_vistas INT UNSIGNED NOT NULL DEFAULT 0,
  clics_whatsapp INT UNSIGNED NOT NULL DEFAULT 0,
  clics_llamada  INT UNSIGNED NOT NULL DEFAULT 0,
  actualizado_en DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (fecha)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;
