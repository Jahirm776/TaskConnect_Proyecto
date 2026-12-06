-- =====================================================================
-- Migración 001 — SC-002: motivo obligatorio al rechazar una propuesta
-- Versión de destino: 1.2.0
-- Ejecutar en Supabase DESPUÉS de tomar un respaldo de la base de datos.
-- =====================================================================

BEGIN;

-- 1) Nueva columna. Es NULL para no romper las propuestas existentes ni las
--    que el trigger trg_cerrar_propuestas rechaza automáticamente.
ALTER TABLE propuesta
    ADD COLUMN IF NOT EXISTS motivo_rechazo VARCHAR(300) NULL;

-- 2) Si se registra un motivo, debe tener entre 10 y 300 caracteres útiles.
ALTER TABLE propuesta
    ADD CONSTRAINT chk_propuesta_motivo_rechazo
    CHECK (motivo_rechazo IS NULL OR char_length(btrim(motivo_rechazo)) BETWEEN 10 AND 300);

-- 3) Un motivo solo tiene sentido en propuestas rechazadas.
ALTER TABLE propuesta
    ADD CONSTRAINT chk_propuesta_motivo_solo_rechazada
    CHECK (motivo_rechazo IS NULL OR estado = 'rechazada');

COMMENT ON COLUMN propuesta.motivo_rechazo IS
    'Motivo indicado por el cliente al rechazar la propuesta (SC-002, RF-011).';

COMMIT;

-- ---------------------------------------------------------------------
-- Vuelta atrás (rollback) si la versión 1.2.0 debe revertirse:
-- BEGIN;
--   ALTER TABLE propuesta DROP CONSTRAINT IF EXISTS chk_propuesta_motivo_solo_rechazada;
--   ALTER TABLE propuesta DROP CONSTRAINT IF EXISTS chk_propuesta_motivo_rechazo;
--   ALTER TABLE propuesta DROP COLUMN IF EXISTS motivo_rechazo;
-- COMMIT;
-- ---------------------------------------------------------------------
